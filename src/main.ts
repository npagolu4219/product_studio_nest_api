import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './bootstrap';
import type { Env } from './config/env';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: false });
  configureApp(app);
  const config = app.get(ConfigService<Env, true>);
  const port = config.get('PORT', { infer: true });
  await app.listen(port);
  const base = config.get('PUBLIC_URL', { infer: true }) ?? `http://localhost:${port}`;
  const log = new Logger('Bootstrap');
  log.log(`Listening on ${base}  (health: ${base}/api/product/health)`);
  if (config.get('NODE_ENV', { infer: true }) !== 'production') log.log(`API docs: ${base}/api/product/docs`);
}

void bootstrap();
