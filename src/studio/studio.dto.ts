import { z } from 'zod';

/**
 * Request bodies (validated with zod) and response shapes of the studio API. Responses mirror the Angular
 * app's models (Project, Team, TeamMember, ProjectLifecycle) so its services can use them as they are.
 * Every id in a response is an app id (see app-ids.ts); every id in a request may be an app id or a uuid.
 */

const PHASES = ['discover', 'define', 'design', 'build', 'validate', 'launch', 'evaluate'] as const;
const PROVIDERS = ['jira', 'ado', 'github', 'confluence', 'figma', 'slack', 'teams'] as const;
export const BRIEF_QUESTIONS = ['problem', 'audience', 'outcome', 'metric', 'scope', 'timeline', 'constraints'] as const;

const text = (max: number) => z.string().trim().max(max);
const ref = z.string().trim().min(1).max(80);
const uuid = z.uuid();

// ── Projects ──
const projectFields = {
  name: text(80).min(1, 'Give the project a name'),
  description: text(500),
  status: z.enum(['active', 'paused', 'completed', 'draft']),
  colorIndex: z.number().int().min(0).max(31).nullable(),
  progress: z.number().int().min(0).max(100),
  tags: z.array(text(40).min(1)).max(20),
  memoryAutoUpdate: z.boolean(),
  jiraKey: text(20).nullable(),
  adoProject: text(120).nullable(),
  /** People on the project (besides the owner). */
  memberIds: z.array(ref).max(200),
  /** Tools the project uses. */
  integrations: z.array(z.enum(PROVIDERS)).max(PROVIDERS.length),
  /** Vector-store collections the project's chat searches (agent fabric retrieval). Empty = the server default. */
  ragCollections: z.array(z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{1,61}[A-Za-z0-9]$/, 'Collection names are 3–63 letters, digits, dots, dashes or underscores')).max(10)
};
export const createProjectSchema = z.object({ id: uuid.optional(), ...projectFields }).partial({
  description: true, status: true, colorIndex: true, progress: true, tags: true, memoryAutoUpdate: true,
  jiraKey: true, adoProject: true, memberIds: true, integrations: true, ragCollections: true
});
export const updateProjectSchema = z.object(projectFields).partial().refine((v) => Object.keys(v).length > 0, 'Nothing to change');
export type CreateProject = z.infer<typeof createProjectSchema>;
export type UpdateProject = z.infer<typeof updateProjectSchema>;

// ── Lifecycle ──
export const lifecycleSchema = z
  .object({
    phases: z.array(z.enum(PHASES)).min(1),
    current: z.enum(PHASES),
    completed: z.array(z.enum(PHASES)).default([]),
    targets: z.partialRecord(z.enum(PHASES), z.iso.date()).default({}),
    evaluation: z.object({
      metrics: z.array(z.object({ id: z.string().optional(), name: text(120).min(1), baseline: text(60).optional(), target: text(60).min(1) })).max(20),
      cadence: z.enum(['weekly', 'biweekly', 'monthly', 'quarterly']),
      reviewAfterDays: z.number().int().min(1).max(365),
      criteria: text(1000)
    })
  })
  .refine((l) => l.phases.includes('evaluate'), { message: 'Evaluate is always part of the lifecycle', path: ['phases'] })
  .refine((l) => l.phases.includes(l.current), { message: 'The current phase must be one of the phases', path: ['current'] });
export type LifecycleInput = z.infer<typeof lifecycleSchema>;

// ── Project brief ──
export const briefAnswerSchema = z.object({ answer: text(2000) });

// ── People and teams ──
const personFields = {
  name: text(120).min(1, 'Enter a name'),
  role: text(120),
  email: z.email('Enter a valid email').max(254),
  skills: z.array(text(40).min(1)).max(30),
  availability: z.number().int().min(0).max(100)
};
export const createPersonSchema = z.object({ id: uuid.optional(), ...personFields }).partial({ role: true, skills: true, availability: true });
export const updatePersonSchema = z.object(personFields).partial().refine((v) => Object.keys(v).length > 0, 'Nothing to change');
export type CreatePerson = z.infer<typeof createPersonSchema>;
export type UpdatePerson = z.infer<typeof updatePersonSchema>;

const teamFields = {
  name: text(80).min(1, 'Give the team a name'),
  description: text(300),
  memberIds: z.array(ref).max(500),
  projectIds: z.array(ref).max(200)
};
export const createTeamSchema = z.object({ id: uuid.optional(), ...teamFields }).partial({ description: true, memberIds: true, projectIds: true });
export const updateTeamSchema = z.object(teamFields).partial().refine((v) => Object.keys(v).length > 0, 'Nothing to change');
export type CreateTeam = z.infer<typeof createTeamSchema>;
export type UpdateTeam = z.infer<typeof updateTeamSchema>;

// ── Responses ──
export interface ProjectDto {
  id: string;
  uuid: string;
  name: string;
  description: string;
  status: 'active' | 'paused' | 'completed' | 'draft';
  owner: string;
  team: string[];
  memberIds: string[];
  createdAt: string;
  updatedAt: string;
  tags: string[];
  progress: number;
  integrations: string[];
  aiAgents: number;
  artifacts: number;
  jiraKey?: string;
  adoProject?: string;
  memoryAutoUpdate: boolean;
  colorIndex: number | null;
  role: 'owner' | 'editor' | 'viewer';
  ragCollections: string[];
}

export interface PersonDto {
  id: string;
  uuid: string;
  name: string;
  role: string;
  avatar: string;
  email: string;
  skills: string[];
  availability: number;
  assignedStories: number;
}

export interface TeamDto {
  id: string;
  uuid: string;
  name: string;
  description: string;
  memberIds: string[];
  projectIds: string[];
  createdAt: string;
}

export interface LifecycleDto {
  phases: string[];
  current: string;
  completed: string[];
  targets: Record<string, string>;
  evaluation: { metrics: { id: string; name: string; baseline?: string; target: string }[]; cadence: string; reviewAfterDays: number; criteria: string };
}

export interface BriefAnswerDto {
  questionId: string;
  answer: string;
  at: string;
}

export interface BootstrapDto {
  me: { id: string; uuid: string; email: string; name: string; initials: string; role: string };
  tenant: { id: string; slug: string; name: string };
  people: PersonDto[];
  teams: TeamDto[];
  projects: ProjectDto[];
  lifecycles: Record<string, LifecycleDto>;
  briefs: Record<string, BriefAnswerDto[]>;
}
