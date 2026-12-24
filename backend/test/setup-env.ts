import 'dotenv/config';

process.env.JWT_SECRET = 'test-secret-for-jest';
process.env.JWT_EXPIRES_IN = '1h';
process.env.BCRYPT_ROUNDS = '4';
delete process.env.DATABASE_URL;
process.env.DB_DATABASE = process.env.DB_TEST_DATABASE ?? 'lumastore_test';
