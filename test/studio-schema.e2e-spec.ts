import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { Pool, type PoolClient } from 'pg';

/**
 * Checks the studio schema (db/studio) does what it promises: every migration applied, tenant isolation
 * enforced by the database, and the business rules enforced by constraints. Each test runs in a transaction
 * that is rolled back, so the test database is left as it was. Needs `npm run db:migrate-studio` first.
 */
describe('studio schema', () => {
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME,
    user: process.env.DB_USER || undefined,
    password: process.env.DB_PASSWORD || undefined
  });
  afterAll(() => pool.end());

  /** Runs fn in a transaction that is always rolled back. */
  async function inTx<T>(fn: (c: PoolClient) => Promise<T>): Promise<T> {
    const c = await pool.connect();
    try {
      await c.query('BEGIN');
      return await fn(c);
    } finally {
      await c.query('ROLLBACK');
      c.release();
    }
  }

  /** Expects the statement to fail with a constraint violation, using a savepoint so the transaction survives. */
  async function rejects(c: PoolClient, sql: string, params: unknown[] = []): Promise<string> {
    await c.query('SAVEPOINT s');
    try {
      await c.query(sql, params);
    } catch (e) {
      await c.query('ROLLBACK TO SAVEPOINT s');
      return (e as { code?: string }).code ?? 'error';
    }
    await c.query('ROLLBACK TO SAVEPOINT s');
    throw new Error(`Expected to be rejected: ${sql}`);
  }

  const tenant = async (c: PoolClient, slug: string) =>
    (await c.query<{ id: string }>('insert into studio.tenants (slug, name) values ($1, $1) returning id', [slug])).rows[0].id;
  const project = async (c: PoolClient, t: string, name: string) =>
    (await c.query<{ id: string }>('insert into studio.projects (tenant_id, name) values ($1, $2) returning id', [t, name])).rows[0].id;

  it('has applied every migration in db/studio', async () => {
    const files = readdirSync(join(__dirname, '..', 'db', 'studio')).filter((f) => /^V\d+__.*\.sql$/.test(f)).map((f) => f.replace(/\.sql$/, '')).sort();
    const applied = (await pool.query<{ version: string }>('select version from studio.schema_migrations order by version')).rows.map((r) => r.version);
    expect(applied).toEqual(files);
  });

  it('turns on row-level security for every table that holds tenant data', async () => {
    const { rows } = await pool.query<{ table_name: string; rls: boolean; policies: string }>(`
      select c.relname as table_name, c.relrowsecurity as rls,
             (select count(*) from pg_policies p where p.schemaname = 'studio' and p.tablename = c.relname)::text as policies
        from pg_class c join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'studio' and c.relkind = 'r'
         and (c.relname = 'tenants' or exists (select 1 from information_schema.columns k
               where k.table_schema = 'studio' and k.table_name = c.relname and k.column_name = 'tenant_id'))`);
    expect(rows.length).toBeGreaterThan(35);
    expect(rows.filter((r) => !r.rls || r.policies !== '1').map((r) => r.table_name)).toEqual([]);
  });

  it('lets an app role see and write only its own tenant’s rows', async () => {
    await inTx(async (c) => {
      const a = await tenant(c, 'test-a');
      const b = await tenant(c, 'test-b');
      await project(c, a, 'A project');
      await project(c, b, 'B project');

      // A non-owner role, as the API should use in production (created inside the rolled-back transaction).
      await c.query('create role studio_rls_test nologin');
      await c.query('grant usage on schema studio to studio_rls_test');
      await c.query('grant select, insert on all tables in schema studio to studio_rls_test');
      await c.query('set local role studio_rls_test');

      expect((await c.query('select name from studio.projects')).rows).toEqual([]); // no tenant set: nothing

      await c.query(`select set_config('app.tenant_id', $1, true)`, [a]);
      expect((await c.query('select name from studio.projects')).rows).toEqual([{ name: 'A project' }]);
      expect((await c.query('select slug from studio.tenants')).rows).toEqual([{ slug: 'test-a' }]);

      // Writing into another tenant is refused.
      expect(await rejects(c, 'insert into studio.projects (tenant_id, name) values ($1, $2)', [b, 'Sneaky'])).toBe('42501');
    });
  });

  it('enforces the app’s rules with constraints', async () => {
    await inTx(async (c) => {
      const t = await tenant(c, 'test-rules');
      const p = await project(c, t, 'Rules');
      const conv = (await c.query<{ id: string }>('insert into studio.conversations (tenant_id, project_id) values ($1, $2) returning id', [t, p])).rows[0].id;
      const CHECK = '23514', UNIQUE = '23505', FK = '23503';

      expect(await rejects(c, `update studio.projects set status = 'archived' where id = $1`, [p])).toBe(CHECK);
      expect(await rejects(c, 'update studio.projects set progress = 120 where id = $1', [p])).toBe(CHECK);
      expect(await rejects(c, 'insert into studio.projects (tenant_id, name) values ($1, $2)', [t, ' '])).toBe(CHECK);
      expect(await rejects(c, `update studio.conversations set mode = 'voice' where id = $1`, [conv])).toBe(CHECK);

      // Lifecycle: the current phase must be one of the phases, and Evaluate is always included.
      expect(await rejects(c, `insert into studio.project_lifecycles (project_id, tenant_id, phases, current_phase) values ($1, $2, '{define,evaluate}', 'build')`, [p, t])).toBe(CHECK);
      expect(await rejects(c, `insert into studio.project_lifecycles (project_id, tenant_id, phases, current_phase) values ($1, $2, '{define,build}', 'build')`, [p, t])).toBe(CHECK);

      // Brief: only the seven guided questions, one answer each.
      expect(await rejects(c, `insert into studio.project_brief_answers (project_id, question_id, tenant_id) values ($1, 'budget', $2)`, [p, t])).toBe(CHECK);
      await c.query(`insert into studio.project_brief_answers (project_id, question_id, tenant_id, answer) values ($1, 'problem', $2, 'x')`, [p, t]);
      expect(await rejects(c, `insert into studio.project_brief_answers (project_id, question_id, tenant_id) values ($1, 'problem', $2)`, [p, t])).toBe(UNIQUE);

      // Documents: a published version can't be newer than the current one; versions belong to a document.
      const doc = (await c.query<{ id: string }>(`insert into studio.documents (tenant_id, project_id, type, title) values ($1, $2, 'prd', 'PRD') returning id`, [t, p])).rows[0].id;
      expect(await rejects(c, 'update studio.documents set published_version = 3 where id = $1', [doc])).toBe(CHECK);
      expect(await rejects(c, `insert into studio.documents (tenant_id, type, title) values ($1, 'memo', 'x')`, [t])).toBe(CHECK);
      expect(await rejects(c, `insert into studio.document_publications (document_id, tenant_id, version, target) values ($1, $2, 1, 'jira')`, [doc, t])).toBe(FK);

      // Chat context: a memory reference needs the memory entry; a file needs the file.
      expect(await rejects(c, `insert into studio.conversation_context (conversation_id, tenant_id, kind) values ($1, $2, 'memory')`, [conv, t])).toBe(CHECK);
      expect(await rejects(c, `insert into studio.conversation_context (conversation_id, tenant_id, kind) values ($1, $2, 'file')`, [conv, t])).toBe(CHECK);

      // People: one account per email per tenant, whatever the case.
      const email = ['Same.Person', 'example.test'].join('@');
      await c.query('insert into studio.users (tenant_id, email, display_name) values ($1, $2, $3)', [t, email, 'A']);
      expect(await rejects(c, 'insert into studio.users (tenant_id, email, display_name) values ($1, $2, $3)', [t, email.toLowerCase(), 'B'])).toBe(UNIQUE);
      expect(await rejects(c, 'insert into studio.users (tenant_id, email, display_name) values ($1, $2, $3)', [t, 'not-an-email', 'C'])).toBe(CHECK);
    });
  });

  it('keeps updated_at current and cleans up with the tenant', async () => {
    await inTx(async (c) => {
      const t = await tenant(c, 'test-cascade');
      const p = await project(c, t, 'Cascade');
      await c.query(`update studio.projects set updated_at = now() - interval '1 day' where id = $1`, [p]);
      await c.query(`update studio.projects set name = 'Renamed' where id = $1`, [p]);
      const { rows } = await c.query<{ fresh: boolean }>(`select updated_at > now() - interval '1 minute' as fresh from studio.projects where id = $1`, [p]);
      expect(rows[0].fresh).toBe(true);

      await c.query('insert into studio.conversations (tenant_id, project_id) values ($1, $2)', [t, p]);
      await c.query('delete from studio.tenants where id = $1', [t]);
      const left = await c.query('select 1 from studio.projects where tenant_id = $1 union all select 1 from studio.conversations where tenant_id = $1', [t]);
      expect(left.rowCount).toBe(0);
    });
  });
});
