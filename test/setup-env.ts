import { config } from 'dotenv';

// Same settings as local dev, but always the separate _test database, and never production auth.
config({ quiet: true });
const base = process.env.DB_NAME || 'prodstudio_nest_dev';
process.env.DB_NAME = base.endsWith('_test') ? base : `${base}_test`;
process.env.NODE_ENV = 'test';
process.env.AUTH_MODE = 'dev';
