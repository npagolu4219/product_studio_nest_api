--liquibase formatted sql
-- Projects and everything that hangs off one (app: Project, ProjectLifecycle, project brief, project context).

--changeset studio:002-projects
CREATE TABLE studio.projects (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id           uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  name                text NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 80),
  description         text NOT NULL DEFAULT '' CHECK (length(description) <= 500),
  status              text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed', 'draft')),
  owner_id            uuid REFERENCES studio.users(id) ON DELETE SET NULL,
  color_index         smallint CHECK (color_index BETWEEN 0 AND 31),          -- psc.project.colors
  progress            smallint NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  tags                text[] NOT NULL DEFAULT '{}',
  jira_key            text,
  ado_project         text,
  memory_auto_update  boolean NOT NULL DEFAULT false,                         -- organise chats into Product Memory daily
  created_by          uuid REFERENCES studio.users(id) ON DELETE SET NULL,
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now(),
  archived_at         timestamptz
);
CREATE INDEX projects_tenant_idx ON studio.projects (tenant_id, updated_at DESC) WHERE archived_at IS NULL;
CREATE TRIGGER projects_updated BEFORE UPDATE ON studio.projects FOR EACH ROW EXECUTE FUNCTION studio.set_updated_at();

--changeset studio:002-project-access
-- Who works on a project: individual people (Project.team) and whole teams (Team.projectIds).
CREATE TABLE studio.project_members (
  project_id  uuid NOT NULL REFERENCES studio.projects(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES studio.users(id) ON DELETE CASCADE,
  tenant_id   uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  role        text NOT NULL DEFAULT 'editor' CHECK (role IN ('owner', 'editor', 'viewer')),
  added_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (project_id, user_id)
);
CREATE INDEX project_members_user_idx ON studio.project_members (user_id);

CREATE TABLE studio.project_teams (
  project_id  uuid NOT NULL REFERENCES studio.projects(id) ON DELETE CASCADE,
  team_id     uuid NOT NULL REFERENCES studio.teams(id) ON DELETE CASCADE,
  tenant_id   uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  role        text NOT NULL DEFAULT 'editor' CHECK (role IN ('editor', 'viewer')),
  added_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (project_id, team_id)
);
CREATE INDEX project_teams_team_idx ON studio.project_teams (team_id);

--changeset studio:002-lifecycle
-- Product development lifecycle per project (app: ProjectLifecycle, psc.project-lifecycle.v1).
CREATE TABLE studio.project_lifecycles (
  project_id          uuid PRIMARY KEY REFERENCES studio.projects(id) ON DELETE CASCADE,
  tenant_id           uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  phases              text[] NOT NULL CHECK (phases <@ ARRAY['discover','define','design','build','validate','launch','evaluate'] AND 'evaluate' = ANY (phases)),
  current_phase       text NOT NULL CHECK (current_phase IN ('discover','define','design','build','validate','launch','evaluate')),
  completed_phases    text[] NOT NULL DEFAULT '{}' CHECK (completed_phases <@ ARRAY['discover','define','design','build','validate','launch','evaluate']),
  cadence             text NOT NULL DEFAULT 'biweekly' CHECK (cadence IN ('weekly', 'biweekly', 'monthly', 'quarterly')),
  review_after_days   smallint NOT NULL DEFAULT 30 CHECK (review_after_days BETWEEN 1 AND 365),
  success_criteria    text NOT NULL DEFAULT '',
  updated_at          timestamptz NOT NULL DEFAULT now(),
  CHECK (current_phase = ANY (phases))
);
CREATE TRIGGER project_lifecycles_updated BEFORE UPDATE ON studio.project_lifecycles FOR EACH ROW EXECUTE FUNCTION studio.set_updated_at();

CREATE TABLE studio.project_phase_targets (
  project_id   uuid NOT NULL REFERENCES studio.project_lifecycles(project_id) ON DELETE CASCADE,
  phase        text NOT NULL CHECK (phase IN ('discover','define','design','build','validate','launch','evaluate')),
  tenant_id    uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  target_date  date NOT NULL,
  PRIMARY KEY (project_id, phase)
);

-- Success metrics the project is evaluated on ("Checkout conversion: 2.1% → 3%").
CREATE TABLE studio.project_metrics (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id  uuid NOT NULL REFERENCES studio.project_lifecycles(project_id) ON DELETE CASCADE,
  tenant_id   uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  name        text NOT NULL CHECK (length(trim(name)) > 0),
  baseline    text,
  target      text NOT NULL,
  position    smallint NOT NULL DEFAULT 0,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX project_metrics_project_idx ON studio.project_metrics (project_id, position);

--changeset studio:002-project-brief
-- Answers from Guided mode, shared by every chat in the project (app: ProjectBriefService, psc.project-brief.v1).
CREATE TABLE studio.project_brief_answers (
  project_id    uuid NOT NULL REFERENCES studio.projects(id) ON DELETE CASCADE,
  question_id   text NOT NULL CHECK (question_id IN ('problem', 'audience', 'outcome', 'metric', 'scope', 'timeline', 'constraints')),
  tenant_id     uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  answer        text NOT NULL DEFAULT '',                    -- '' = skipped
  answered_by   uuid REFERENCES studio.users(id) ON DELETE SET NULL,
  answered_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (project_id, question_id)
);
COMMENT ON COLUMN studio.project_brief_answers.answer IS 'Empty string means the question was skipped (so it is not asked again).';

--changeset studio:002-project-context
-- Default context for new chats in a project: Jira/ADO items, Confluence pages, modules, files (psc.project-context.v1).
CREATE TABLE studio.project_context_items (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id    uuid NOT NULL REFERENCES studio.projects(id) ON DELETE CASCADE,
  tenant_id     uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  kind          text NOT NULL CHECK (kind IN ('jira', 'confluence', 'ado', 'module', 'pdlc', 'file')),
  external_ref  text,                                        -- "ACP-141", "#4262", page id, file key
  title         text NOT NULL,
  detail        text NOT NULL DEFAULT '',
  item_type     text,                                        -- Epic / Story / Page / Repo …
  file_id       uuid,                                        -- set when kind = 'file' (studio.files, V005)
  added_by      uuid REFERENCES studio.users(id) ON DELETE SET NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX project_context_items_project_idx ON studio.project_context_items (project_id);
CREATE UNIQUE INDEX project_context_items_ref_uq ON studio.project_context_items (project_id, kind, external_ref) WHERE external_ref IS NOT NULL;
