import { sql } from 'drizzle-orm';
import type { StudioContext, Tx } from './studio-context';
import type { BriefAnswerDto, LifecycleDto, PersonDto, ProjectDto, TeamDto } from './studio.dto';

/**
 * Read queries that build API responses in the shape the Angular app uses. Every id they return is an
 * app id: legacy_id when set, else the uuid. Every query filters on the caller's tenant.
 */

/**
 * Postgres timestamptz text ("2026-12-06 10:00:00.123456+05:30", "… +05") → ISO 8601 in UTC.
 * Arrays must be bound with sql.param(): a bare array in a drizzle sql template becomes "($1, $2)".
 */
export function iso(v: unknown): string {
  if (v instanceof Date) return v.toISOString();
  const m = String(v).match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2})(\.\d+)?(Z|[+-]\d{2}(?::?\d{2})?)?$/);
  if (!m) return new Date(String(v)).toISOString();
  const ms = (m[3] ?? '.000').slice(0, 4).padEnd(4, '0');
  let zone = m[4] ?? 'Z';
  if (/^[+-]\d{2}$/.test(zone)) zone += ':00';
  else if (/^[+-]\d{4}$/.test(zone)) zone = `${zone.slice(0, 3)}:${zone.slice(3)}`;
  return new Date(`${m[1]}T${m[2]}${ms}${zone}`).toISOString();
}
const isoDate = (v: unknown): string => (v instanceof Date ? v.toISOString().slice(0, 10) : String(v).slice(0, 10));

/** Projects the caller can see (directly or through a team), newest activity first. `only` limits to some uuids. */
export async function readProjects(tx: Tx, ctx: StudioContext, only?: string[]): Promise<ProjectDto[]> {
  if (only && !only.length) return [];
  const filter = only ? sql`and p.id = any(${sql.param(only)}::uuid[])` : sql``;
  const { rows } = await tx.execute<Record<string, unknown>>(sql`
    with access as (
      select pm.project_id, pm.role from studio.project_members pm
       where pm.user_id = ${ctx.userId} and pm.tenant_id = ${ctx.tenantId}
      union all
      select pt.project_id, pt.role from studio.project_teams pt
        join studio.team_members tm on tm.team_id = pt.team_id
       where tm.user_id = ${ctx.userId} and pt.tenant_id = ${ctx.tenantId}
    ), best as (
      select project_id,
             case when bool_or(role = 'owner') then 'owner' when bool_or(role = 'editor') then 'editor' else 'viewer' end as role
        from access group by project_id
    )
    select p.id, p.legacy_id, p.name, p.description, p.status, p.color_index, p.progress, p.tags, p.jira_key, p.ado_project,
           p.memory_auto_update, p.created_at, p.updated_at, p.rag_collections, b.role,
           coalesce(o.display_name, '') as owner_name,
           coalesce((select array_agg(u.display_name order by (u.id = p.owner_id) desc, pm.added_at)
                       from studio.project_members pm join studio.users u on u.id = pm.user_id
                      where pm.project_id = p.id and u.status <> 'deactivated'), '{}') as team_names,
           coalesce((select array_agg(coalesce(u.legacy_id, u.id::text) order by (u.id = p.owner_id) desc, pm.added_at)
                       from studio.project_members pm join studio.users u on u.id = pm.user_id
                      where pm.project_id = p.id and u.status <> 'deactivated'), '{}') as member_ids,
           coalesce((select array_agg(distinct ic.provider)
                       from studio.project_integrations pi join studio.integration_connections ic on ic.id = pi.connection_id
                      where pi.project_id = p.id), '{}') as integrations,
           (select count(*) from studio.documents d where d.project_id = p.id and d.deleted_at is null) as documents,
           (select count(distinct c.agent_id) from studio.conversations c where c.project_id = p.id and c.agent_id is not null) as agents
      from studio.projects p
      join best b on b.project_id = p.id
      left join studio.users o on o.id = p.owner_id
     where p.tenant_id = ${ctx.tenantId} and p.archived_at is null ${filter}
     order by p.updated_at desc`);

  return rows.map((r) => ({
    id: (r['legacy_id'] as string | null) ?? (r['id'] as string),
    uuid: r['id'] as string,
    name: r['name'] as string,
    description: r['description'] as string,
    status: r['status'] as ProjectDto['status'],
    owner: r['owner_name'] as string,
    team: r['team_names'] as string[],
    memberIds: r['member_ids'] as string[],
    createdAt: iso(r['created_at']),
    updatedAt: iso(r['updated_at']),
    tags: r['tags'] as string[],
    progress: Number(r['progress']),
    integrations: r['integrations'] as string[],
    aiAgents: Number(r['agents']),
    artifacts: Number(r['documents']),
    ...(r['jira_key'] ? { jiraKey: r['jira_key'] as string } : {}),
    ...(r['ado_project'] ? { adoProject: r['ado_project'] as string } : {}),
    memoryAutoUpdate: r['memory_auto_update'] as boolean,
    colorIndex: (r['color_index'] as number | null) ?? null,
    role: r['role'] as ProjectDto['role'],
    ragCollections: (r['rag_collections'] as string[]) ?? []
  }));
}

/** Everyone active in the workspace (the Teams page directory). */
export async function readPeople(tx: Tx, ctx: StudioContext, only?: string[]): Promise<PersonDto[]> {
  if (only && !only.length) return [];
  const filter = only ? sql`and u.id = any(${sql.param(only)}::uuid[])` : sql``;
  const { rows } = await tx.execute<Record<string, unknown>>(sql`
    select u.id, u.legacy_id, u.display_name, u.job_title, u.initials, u.email, u.skills, u.availability,
           (select count(*) from studio.buddy_items b where b.user_id = u.id and b.status = 'pending') as open_items
      from studio.users u
     where u.tenant_id = ${ctx.tenantId} and u.status <> 'deactivated' ${filter}
     order by u.display_name`);
  return rows.map((r) => ({
    id: (r['legacy_id'] as string | null) ?? (r['id'] as string),
    uuid: r['id'] as string,
    name: r['display_name'] as string,
    role: r['job_title'] as string,
    avatar: (r['initials'] as string) || initialsOf(r['display_name'] as string),
    email: r['email'] as string,
    skills: r['skills'] as string[],
    availability: Number(r['availability']),
    assignedStories: Number(r['open_items'])
  }));
}

/** Every team in the workspace, with members and assigned projects as app ids. */
export async function readTeams(tx: Tx, ctx: StudioContext, only?: string[]): Promise<TeamDto[]> {
  if (only && !only.length) return [];
  const filter = only ? sql`and t.id = any(${sql.param(only)}::uuid[])` : sql``;
  const { rows } = await tx.execute<Record<string, unknown>>(sql`
    select t.id, t.legacy_id, t.name, t.description, t.created_at,
           coalesce((select array_agg(coalesce(u.legacy_id, u.id::text) order by tm.added_at)
                       from studio.team_members tm join studio.users u on u.id = tm.user_id
                      where tm.team_id = t.id and u.status <> 'deactivated'), '{}') as member_ids,
           coalesce((select array_agg(coalesce(p.legacy_id, p.id::text) order by pt.added_at)
                       from studio.project_teams pt join studio.projects p on p.id = pt.project_id
                      where pt.team_id = t.id and p.archived_at is null), '{}') as project_ids
      from studio.teams t
     where t.tenant_id = ${ctx.tenantId} ${filter}
     order by t.created_at, t.name`);
  return rows.map((r) => ({
    id: (r['legacy_id'] as string | null) ?? (r['id'] as string),
    uuid: r['id'] as string,
    name: r['name'] as string,
    description: r['description'] as string,
    memberIds: r['member_ids'] as string[],
    projectIds: r['project_ids'] as string[],
    createdAt: iso(r['created_at'])
  }));
}

/** Lifecycles of the given projects (uuid → app id), keyed by app id. */
export async function readLifecycles(tx: Tx, ctx: StudioContext, projects: Map<string, string>): Promise<Record<string, LifecycleDto>> {
  const ids = [...projects.keys()];
  if (!ids.length) return {};
  // One after another: a transaction is one connection, which runs one query at a time.
  const lcs = await tx.execute<Record<string, unknown>>(sql`
      select project_id, phases, current_phase, completed_phases, cadence, review_after_days, success_criteria
        from studio.project_lifecycles where tenant_id = ${ctx.tenantId} and project_id = any(${sql.param(ids)}::uuid[])`);
  const targets = await tx.execute<Record<string, unknown>>(sql`
      select project_id, phase, target_date from studio.project_phase_targets
       where tenant_id = ${ctx.tenantId} and project_id = any(${sql.param(ids)}::uuid[])`);
  const metrics = await tx.execute<Record<string, unknown>>(sql`
      select id, project_id, name, baseline, target from studio.project_metrics
       where tenant_id = ${ctx.tenantId} and project_id = any(${sql.param(ids)}::uuid[]) order by position, created_at`);
  const out: Record<string, LifecycleDto> = {};
  for (const r of lcs.rows) {
    const pid = r['project_id'] as string;
    out[projects.get(pid)!] = {
      phases: r['phases'] as string[],
      current: r['current_phase'] as string,
      completed: r['completed_phases'] as string[],
      targets: Object.fromEntries(targets.rows.filter((t) => t['project_id'] === pid).map((t) => [t['phase'] as string, isoDate(t['target_date'])])),
      evaluation: {
        metrics: metrics.rows
          .filter((m) => m['project_id'] === pid)
          .map((m) => ({ id: m['id'] as string, name: m['name'] as string, ...(m['baseline'] ? { baseline: m['baseline'] as string } : {}), target: m['target'] as string })),
        cadence: r['cadence'] as string,
        reviewAfterDays: Number(r['review_after_days']),
        criteria: r['success_criteria'] as string
      }
    };
  }
  return out;
}

/** Guided-mode answers of the given projects (uuid → app id), keyed by app id. */
export async function readBriefs(tx: Tx, ctx: StudioContext, projects: Map<string, string>): Promise<Record<string, BriefAnswerDto[]>> {
  const ids = [...projects.keys()];
  if (!ids.length) return {};
  const { rows } = await tx.execute<Record<string, unknown>>(sql`
    select project_id, question_id, answer, answered_at from studio.project_brief_answers
     where tenant_id = ${ctx.tenantId} and project_id = any(${sql.param(ids)}::uuid[]) order by answered_at`);
  const out: Record<string, BriefAnswerDto[]> = {};
  for (const r of rows) {
    const key = projects.get(r['project_id'] as string)!;
    (out[key] ??= []).push({ questionId: r['question_id'] as string, answer: r['answer'] as string, at: iso(r['answered_at']) });
  }
  return out;
}

export function initialsOf(name: string): string {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('') || '?';
}
