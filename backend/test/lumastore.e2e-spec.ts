import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { api, auth, createApp, loginAdmin, loginCustomer1, loginCustomer2, validOrder } from './helpers';

// Seeded product ids: 1 T-Shirt $25, 2 Sneakers $60, 3 Watch $85, 4 Handbag $75 ...
describe('LumaStore API', () => {
  let app: INestApplication;
  beforeEach(async () => { app = await createApp(); });
  afterEach(async () => { await app.close(); });

  describe('1. accounts & access control', () => {
    it('registers, normalizes email, hides hash, rejects duplicates', async () => {
      const res = await api(app).post('/api/auth/register')
        .send({ fullName: 'Noor Test', email: '  Noor@Example.COM ', password: 'Passw0rd1' }).expect(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe('noor@example.com');
      expect(res.body.data.role).toBe('CUSTOMER');
      expect(JSON.stringify(res.body)).not.toMatch(/password/i);
      expect(res.headers['x-request-id']).toBe(res.body.requestId);
      await api(app).post('/api/auth/register')
        .send({ fullName: 'Noor Two', email: 'NOOR@example.com', password: 'Passw0rd1' }).expect(409);
    });

    it('rejects role escalation, unknown fields, weak passwords and bad names', async () => {
      const base = { fullName: 'Noor Test', email: 'a@b.com', password: 'Passw0rd1' };
      await api(app).post('/api/auth/register').send({ ...base, role: 'ADMIN' }).expect(400);
      await api(app).post('/api/auth/register').send({ ...base, id: 99 }).expect(400);
      await api(app).post('/api/auth/register').send({ ...base, password: 'short1' }).expect(400);
      await api(app).post('/api/auth/register').send({ ...base, password: 'onlyletters' }).expect(400);
      await api(app).post('/api/auth/register').send({ ...base, password: '12345678' }).expect(400);
      await api(app).post('/api/auth/register').send({ ...base, fullName: 'ab' }).expect(400);
    });

    it('login: success, wrong password, unknown user', async () => {
      const ok = await api(app).post('/api/auth/login')
        .send({ email: 'customer1@lumastore.test', password: 'Customer123' }).expect(200);
      expect(ok.body.data.accessToken).toBeDefined();
      expect(ok.body.data.user.passwordHash).toBeUndefined();
      await api(app).post('/api/auth/login').send({ email: 'customer1@lumastore.test', password: 'Wrong1234' }).expect(401);
      await api(app).post('/api/auth/login').send({ email: 'nobody@lumastore.test', password: 'Wrong1234' }).expect(401);
    });

    it('GET /auth/me works with a token; missing, invalid and expired tokens give 401', async () => {
      const token = await loginCustomer1(app);
      const me = await api(app).get('/api/auth/me').set(auth(token)).expect(200);
      expect(me.body.data.email).toBe('customer1@lumastore.test');
      await api(app).get('/api/auth/me').expect(401);
      await api(app).get('/api/auth/me').set(auth('garbage')).expect(401);
      const expired = await app.get(JwtService).signAsync({ sub: 1 }, { expiresIn: '-10s' });
      const res = await api(app).get('/api/auth/me').set(auth(expired)).expect(401);
      expect(res.body.message).toBe('Token has expired');
    });
  });

  describe('2. products', () => {
    it('lists products publicly (no token) in the correct shape', async () => {
      const res = await api(app).get('/api/products').expect(200);
      expect(res.body.data).toHaveLength(8);
      expect(res.body.data[0]).toMatchObject({ id: 1, name: 'Classic White T-Shirt', price: 25, category: 'Fashion' });
      expect(typeof res.body.data[0].price).toBe('number');
    });

    it('filters by category and search', async () => {
      const beauty = await api(app).get('/api/products?category=beauty').expect(200);
      expect(beauty.body.data.map((p: any) => p.name).sort()).toEqual(['Signature Perfume', 'Skincare Set']);
      const search = await api(app).get('/api/products?search=watch').expect(200);
      expect(search.body.data).toHaveLength(1);
      const percent = await api(app).get('/api/products?search=%25').expect(200);
      expect(percent.body.data).toHaveLength(0); // % is escaped, not a wildcard
    });

    it('gets one product; 400 for bad id; 404 for missing', async () => {
      await api(app).get('/api/products/3').expect(200);
      await api(app).get('/api/products/abc').expect(400);
      await api(app).get('/api/products/0').expect(400);
      await api(app).get('/api/products/9999').expect(404);
    });

    it('only an admin can create / update products', async () => {
      const body = { name: 'Test Mug', category: 'Home', price: 12.5, imageUrl: 'https://example.com/mug.jpg' };
      await api(app).post('/api/products').send(body).expect(401);
      await api(app).post('/api/products').set(auth(await loginCustomer1(app))).send(body).expect(403);

      const admin = await loginAdmin(app);
      const created = await api(app).post('/api/products').set(auth(admin)).send(body).expect(201);
      expect(created.body.data.price).toBe(12.5);
      const id = created.body.data.id;

      await api(app).patch(`/api/products/${id}`).set(auth(admin)).send({ price: 15 }).expect(200);
      await api(app).patch(`/api/products/${id}`).set(auth(admin)).send({}).expect(400);
      await api(app).post('/api/products').set(auth(admin)).send({ ...body, price: -5 }).expect(400);
      await api(app).post('/api/products').set(auth(admin)).send({ ...body, price: 1.234 }).expect(400);

      // deactivated products disappear from the public list
      await api(app).patch(`/api/products/${id}`).set(auth(admin)).send({ active: false }).expect(200);
      await api(app).get(`/api/products/${id}`).expect(404);
    });
  });

  describe('3. orders', () => {
    const place = (token: string, body: object) => api(app).post('/api/orders').set(auth(token)).send(body);

    it('requires login to place an order', async () => {
      await api(app).post('/api/orders').send(validOrder([{ productId: 1, quantity: 1 }])).expect(401);
    });

    it('calculates totals from database prices (2 x $25 + 1 x $85 + $10 shipping)', async () => {
      const res = await place(await loginCustomer1(app), validOrder([
        { productId: 1, quantity: 2 },
        { productId: 3, quantity: 1 },
      ])).expect(201);
      const o = res.body.data;
      expect(o.subtotal).toBe(135);
      expect(o.shipping).toBe(10);
      expect(o.total).toBe(145);
      expect(o.status).toBe('PENDING');
      expect(o.items).toHaveLength(2);
      expect(o.items.find((i: any) => i.productId === 1)).toMatchObject({ unitPrice: 25, quantity: 2, lineTotal: 50 });
    });

    it('merges duplicate products in one order', async () => {
      const res = await place(await loginCustomer1(app), validOrder([
        { productId: 1, quantity: 1 }, { productId: 1, quantity: 2 },
      ])).expect(201);
      expect(res.body.data.items).toHaveLength(1);
      expect(res.body.data.items[0].quantity).toBe(3);
      expect(res.body.data.subtotal).toBe(75);
    });

    it('rejects a client-supplied price or total (never trusted)', async () => {
      const t = await loginCustomer1(app);
      await place(t, validOrder([{ productId: 1, quantity: 1 }], { total: 1 })).expect(400);
      await place(t, validOrder([{ productId: 1, quantity: 1, price: 0.01 } as any])).expect(400);
    });

    it('validates the body: empty cart, bad quantity, bad email/phone, unknown or inactive product', async () => {
      const t = await loginCustomer1(app);
      await place(t, validOrder([])).expect(400);
      await place(t, validOrder([{ productId: 1, quantity: 0 }])).expect(400);
      await place(t, validOrder([{ productId: 1, quantity: 100 }])).expect(400);
      await place(t, validOrder([{ productId: 1, quantity: 1 }], { email: 'nope' })).expect(400);
      await place(t, validOrder([{ productId: 1, quantity: 1 }], { phone: 'abc' })).expect(400);
      await place(t, validOrder([{ productId: 1, quantity: 1 }], { paymentMethod: 'BITCOIN' })).expect(400);
      await place(t, validOrder([{ productId: 9999, quantity: 1 }])).expect(404);

      const admin = await loginAdmin(app);
      await api(app).patch('/api/products/2').set(auth(admin)).send({ active: false }).expect(200);
      await place(t, validOrder([{ productId: 2, quantity: 1 }])).expect(404);
    });

    it('an admin cannot place orders (customers only)', async () => {
      await place(await loginAdmin(app), validOrder([{ productId: 1, quantity: 1 }])).expect(403);
    });

    it('a customer sees only their own orders; admin sees all', async () => {
      const c1 = await loginCustomer1(app);
      const c2 = await loginCustomer2(app);
      const mine = await api(app).get('/api/orders').set(auth(c1)).expect(200);
      expect(mine.body.data).toHaveLength(1); // seeded demo order
      expect(await api(app).get('/api/orders').set(auth(c2)).then((r) => r.body.data)).toHaveLength(0);

      await place(c2, validOrder([{ productId: 7, quantity: 1 }])).expect(201);
      expect(await api(app).get('/api/orders').set(auth(c2)).then((r) => r.body.data)).toHaveLength(1);
      expect(await api(app).get('/api/orders').set(auth(await loginAdmin(app))).then((r) => r.body.data)).toHaveLength(2);
    });

    it('another customer\'s order looks like it does not exist (404)', async () => {
      const c1 = await loginCustomer1(app);
      const c2 = await loginCustomer2(app);
      const seeded = (await api(app).get('/api/orders').set(auth(c1))).body.data[0];
      await api(app).get(`/api/orders/${seeded.id}`).set(auth(c1)).expect(200);
      await api(app).get(`/api/orders/${seeded.id}`).set(auth(c2)).expect(404);
      await api(app).get(`/api/orders/${seeded.id}`).set(auth(await loginAdmin(app))).expect(200);
    });

    it('old orders keep their price after the product price changes', async () => {
      const c1 = await loginCustomer1(app);
      const created = (await place(c1, validOrder([{ productId: 1, quantity: 1 }])).expect(201)).body.data;
      await api(app).patch('/api/products/1').set(auth(await loginAdmin(app))).send({ price: 99 }).expect(200);
      const again = await api(app).get(`/api/orders/${created.id}`).set(auth(c1)).expect(200);
      expect(again.body.data.items[0].unitPrice).toBe(25);
      expect(again.body.data.total).toBe(35);
    });

    it('customer can cancel a PENDING order once; then it is locked', async () => {
      const c1 = await loginCustomer1(app);
      const o = (await place(c1, validOrder([{ productId: 1, quantity: 1 }])).expect(201)).body.data;
      const cancelled = await api(app).post(`/api/orders/${o.id}/cancel`).set(auth(c1)).expect(200);
      expect(cancelled.body.data.status).toBe('CANCELLED');
      await api(app).post(`/api/orders/${o.id}/cancel`).set(auth(c1)).expect(409);
      await api(app).post(`/api/orders/${o.id}/cancel`).set(auth(await loginCustomer2(app))).expect(404);
    });

    it('admin status lifecycle: valid steps pass, invalid ones give 409, customers get 403', async () => {
      const c1 = await loginCustomer1(app);
      const admin = await loginAdmin(app);
      const o = (await place(c1, validOrder([{ productId: 1, quantity: 1 }])).expect(201)).body.data;
      const set = (status: string, t = admin) => api(app).patch(`/api/orders/${o.id}/status`).set(auth(t)).send({ status });

      await set('PROCESSING', c1).expect(403);
      await set('DELIVERED').expect(409); // cannot skip steps
      await set('PROCESSING').expect(200);
      await api(app).post(`/api/orders/${o.id}/cancel`).set(auth(c1)).expect(409); // customer cancel only while PENDING
      await set('SHIPPED').expect(200);
      await set('DELIVERED').expect(200);
      await set('CANCELLED').expect(409); // finished
      await set('WHATEVER').expect(400);
    });

    it('two simultaneous cancels of the same order: exactly one succeeds (row lock)', async () => {
      const c1 = await loginCustomer1(app);
      const o = (await place(c1, validOrder([{ productId: 1, quantity: 1 }])).expect(201)).body.data;
      const results = await Promise.all([
        api(app).post(`/api/orders/${o.id}/cancel`).set(auth(c1)),
        api(app).post(`/api/orders/${o.id}/cancel`).set(auth(c1)),
      ]);
      expect(results.map((r) => r.status).sort()).toEqual([200, 409]);
    });
  });
});
