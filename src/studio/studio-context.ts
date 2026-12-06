import { sql } from 'drizzle-orm';
import type { Database } from '../database/database.types';

/** Who is calling, inside which workspace. Resolved once per request by StudioAccessService. */
export interface StudioContext {
  tenantId: string;
  userId: string;
  email: string;
  displayName: string;
}

export type Tx = Parameters<Parameters<Database['transaction']>[0]>[0];

/**
 * Runs fn in a transaction scoped to the caller's tenant: sets app.tenant_id, which the row-level security
 * policies (db/studio/V007) check. Queries still filter on tenant_id explicitly, so they stay correct even when
 * connected as the table owner (who bypasses the policies), as in local development.
 */
export function withTenant<T>(db: Database, ctx: StudioContext, fn: (tx: Tx) => Promise<T>): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select set_config('app.tenant_id', ${ctx.tenantId}, true)`);
    return fn(tx);
  });
}
