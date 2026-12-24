import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';
import { databaseOptions } from '../src/database/database.config';
import { seedDatabase } from '../src/database/seed';
import { configureApp } from '../src/setup';

export async function resetTestDatabase() {
  const name = process.env.DB_DATABASE ?? '';
  if (!name.includes('test')) {
    throw new Error(`Refusing to wipe "${name}": the test database name must contain "test"`);
  }
  const db = new DataSource(databaseOptions());
  await db.initialize();
  try {
    await db.runMigrations();
    await seedDatabase(db, { reset: true, bcryptRounds: 4 });
  } finally {
    await db.destroy();
  }
}

export async function createApp(options: { reset?: boolean } = {}) {
  if (options.reset !== false) await resetTestDatabase();
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app: INestApplication = moduleRef.createNestApplication();
  configureApp(app);
  await app.init();
  return app;
}

export const api = (app: INestApplication) => request(app.getHttpServer());

export async function login(app: INestApplication, email: string, password: string) {
  const res = await api(app).post('/api/auth/login').send({ email, password }).expect(200);
  return res.body.data.accessToken as string;
}
export const loginCustomer1 = (app: INestApplication) => login(app, 'customer1@lumastore.test', 'Customer123');
export const loginCustomer2 = (app: INestApplication) => login(app, 'customer2@lumastore.test', 'Customer123');
export const loginAdmin = (app: INestApplication) => login(app, 'admin@lumastore.test', 'Admin1234');

export const auth = (t: string) => ({ Authorization: `Bearer ${t}` });

export const validOrder = (items: { productId: number; quantity: number }[], over: Record<string, unknown> = {}) => ({
  firstName: 'Noor',
  lastName: 'Ain',
  email: 'noor@example.com',
  phone: '+92 300 1234567',
  address: 'House 1, Street 2',
  city: 'Islamabad',
  postalCode: '44000',
  paymentMethod: 'COD',
  items,
  ...over,
});
