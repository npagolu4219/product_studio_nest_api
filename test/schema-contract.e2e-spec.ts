import { Pool } from 'pg';
import { ID_SEQUENCES } from '../src/database/sequences';
import { SOFT_DELETE_FILTERED_TABLES } from '../src/database/soft-delete';

/**
 * Guards the assumptions copied from the Java service against the schema Liquibase actually builds.
 * If a release adds a table or renames a sequence, this fails before any write can go wrong.
 */
describe('product schema contract', () => {
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME,
    user: process.env.DB_USER || undefined,
    password: process.env.DB_PASSWORD || undefined
  });
  afterAll(() => pool.end());

  const rows = async <T>(q: string): Promise<T[]> => (await pool.query(q)).rows as T[];

  it('has an id sequence mapped for every product table, and no extras', async () => {
    const tables = (await rows<{ t: string }>("select table_name t from information_schema.tables where table_schema='product'")).map((r) => r.t).sort();
    expect(Object.keys(ID_SEQUENCES).sort()).toEqual(tables);
  });

  it('maps every table to a sequence that exists and steps by 1 (Hibernate allocationSize = 1)', async () => {
    const seqs = new Map((await rows<{ s: string; inc: string }>("select sequencename s, increment_by inc from pg_sequences where schemaname='product'")).map((r) => [r.s, Number(r.inc)]));
    for (const [table, seq] of Object.entries(ID_SEQUENCES)) {
      expect({ table, seq, increment: seqs.get(seq) }).toEqual({ table, seq, increment: 1 });
    }
  });

  it('has is_deleted on every table the Java entities filter with @Where', async () => {
    const withCol = new Set((await rows<{ t: string }>("select table_name t from information_schema.columns where table_schema='product' and column_name='is_deleted'")).map((r) => r.t));
    expect(SOFT_DELETE_FILTERED_TABLES.filter((t) => !withCol.has(t))).toEqual([]);
  });
});
