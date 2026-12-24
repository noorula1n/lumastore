import 'reflect-metadata';
import 'dotenv/config';
import * as bcrypt from 'bcryptjs';
import { DataSource } from 'typeorm';
import { OrderStatus, PaymentMethod, Role } from '../common/enums';
import { databaseOptions } from './database.config';
import { OrderItemEntity } from './entities/order-item.entity';
import { OrderEntity } from './entities/order.entity';
import { ProductEntity } from './entities/product.entity';
import { UserEntity } from './entities/user.entity';

export const DEMO_ACCOUNTS = [
  { email: 'customer1@lumastore.test', password: 'Customer123', role: Role.CUSTOMER, fullName: 'Ayesha Customer' },
  { email: 'customer2@lumastore.test', password: 'Customer123', role: Role.CUSTOMER, fullName: 'Hamza Customer' },
  { email: 'admin@lumastore.test', password: 'Admin1234', role: Role.ADMIN, fullName: 'Store Admin' },
];

const photo = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=600&q=80`;

// Same 8 products as the original LumaStore front page
export const PRODUCTS = [
  { name: 'Classic White T-Shirt', category: 'Fashion', price: 25, rating: 5, badge: 'NEW', badgeClass: 'bg-dark', imageUrl: photo('photo-1521572163474-6864f9cf17ab') },
  { name: 'Urban Sneakers', category: 'Footwear', price: 60, rating: 5, badge: 'SALE', badgeClass: 'bg-danger', imageUrl: photo('photo-1542291026-7eec264c27ff') },
  { name: 'Classic Wrist Watch', category: 'Accessories', price: 85, rating: 5, badge: null, badgeClass: null, imageUrl: photo('photo-1523275335684-37898b6baf30') },
  { name: 'Leather Handbag', category: 'Accessories', price: 75, rating: 5, badge: null, badgeClass: null, imageUrl: photo('photo-1547949003-9792a18a2601') },
  { name: 'Casual Shirt', category: 'Fashion', price: 40, rating: 4, badge: null, badgeClass: null, imageUrl: photo('photo-1596755389378-c31d21fd1273') },
  { name: 'Skincare Set', category: 'Beauty', price: 35, rating: 5, badge: null, badgeClass: null, imageUrl: photo('photo-1556228578-8c89e6adf883') },
  { name: 'Premium Coffee', category: 'Lifestyle', price: 18, rating: 5, badge: null, badgeClass: null, imageUrl: photo('photo-1495474472287-4d71bcdd2085') },
  { name: 'Signature Perfume', category: 'Beauty', price: 55, rating: 5, badge: 'HOT', badgeClass: 'bg-dark', imageUrl: photo('photo-1547887538-e3a2f32cb1cc') },
];

export async function seedDatabase(db: DataSource, options: { reset: boolean; bcryptRounds?: number }) {
  const rounds = options.bcryptRounds ?? Number(process.env.BCRYPT_ROUNDS ?? 10);
  if (!options.reset && (await db.getRepository(UserEntity).count()) > 0) return false;

  const hashes = new Map<string, string>();
  for (const a of DEMO_ACCOUNTS) {
    if (!hashes.has(a.password)) hashes.set(a.password, await bcrypt.hash(a.password, rounds));
  }

  await db.transaction(async (em) => {
    if (options.reset) {
      await em.query('TRUNCATE TABLE order_items, orders, products, users RESTART IDENTITY CASCADE');
    }

    const ids: Record<string, number> = {};
    for (const a of DEMO_ACCOUNTS) {
      const saved = await em.save(
        em.create(UserEntity, {
          fullName: a.fullName,
          email: a.email,
          passwordHash: hashes.get(a.password)!,
          role: a.role,
        }),
      );
      ids[a.email] = saved.id;
    }

    const products = await em.save(ProductEntity, PRODUCTS.map((p) => em.create(ProductEntity, { ...p, active: true })));

    // one demo order: 2 x T-Shirt + 1 x Watch
    const lines = [
      { product: products[0], quantity: 2 },
      { product: products[2], quantity: 1 },
    ];
    const subtotal = lines.reduce((s, l) => s + l.product.price * l.quantity, 0);
    const order = await em.save(
      em.create(OrderEntity, {
        userId: ids['customer1@lumastore.test'],
        firstName: 'Ayesha',
        lastName: 'Customer',
        email: 'customer1@lumastore.test',
        phone: '+92 300 1234567',
        address: 'House 12, Street 5',
        city: 'Islamabad',
        postalCode: '44000',
        paymentMethod: PaymentMethod.COD,
        status: OrderStatus.DELIVERED,
        subtotal,
        shipping: 10,
        total: subtotal + 10,
      }),
    );
    await em.save(
      OrderItemEntity,
      lines.map((l) =>
        em.create(OrderItemEntity, {
          orderId: order.id,
          productId: l.product.id,
          productName: l.product.name,
          unitPrice: l.product.price,
          quantity: l.quantity,
        }),
      ),
    );
  });
  return true;
}

async function main() {
  const reset = process.argv.includes('--reset');
  const db = new DataSource(databaseOptions());
  await db.initialize();
  try {
    const seeded = await seedDatabase(db, { reset });
    if (!seeded) {
      console.log('Database already contains data. Seed skipped (use npm run db:reset to wipe and reseed).');
      return;
    }
    console.log(reset ? 'Database reset and seeded.' : 'Database seeded.');
    console.log('\nDemo accounts:');
    console.table(DEMO_ACCOUNTS.map(({ email, password, role }) => ({ email, password, role })));
  } finally {
    await db.destroy();
  }
}

if (require.main === module) {
  void main().catch((error) => {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  });
}
