--liquibase formatted sql
-- Chats, their messages and who's in them, and the documents they produce (app: Conversation, AiMessage, Artifact).

--changeset studio:003-conversations
CREATE TABLE studio.conversations (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id      uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  project_id     uuid REFERENCES studio.projects(id) ON DELETE SET NULL,   -- null = general chat, not filed in a project
  title          text NOT NULL DEFAULT 'New conversation' CHECK (length(title) <= 200),
  artifact_type  text NOT NULL DEFAULT 'Ask',                              -- prompt-bar option it started with ('Ask' = Chat)
  mode           text NOT NULL DEFAULT 'chat' CHECK (mode IN ('chat', 'guided')),
  workflow_id    text,                                                     -- golden workflow it follows
  agent_id       text,                                                     -- Agent Catalog agent (studio.agent_catalog.id)
  created_by     uuid REFERENCES studio.users(id) ON DELETE SET NULL,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  deleted_at     timestamptz
);
CREATE INDEX conversations_project_idx ON studio.conversations (project_id, updated_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX conversations_creator_idx ON studio.conversations (created_by, updated_at DESC) WHERE deleted_at IS NULL;
CREATE TRIGGER conversations_updated BEFORE UPDATE ON studio.conversations FOR EACH ROW EXECUTE FUNCTION studio.set_updated_at();

--changeset studio:003-conversation-membership
-- Project teams are in every project chat by default. Per chat, people and teams can be added ('added')
-- or taken out ('excluded'): Conversation.collaborators / teamIds / excludedTeamIds / excludedMembers.
CREATE TABLE studio.conversation_members (
  conversation_id  uuid NOT NULL REFERENCES studio.conversations(id) ON DELETE CASCADE,
  user_id          uuid NOT NULL REFERENCES studio.users(id) ON DELETE CASCADE,
  tenant_id        uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  state            text NOT NULL CHECK (state IN ('added', 'excluded')),
  changed_by       uuid REFERENCES studio.users(id) ON DELETE SET NULL,
  changed_at       timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (conversation_id, user_id)
);
CREATE INDEX conversation_members_user_idx ON studio.conversation_members (user_id) WHERE state = 'added';

CREATE TABLE studio.conversation_teams (
  conversation_id  uuid NOT NULL REFERENCES studio.conversations(id) ON DELETE CASCADE,
  team_id          uuid NOT NULL REFERENCES studio.teams(id) ON DELETE CASCADE,
  tenant_id        uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  state            text NOT NULL CHECK (state IN ('added', 'excluded')),
  changed_by       uuid REFERENCES studio.users(id) ON DELETE SET NULL,
  changed_at       timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (conversation_id, team_id)
);
CREATE INDEX conversation_teams_team_idx ON studio.conversation_teams (team_id);

--changeset studio:003-messages
-- Timeline of a chat. metadata holds structured parts the UI renders: clarify (questions before a draft),
-- interview (a guided-mode question), nextSteps, membership and mode events.
CREATE TABLE studio.messages (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id  uuid NOT NULL REFERENCES studio.conversations(id) ON DELETE CASCADE,
  tenant_id        uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  role             text NOT NULL CHECK (role IN ('user', 'assistant', 'agent', 'event')),
  author_id        uuid REFERENCES studio.users(id) ON DELETE SET NULL,  -- set for role = 'user'
  agent_name       text,                                                -- set for role = 'agent' / 'assistant'
  content          text NOT NULL DEFAULT '',
  metadata         jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX messages_conversation_idx ON studio.messages (conversation_id, created_at);
-- Find the guided-mode question still waiting for an answer.
CREATE INDEX messages_open_question_idx ON studio.messages (conversation_id) WHERE metadata->'interview'->>'status' = 'open';

--changeset studio:003-documents
-- Drafted documents (app: Artifact). One row per document; every saved version in document_versions.
CREATE TABLE studio.documents (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  project_id        uuid REFERENCES studio.projects(id) ON DELETE SET NULL,
  conversation_id   uuid REFERENCES studio.conversations(id) ON DELETE SET NULL,
  message_id        uuid REFERENCES studio.messages(id) ON DELETE SET NULL,     -- the reply that first drafted it
  type              text NOT NULL CHECK (type IN ('prd', 'epic', 'feature', 'story', 'acceptance-criteria', 'roadmap',
                                                  'market-research', 'competitive-analysis', 'goal', 'scope', 'brainstorm', 'ideation')),
  title             text NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 200),
  status            text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'review', 'approved', 'published')),
  current_version   integer NOT NULL DEFAULT 1 CHECK (current_version >= 1),
  published_version integer CHECK (published_version >= 1),
  tags              text[] NOT NULL DEFAULT '{}',
  jira_issue_key    text,
  legacy_prd_id     bigint,                                                      -- product.prd_doc_generation.id when imported
  created_by        uuid REFERENCES studio.users(id) ON DELETE SET NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  deleted_at        timestamptz,
  CHECK (published_version IS NULL OR published_version <= current_version)
);
CREATE INDEX documents_project_idx ON studio.documents (project_id, updated_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX documents_conversation_idx ON studio.documents (conversation_id) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX documents_legacy_prd_uq ON studio.documents (tenant_id, legacy_prd_id) WHERE legacy_prd_id IS NOT NULL;
CREATE TRIGGER documents_updated BEFORE UPDATE ON studio.documents FOR EACH ROW EXECUTE FUNCTION studio.set_updated_at();

CREATE TABLE studio.document_versions (
  document_id  uuid NOT NULL REFERENCES studio.documents(id) ON DELETE CASCADE,
  version      integer NOT NULL CHECK (version >= 1),
  tenant_id    uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  content      text NOT NULL,
  label        text NOT NULL DEFAULT '',                    -- "Version 2 (AI: “tighten scope”)"
  source       text NOT NULL DEFAULT 'generated' CHECK (source IN ('generated', 'edited', 'ai-refined', 'restored', 'imported')),
  prompt       text,                                        -- the request that produced it, for AI versions
  created_by   uuid REFERENCES studio.users(id) ON DELETE SET NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (document_id, version)
);

-- Where a document version was pushed (Jira, Azure DevOps, Confluence).
CREATE TABLE studio.document_publications (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id   uuid NOT NULL REFERENCES studio.documents(id) ON DELETE CASCADE,
  tenant_id     uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  version       integer NOT NULL,
  target        text NOT NULL CHECK (target IN ('jira', 'ado', 'confluence', 'team')),
  external_ref  text,
  external_url  text,
  published_by  uuid REFERENCES studio.users(id) ON DELETE SET NULL,
  published_at  timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (document_id, version) REFERENCES studio.document_versions (document_id, version)
);
CREATE INDEX document_publications_document_idx ON studio.document_publications (document_id, published_at DESC);
