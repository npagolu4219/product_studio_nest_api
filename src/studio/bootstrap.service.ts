import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DRIZZLE, type Database } from '../database/database.types';
import { tenants, users } from '../database/schema/studio.schema';
import { appId } from './app-ids';
import { withTenant, type StudioContext } from './studio-context';
import type { BootstrapDto } from './studio.dto';
import { readBriefs, readLifecycles, readPeople, readProjects, readTeams } from './studio-read';

/** Everything the app needs before its first screen, in one round trip. */
@Injectable()
export class BootstrapService {
  constructor(@Inject(DRIZZLE) private readonly db: Database) {}

  load(ctx: StudioContext): Promise<BootstrapDto> {
    return withTenant(this.db, ctx, async (tx) => {
      // Sequential on purpose: a transaction is one connection, which runs one query at a time.
      const [tenant] = await tx.select({ id: tenants.id, slug: tenants.slug, name: tenants.name }).from(tenants).where(eq(tenants.id, ctx.tenantId));
      const [me] = await tx
        .select({ id: users.id, legacyId: users.legacyId, email: users.email, name: users.displayName, initials: users.initials, role: users.jobTitle })
        .from(users)
        .where(eq(users.id, ctx.userId));
      const people = await readPeople(tx, ctx);
      const teamList = await readTeams(tx, ctx);
      const projectList = await readProjects(tx, ctx);
      const keys = new Map(projectList.map((p) => [p.uuid, p.id]));
      const lifecycles = await readLifecycles(tx, ctx, keys);
      const briefs = await readBriefs(tx, ctx, keys);
      return {
        me: { id: appId(me), uuid: me.id, email: me.email, name: me.name, initials: me.initials, role: me.role },
        tenant,
        people,
        teams: teamList,
        projects: projectList,
        lifecycles,
        briefs
      };
    });
  }
}
