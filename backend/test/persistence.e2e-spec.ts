import { api, auth, createApp, login, loginAdmin, validOrder } from './helpers';

describe('PostgreSQL persistence', () => {
  it('keeps users and orders after the application restarts', async () => {
    const first = await createApp();
    const email = `persist-${Date.now()}@example.com`;
    await api(first).post('/api/auth/register')
      .send({ fullName: 'Persist Person', email, password: 'Passw0rd1' }).expect(201);
    const token = await login(first, email, 'Passw0rd1');
    const created = await api(first).post('/api/orders').set(auth(token))
      .send(validOrder([{ productId: 2, quantity: 1 }])).expect(201);
    await first.close();

    // new application instance, same database (no reset)
    const second = await createApp({ reset: false });
    const token2 = await login(second, email, 'Passw0rd1');
    const details = await api(second).get(`/api/orders/${created.body.data.id}`).set(auth(token2)).expect(200);
    expect(details.body.data.total).toBe(70);
    expect(details.body.data.items[0].productName).toBe('Urban Sneakers');
    const all = await api(second).get('/api/orders').set(auth(await loginAdmin(second))).expect(200);
    expect(all.body.data).toHaveLength(2); // seeded order + this one
    await second.close();
  });
});
