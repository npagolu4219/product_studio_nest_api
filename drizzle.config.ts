import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

/**
 * Used only to re-generate src/database/schema from the database (npm run db:pull) after the Liquibase
 * scripts change. Never use drizzle-kit to push or migrate: Liquibase owns the product schema.
 */
export default defineConfig({
  dialect: 'postgresql',
  out: './drizzle-pull',
  schemaFilter: ['product'],
  dbCredentials: {
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5432),
    database: process.env.DB_NAME ?? 'prodstudio_nest_dev',
    user: process.env.DB_USER || process.env.USER,
    password: process.env.DB_PASSWORD || undefined,
    ssl: process.env.DB_SSL === 'true'
  }
});
