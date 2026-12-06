import { Inject, Injectable } from '@nestjs/common';
import { and, eq, notInArray, sql } from 'drizzle-orm';
import { DRIZZLE, type Database } from '../database/database.types';
import { projectMembers, projectTeams, teamMembers, teams, users } from '../database/schema/studio.schema';
import { resolveIds, resolveOne } from './app-ids';
import { audit } from './audit';
import { StudioAccessService } from './studio-access.service';
import { withTenant, type StudioContext, type Tx } from './studio-context';
import type { CreatePerson, CreateTeam, PersonDto, TeamDto, UpdatePerson, UpdateTeam } from './studio.dto';
import { badRequest, mapDbError } from './studio-errors';
import { initialsOf, readPeople, readTeams } from './studio-read';

/**
 * The workspace directory (people) and teams (Teams page). Any member of the workspace can manage them for now;
 * a workspace-admin role comes with real sign-in. Assigning a team to a project needs edit access to that project.
 */
@Injectable()
export class PeopleTeamsService {
  constructor(
    @Inject(DRIZZLE) private readonly db: Database,
    private readonly access: StudioAccessService
  ) {}

  // ── People ──

  async createPerson(ctx: StudioContext, input: CreatePerson): Promise<PersonDto> {
    return withTenant(this.db, ctx, async (tx) => {
      try {
        const [row] = await tx
          .insert(users)
          .values({
            ...(input.id ? { id: input.id } : {}),
            tenantId: ctx.tenantId,
            email: input.email,
            displayName: input.name,
            initials: initialsOf(input.name),
            jobTitle: input.role ?? '',
            skills: input.skills ?? [],
            availability: input.availability ?? 100,
            status: 'invited'
          })
          .returning({ id: users.id });
        await audit(tx, ctx, 'person.added', 'user', row.id, null, { name: input.name });
        return (await readPeople(tx, ctx, [row.id]))[0];
      } catch (e) {
        mapDbError(e);
      }
    });
  }

  async updatePerson(ctx: StudioContext, ref: string, input: UpdatePerson): Promise<PersonDto> {
    return withTenant(this.db, ctx, async (tx) => {
      const id = await resolveOne(tx, ctx.tenantId, 'person', ref);
      try {
        await tx
          .update(users)
          .set({
            ...(input.name !== undefined ? { displayName: input.name, initials: initialsOf(input.name) } : {}),
            ...(input.role !== undefined ? { jobTitle: input.role } : {}),
            ...(input.email !== undefined ? { email: input.email } : {}),
            ...(input.skills !== undefined ? { skills: input.skills } : {}),
            ...(input.availability !== undefined ? { availability: input.availability } : {})
          })
          .where(and(eq(users.id, id), eq(users.tenantId, ctx.tenantId)));
      } catch (e) {
        mapDbError(e);
      }
      await audit(tx, ctx, 'person.updated', 'user', id, null, input);
      return (await readPeople(tx, ctx, [id]))[0];
    });
  }

  /**
   * "Remove" on the Teams page: takes the person out of every team and project and deactivates their account.
   * The row stays, so their name still shows on what they wrote.
   */
  async removePerson(ctx: StudioContext, ref: string): Promise<void> {
    await withTenant(this.db, ctx, async (tx) => {
      const id = await resolveOne(tx, ctx.tenantId, 'person', ref);
      if (id === ctx.userId) throw badRequest('You can’t remove yourself.');
      const [p] = await tx.select({ email: users.email }).from(users).where(eq(users.id, id));
      await tx.delete(teamMembers).where(eq(teamMembers.userId, id));
      await tx.delete(projectMembers).where(and(eq(projectMembers.userId, id), sql`${projectMembers.role} <> 'owner'`));
      await tx.update(users).set({ status: 'deactivated' }).where(eq(users.id, id));
      await audit(tx, ctx, 'person.removed', 'user', id, null);
      this.access.forget(p.email);
    });
  }

  // ── Teams ──

  async createTeam(ctx: StudioContext, input: CreateTeam): Promise<TeamDto> {
    return withTenant(this.db, ctx, async (tx) => {
      try {
        const [row] = await tx
          .insert(teams)
          .values({ ...(input.id ? { id: input.id } : {}), tenantId: ctx.tenantId, name: input.name, description: input.description ?? '', createdBy: ctx.userId })
          .returning({ id: teams.id });
        if (input.memberIds?.length) await this.setTeamMembers(tx, ctx, row.id, input.memberIds);
        if (input.projectIds?.length) await this.setTeamProjects(tx, ctx, row.id, input.projectIds);
        await audit(tx, ctx, 'team.created', 'team', row.id, null, { name: input.name });
        return (await readTeams(tx, ctx, [row.id]))[0];
      } catch (e) {
        mapDbError(e);
      }
    });
  }

  async updateTeam(ctx: StudioContext, ref: string, input: UpdateTeam): Promise<TeamDto> {
    return withTenant(this.db, ctx, async (tx) => {
      const id = await resolveOne(tx, ctx.tenantId, 'team', ref);
      try {
        if (input.name !== undefined || input.description !== undefined) {
          await tx
            .update(teams)
            .set({ ...(input.name !== undefined ? { name: input.name } : {}), ...(input.description !== undefined ? { description: input.description } : {}) })
            .where(and(eq(teams.id, id), eq(teams.tenantId, ctx.tenantId)));
        }
        if (input.memberIds) await this.setTeamMembers(tx, ctx, id, input.memberIds);
        if (input.projectIds) await this.setTeamProjects(tx, ctx, id, input.projectIds);
      } catch (e) {
        mapDbError(e);
      }
      await audit(tx, ctx, 'team.updated', 'team', id, null, input);
      return (await readTeams(tx, ctx, [id]))[0];
    });
  }

  async removeTeam(ctx: StudioContext, ref: string): Promise<void> {
    await withTenant(this.db, ctx, async (tx) => {
      const id = await resolveOne(tx, ctx.tenantId, 'team', ref);
      await tx.delete(teams).where(and(eq(teams.id, id), eq(teams.tenantId, ctx.tenantId)));
      await audit(tx, ctx, 'team.removed', 'team', id, null);
    });
  }

  private async setTeamMembers(tx: Tx, ctx: StudioContext, teamId: string, refs: string[]): Promise<void> {
    const ids = [...new Set((await resolveIds(tx, ctx.tenantId, 'person', refs)).values())];
    await tx.delete(teamMembers).where(and(eq(teamMembers.teamId, teamId), ids.length ? notInArray(teamMembers.userId, ids) : sql`true`));
    if (ids.length) await tx.insert(teamMembers).values(ids.map((userId) => ({ teamId, userId, tenantId: ctx.tenantId }))).onConflictDoNothing();
  }

  /** Assigns the team to exactly these projects. Projects being added or removed need the caller's edit access. */
  private async setTeamProjects(tx: Tx, ctx: StudioContext, teamId: string, refs: string[]): Promise<void> {
    const map = await resolveIds(tx, ctx.tenantId, 'project', refs);
    const ids = [...new Set(map.values())];
    const current = (await tx.select({ projectId: projectTeams.projectId }).from(projectTeams).where(eq(projectTeams.teamId, teamId))).map((r) => r.projectId);
    const changed = [...ids.filter((p) => !current.includes(p)), ...current.filter((p) => !ids.includes(p))];
    for (const projectId of changed) {
      const label = [...map.entries()].find(([, v]) => v === projectId)?.[0] ?? projectId;
      await this.access.requireEditor(tx, ctx, projectId, label);
    }
    await tx.delete(projectTeams).where(and(eq(projectTeams.teamId, teamId), ids.length ? notInArray(projectTeams.projectId, ids) : sql`true`));
    if (ids.length) await tx.insert(projectTeams).values(ids.map((projectId) => ({ projectId, teamId, tenantId: ctx.tenantId }))).onConflictDoNothing();
  }
}
