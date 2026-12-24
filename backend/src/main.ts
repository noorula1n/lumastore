import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './setup';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureApp(app);
  const origins = process.env.CLIENT_ORIGIN?.split(',').map((o) => o.trim()).filter(Boolean);
  app.enableCors({ origin: origins?.length ? origins : true, exposedHeaders: ['X-Request-Id'] });
  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
  console.log(`LumaStore API running on http://localhost:${port}/api`);
}
bootstrap();
