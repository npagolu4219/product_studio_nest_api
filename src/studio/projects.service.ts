import { Inject, Injectable } from '@nestjs/common';
import { and, eq, inArray, notInArray, sql } from 'drizzle-orm';
import { DRIZZLE, type Database } from '../database/database.types';
import {
  integrationConnections, projectBriefAnswers, projectIntegrations, projectLifecycles, projectMembers, projectMetrics,
  projectPhaseTargets, projects
} from '../database/schema/studio.schema';
import { resolveIds, resolveOne } from './app-ids';
import { audit } from './audit';
import { StudioAccessService } from './studio-access.service';
import { withTenant, type StudioContext, type Tx } from './studio-context';
import type { BriefAnswerDto, CreateProject, LifecycleDto, LifecycleInput, ProjectDto, UpdateProject } from './studio.dto';
import { mapDbError, notFound } from './studio-errors';
import { iso, readBriefs, readLifecycles, readProjects } from './studio-read';

const PHASE_ORDER = ['discover', 'define', 'design', 'build', 'validate', 'launch', 'evaluate'];
const TOOL_NAMES: Record<string, string> = {
  jira: 'Jira', ado: 'Azure DevOps', github: 'GitHub', confluence: 'Confluence', figma: 'Figma', slack: 'Slack', teams: 'Microsoft Teams'
};

/** Projects, their people and tools, lifecycle and guided-mode brief. */
@Injectable()
export class ProjectsService {
  constructor(
    @Inject(DRIZZLE) private readonly db: Database,
    private readonly access: StudioAccessService
  ) {}

  /** Creates a project owned by the caller. The client may choose the id (a uuid) so it can use it right away. */
  async create(ctx: StudioContext, input: CreateProject): Promise<ProjectDto> {
    return withTenant(this.db, ctx, async (tx) => {
      try {
        const [row] = await tx
          .insert(projects)
          .values({
            ...(input.id ? { id: input.id } : {}),
            tenantId: ctx.tenantId,
            name: input.name,
            description: input.description ?? '',
            status: input.status ?? 'active',
            ownerId: ctx.userId,
            colorIndex: input.colorIndex ?? null,
            progress: input.progress ?? 0,
            tags: input.tags ?? [],
            jiraKey: input.jiraKey ?? null,
            adoProject: input.adoProject ?? null,
            memoryAutoUpdate: input.memoryAutoUpdate ?? false,
            ragCollections: input.ragCollections ?? [],
            createdBy: ctx.userId
          })
          .returning({ id: projects.id });
        await tx.insert(projectMembers).values({ projectId: row.id, userId: ctx.userId, tenantId: ctx.tenantId, role: 'owner' });
        if (input.memberIds?.length) await this.setMembers(tx, ctx, row.id, input.memberIds);
        if (input.integrations?.length) await this.setIntegrations(tx, ctx, row.id, input.integrations);
        await audit(tx, ctx, 'project.created', 'project', row.id, row.id, { name: input.name });
        return (await readProjects(tx, ctx, [row.id]))[0];
      } catch (e) {
        mapDbError(e);
      }
    });
  }

  async update(ctx: StudioContext, ref: string, input: UpdateProject): Promise<ProjectDto> {
    return withTenant(this.db, ctx, async (tx) => {
      const id = await resolveOne(tx, ctx.tenantId, 'project', ref);
      await this.access.requireEditor(tx, ctx, id, ref);
      const { memberIds, integrations, ...fields } = input;
      try {
        // Any change (members and tools included) counts as activity on the project.
        await tx.update(projects).set({ ...fields, updatedAt: sql`now()` }).where(and(eq(projects.id, id), eq(projects.tenantId, ctx.tenantId)));
        if (memberIds) await this.setMembers(tx, ctx, id, memberIds);
        if (integrations) await this.setIntegrations(tx, ctx, id, integrations);
      } catch (e) {
        mapDbError(e);
      }
      await audit(tx, ctx, 'project.updated', 'project', id, id, input);
      return (await readProjects(tx, ctx, [id]))[0];
    });
  }

  /** Replaces the lifecycle (phases, current phase, targets, evaluation plan). */
  async putLifecycle(ctx: StudioContext, ref: string, input: LifecycleInput): Promise<LifecycleDto> {
    return withTenant(this.db, ctx, async (tx) => {
      const id = await resolveOne(tx, ctx.tenantId, 'project', ref);
      await this.access.requireEditor(tx, ctx, id, ref);
      const phases = PHASE_ORDER.filter((p) => input.phases.includes(p as never));
      const values = {
        phases,
        currentPhase: input.current,
        completedPhases: PHASE_ORDER.filter((p) => input.completed.includes(p as never) && phases.includes(p)),
        cadence: input.evaluation.cadence,
        reviewAfterDays: input.evaluation.reviewAfterDays,
        successCriteria: input.evaluation.criteria
      };
      try {
        await tx
          .insert(projectLifecycles)
          .values({ projectId: id, tenantId: ctx.tenantId, ...values })
          .onConflictDoUpdate({ target: projectLifecycles.projectId, set: { ...values, updatedAt: sql`now()` } });
        await tx.delete(projectPhaseTargets).where(eq(projectPhaseTargets.projectId, id));
        const targets = Object.entries(input.targets).filter(([phase, date]) => date && phases.includes(phase));
        if (targets.length) {
          await tx.insert(projectPhaseTargets).values(targets.map(([phase, date]) => ({ projectId: id, tenantId: ctx.tenantId, phase, targetDate: date! })));
        }
        await tx.delete(projectMetrics).where(eq(projectMetrics.projectId, id));
        if (input.evaluation.metrics.length) {
          await tx.insert(projectMetrics).values(
            input.evaluation.metrics.map((m, position) => ({ projectId: id, tenantId: ctx.tenantId, name: m.name, baseline: m.baseline || null, target: m.target, position }))
          );
        }
      } catch (e) {
        mapDbError(e);
      }
      await tx.update(projects).set({ updatedAt: sql`now()` }).where(eq(projects.id, id));
      await audit(tx, ctx, 'project.lifecycle.updated', 'project', id, id, { current: input.current });
      return (await readLifecycles(tx, ctx, new Map([[id, ref]])))[ref];
    });
  }

  /** Saves one guided-mode answer ('' = skipped). Answering again replaces it. */
  async putBriefAnswer(ctx: StudioContext, ref: string, questionId: string, answer: string): Promise<BriefAnswerDto> {
    return withTenant(this.db, ctx, async (tx) => {
      const id = await resolveOne(tx, ctx.tenantId, 'project', ref);
      await this.access.requireEditor(tx, ctx, id, ref);
      const [row] = await tx
        .insert(projectBriefAnswers)
        .values({ projectId: id, questionId, tenantId: ctx.tenantId, answer, answeredBy: ctx.userId })
        .onConflictDoUpdate({
          target: [projectBriefAnswers.projectId, projectBriefAnswers.questionId],
          set: { answer, answeredBy: ctx.userId, answeredAt: sql`now()` }
        })
        .returning({ answeredAt: projectBriefAnswers.answeredAt });
      return { questionId, answer, at: iso(row.answeredAt) };
    });
  }

  async get(ctx: StudioContext, ref: string): Promise<{ project: ProjectDto; lifecycle: LifecycleDto | null; brief: BriefAnswerDto[] }> {
    return withTenant(this.db, ctx, async (tx) => {
      const id = await resolveOne(tx, ctx.tenantId, 'project', ref);
      const [project] = await readProjects(tx, ctx, [id]);
      if (!project) throw notFound('Project', ref);
      const key = new Map([[id, project.id]]);
      const lifecycles = await readLifecycles(tx, ctx, key);
      const briefs = await readBriefs(tx, ctx, key);
      return { project, lifecycle: lifecycles[project.id] ?? null, brief: briefs[project.id] ?? [] };
    });
  }

  /** Direct members besides the owner, who always stays on the project. */
  private async setMembers(tx: Tx, ctx: StudioContext, projectId: string, refs: string[]): Promise<void> {
    const ids = [...new Set((await resolveIds(tx, ctx.tenantId, 'person', refs)).values())];
    const [p] = await tx.select({ ownerId: projects.ownerId }).from(projects).where(eq(projects.id, projectId));
    const keep = [...new Set([...ids, ...(p?.ownerId ? [p.ownerId] : [])])];
    await tx.delete(projectMembers).where(and(eq(projectMembers.projectId, projectId), notInArray(projectMembers.userId, keep)));
    if (ids.length) {
      await tx
        .insert(projectMembers)
        .values(ids.map((userId) => ({ projectId, userId, tenantId: ctx.tenantId, role: userId === p?.ownerId ? 'owner' : 'editor' })))
        .onConflictDoNothing();
    }
  }

  /** Links the project to the workspace's connection for each tool, adding a pending connection where there's none yet. */
  private async setIntegrations(tx: Tx, ctx: StudioContext, projectId: string, providers: string[]): Promise<void> {
    const wanted = [...new Set(providers)];
    let conns = wanted.length
      ? await tx
          .select({ id: integrationConnections.id, provider: integrationConnections.provider })
          .from(integrationConnections)
          .where(and(eq(integrationConnections.tenantId, ctx.tenantId), inArray(integrationConnections.provider, wanted)))
      : [];
    const missing = wanted.filter((p) => !conns.some((c) => c.provider === p));
    if (missing.length) {
      const added = await tx
        .insert(integrationConnections)
        .values(missing.map((provider) => ({ tenantId: ctx.tenantId, provider, name: TOOL_NAMES[provider] ?? provider, status: 'pending', createdBy: ctx.userId })))
        .returning({ id: integrationConnections.id, provider: integrationConnections.provider });
      conns = [...conns, ...added];
    }
    // One connection per tool for the project (the first, when a workspace has several instances).
    const chosen = wanted.map((p) => conns.find((c) => c.provider === p)!.id);
    await tx.delete(projectIntegrations).where(and(eq(projectIntegrations.projectId, projectId), chosen.length ? notInArray(projectIntegrations.connectionId, chosen) : sql`true`));
    if (chosen.length) {
      await tx.insert(projectIntegrations).values(chosen.map((connectionId) => ({ projectId, connectionId, tenantId: ctx.tenantId }))).onConflictDoNothing();
    }
  }
}

