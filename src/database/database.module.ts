import { Global, Inject, Logger, Module, type OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import type { Env } from '../config/env';
import { DRIZZLE, PG_POOL, schema } from './database.types';

/**
 * One connection pool for the app, plus a Drizzle client over it. Read-only by design so far: the endpoints
 * ported in this project only read. Writes must take ids from ./sequences and respect ./soft-delete.
 */
@Global()
@Module({
  providers: [
    {
      provide: PG_POOL,
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => {
        const pool = new Pool({
          host: config.get('DB_HOST'),
          port: config.get('DB_PORT'),
          database: config.get('DB_NAME'),
          user: config.get('DB_USER'),
          password: config.get('DB_PASSWORD'),
          // TLS with certificate verification when enabled (the Java service turns verification off; this doesn't).
          ssl: config.get('DB_SSL') ? { rejectUnauthorized: true } : false,
          max: config.get('DB_POOL_MAX'),
          application_name: 'aava-prodstudio-nest-api',
          statement_timeout: 30_000,
          idleTimeoutMillis: 30_000,
          connectionTimeoutMillis: 5_000
        });
        pool.on('error', (err) => new Logger('Database').error(`Idle client error: ${err.message}`));
        return pool;
      }
    },
    {
      provide: DRIZZLE,
      inject: [PG_POOL],
      useFactory: (pool: Pool) => drizzle(pool, { schema })
    }
  ],
  exports: [PG_POOL, DRIZZLE]
})
export class DatabaseModule implements OnApplicationShutdown {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}
