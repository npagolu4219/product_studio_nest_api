import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

/**
 * Regenerates src/database/schema/studio.* from the local database (npm run db:pull-studio) after a db/studio
 * migration. Never use drizzle-kit to push or migrate: db/studio migrations own the studio schema.
 */
export default defineConfig({
  dialect: 'postgresql',
  out: './drizzle-pull-studio',
  schemaFilter: ['studio'],
  dbCredentials: {
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5432),
    database: process.env.DB_NAME ?? 'prodstudio_nest_dev',
    user: process.env.DB_USER || process.env.USER,
    password: process.env.DB_PASSWORD || undefined,
    ssl: process.env.DB_SSL === 'true'
  }
});
