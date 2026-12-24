import { DataSourceOptions } from 'typeorm';
import { OrderItemEntity } from './entities/order-item.entity';
import { OrderEntity } from './entities/order.entity';
import { ProductEntity } from './entities/product.entity';
import { UserEntity } from './entities/user.entity';
import { InitialSchema1797638400000 } from './migrations/1797638400000-InitialSchema';

export function databaseOptions(): DataSourceOptions {
  const connection = process.env.DATABASE_URL
    ? { url: process.env.DATABASE_URL }
    : {
        host: process.env.DB_HOST ?? 'localhost',
        port: Number(process.env.DB_PORT ?? 5432),
        username: process.env.DB_USERNAME ?? 'postgres',
        password: process.env.DB_PASSWORD ?? '',
        database: process.env.DB_DATABASE ?? 'lumastore',
      };
  return {
    type: 'postgres',
    ...connection,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
    entities: [UserEntity, ProductEntity, OrderEntity, OrderItemEntity],
    migrations: [InitialSchema1797638400000],
    synchronize: false,
    logging: process.env.DB_LOGGING === 'true',
    extra: { max: Number(process.env.DB_POOL_SIZE ?? 10) },
  };
}
