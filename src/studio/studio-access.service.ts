import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { and, eq, sql } from 'drizzle-orm';
import type { RequestUser } from '../auth/request-user';
import type { Env } from '../config/env';
import { DRIZZLE, type Database } from '../database/database.types';
import { tenants, users } from '../database/schema/studio.schema';
import type { StudioContext, Tx } from './studio-context';
import { forbidden, notFound } from './studio-errors';

const CACHE_MS = 60_000;

/**
 * Turns the authenticated caller (an email) into a studio user in a workspace, and answers project access
 * questions. In dev mode the workspace is DEV_TENANT_SLUG; real sign-in will carry the tenant in the token.
 */
@Injectable()
export class StudioAccessService {
  private readonly tenantSlug: string;
  private readonly cache = new Map<string, { ctx: StudioContext; at: number }>();

  constructor(
    @Inject(DRIZZLE) private readonly db: Database,
    config: ConfigService<Env, true>
  ) {
    this.tenantSlug = config.get('DEV_TENANT_SLUG', { infer: true });
  }

  async context(user: RequestUser): Promise<StudioContext> {
    const key = user.email.toLowerCase();
    const hit = this.cache.get(key);
    if (hit && Date.now() - hit.at < CACHE_MS) return hit.ctx;

    const [row] = await this.db
      .select({ tenantId: tenants.id, userId: users.id, email: users.email, displayName: users.displayName, status: users.status })
      .from(users)
      .innerJoin(tenants, eq(tenants.id, users.tenantId))
      .where(and(eq(tenants.slug, this.tenantSlug), sql`lower(${users.email}) = ${key}`))
      .limit(1);
    if (!row || row.status === 'deactivated') {
      throw forbidden(`You don't have access to the "${this.tenantSlug}" workspace.`);
    }
    const ctx: StudioContext = { tenantId: row.tenantId, userId: row.userId, email: row.email, displayName: row.displayName };
    this.cache.set(key, { ctx, at: Date.now() });
    return ctx;
  }

  /** Forget a cached caller (after they're deactivated). */
  forget(email: string): void {
    this.cache.delete(email.toLowerCase());
  }

  /**
   * The caller's role on a project: their own membership, or the best role of a team they're in.
   * null = no access (the project then answers 404, as if it didn't exist).
   */
  async projectRole(tx: Tx, ctx: StudioContext, projectId: string): Promise<'owner' | 'editor' | 'viewer' | null> {
    const result = await tx.execute<{ role: string }>(sql`
      select role from studio.project_members
       where project_id = ${projectId} and user_id = ${ctx.userId} and tenant_id = ${ctx.tenantId}
      union all
      select pt.role from studio.project_teams pt
        join studio.team_members tm on tm.team_id = pt.team_id
       where pt.project_id = ${projectId} and tm.user_id = ${ctx.userId} and pt.tenant_id = ${ctx.tenantId}`);
    const roles = result.rows.map((r) => r.role);
    if (roles.includes('owner')) return 'owner';
    if (roles.includes('editor')) return 'editor';
    if (roles.includes('viewer')) return 'viewer';
    return null;
  }

  /** Throws unless the caller can change the project. */
  async requireEditor(tx: Tx, ctx: StudioContext, projectId: string, appProjectId: string): Promise<void> {
    const role = await this.projectRole(tx, ctx, projectId);
    if (!role) throw notFound('Project', appProjectId); // no access looks the same as no project
    if (role === 'viewer') throw forbidden('You can view this project but not change it.');
  }
}
