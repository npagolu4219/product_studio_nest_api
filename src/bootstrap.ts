import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import type { Env } from './config/env';

/** Shared by main.ts and the e2e tests, so tests run the same middleware as production. */
export function configureApp(app: INestApplication): void {
  const config = app.get(ConfigService<Env, true>);
  app.use(helmet());
  // An explicit allow-list (the Java service allows any origin with credentials).
  app.enableCors({
    origin: config.get('CORS_ORIGINS', { infer: true }),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    maxAge: 3600
  });
  app.enableShutdownHooks();

  if (config.get('NODE_ENV', { infer: true }) !== 'production') {
    const doc = new DocumentBuilder()
      .setTitle('Product Studio API (NestJS)')
      .setDescription('NestJS port of aava-prodstudio-java-api-service. Same paths and bodies as the Java service.')
      .setVersion('0.1.0')
      .build();
    SwaggerModule.setup('api/product/docs', app, SwaggerModule.createDocument(app, doc));
  }
}
