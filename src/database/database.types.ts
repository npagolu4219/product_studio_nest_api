import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as productSchema from './schema/product.schema';
import * as productRelations from './schema/product.relations';

export const schema = { ...productSchema, ...productRelations };
export type Database = NodePgDatabase<typeof schema>;

/** Injection tokens. */
export const PG_POOL = Symbol('PG_POOL');
export const DRIZZLE = Symbol('DRIZZLE');
