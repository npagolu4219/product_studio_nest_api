--liquibase formatted sql
-- PM Buddy (personal tasks, commitments, ideas, chat) and the Agent Catalog (app: BuddyItem, BuddyIdea,
-- BuddyMessage, AgentIndexEntry). PM Buddy meetings use studio.meetings with owner_id set.

--changeset studio:006-buddy-items
CREATE TABLE studio.buddy_items (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id      uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  user_id        uuid NOT NULL REFERENCES studio.users(id) ON DELETE CASCADE,
  kind           text NOT NULL CHECK (kind IN ('task', 'commitment', 'follow-up', 'reminder')),
  title          text NOT NULL,
  notes          text,
  priority       text NOT NULL DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
  status         text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed')),
  due_date       date,
  project_id     uuid REFERENCES studio.projects(id) ON DELETE SET NULL,
  stakeholder    text,
  direction      text CHECK (direction IN ('i-owe', 'owed-to-me')),
  source_kind    text NOT NULL DEFAULT 'manual' CHECK (source_kind IN ('capture', 'meeting', 'manual', 'insight', 'idea')),
  source_ref     uuid,                                       -- meeting / idea it came from
  snoozed_until  timestamptz,
  created_at     timestamptz NOT NULL DEFAULT now(),
  completed_at   timestamptz,
  CHECK ((status = 'completed') = (completed_at IS NOT NULL)),
  CHECK (direction IS NULL OR kind = 'commitment')
);
CREATE INDEX buddy_items_open_idx ON studio.buddy_items (user_id, due_date) WHERE status = 'pending';

ALTER TABLE studio.meeting_action_items ADD CONSTRAINT meeting_action_items_task_fk FOREIGN KEY (task_id) REFERENCES studio.buddy_items(id) ON DELETE SET NULL;

--changeset studio:006-buddy-ideas
CREATE TABLE studio.buddy_ideas (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  user_id      uuid NOT NULL REFERENCES studio.users(id) ON DELETE CASCADE,
  kind         text NOT NULL DEFAULT 'idea' CHECK (kind IN ('idea', 'note', 'feedback')),
  title        text NOT NULL,
  body         text,
  project_id   uuid REFERENCES studio.projects(id) ON DELETE SET NULL,
  tags         text[] NOT NULL DEFAULT '{}',
  status       text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'promoted')),
  source_kind  text NOT NULL DEFAULT 'manual' CHECK (source_kind IN ('capture', 'meeting', 'manual', 'insight', 'idea')),
  source_ref   uuid,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX buddy_ideas_user_idx ON studio.buddy_ideas (user_id, created_at DESC);

--changeset studio:006-buddy-chat
-- PM Buddy conversation. payload keeps the structured parts (proposed items, memory answers with references).
CREATE TABLE studio.buddy_messages (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES studio.users(id) ON DELETE CASCADE,
  role        text NOT NULL CHECK (role IN ('user', 'buddy')),
  text        text NOT NULL DEFAULT '',
  payload     jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX buddy_messages_user_idx ON studio.buddy_messages (user_id, created_at);

-- Insights a person snoozed or resolved (BuddyState.snoozedInsights / resolvedInsights).
CREATE TABLE studio.buddy_insight_states (
  user_id        uuid NOT NULL REFERENCES studio.users(id) ON DELETE CASCADE,
  insight_key    text NOT NULL,
  tenant_id      uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  state          text NOT NULL CHECK (state IN ('snoozed', 'resolved')),
  snoozed_until  timestamptz,
  updated_at     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, insight_key),
  CHECK ((state = 'snoozed') = (snoozed_until IS NOT NULL))
);

--changeset studio:006-agent-catalog
-- The Agent Catalog (111 agents today, compiled into the frontend). Global: the same for every tenant.
CREATE TABLE studio.agent_catalog (
  id          text PRIMARY KEY,                              -- "L0-vision-market-analyzer"
  name        text NOT NULL,
  kind        char(1) NOT NULL CHECK (kind IN ('A', 'R', 'P', 'G', 'T', 'V', 'O', 'C')),
  phase_id    text NOT NULL,                                 -- "pe-phase-0"
  summary     text NOT NULL DEFAULT '',
  inputs      text NOT NULL DEFAULT '',
  outputs     text NOT NULL DEFAULT '',
  document_type text,                                        -- set when the agent drafts a Product Studio document
  details     jsonb NOT NULL DEFAULT '{}'::jsonb,            -- tools, knowledge, guardrails, sources
  enabled     boolean NOT NULL DEFAULT true,
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX agent_catalog_phase_idx ON studio.agent_catalog (phase_id);
CREATE TRIGGER agent_catalog_updated BEFORE UPDATE ON studio.agent_catalog FOR EACH ROW EXECUTE FUNCTION studio.set_updated_at();
