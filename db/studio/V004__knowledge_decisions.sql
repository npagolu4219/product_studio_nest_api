--liquibase formatted sql
-- Product Memory (decisions, insights, context, meetings, ingested sources), decision records, and the
-- context each chat is grounded in (app: MemoryEntry, MeetingSummary, ContextSource, Decision, ContextAttachment).

--changeset studio:004-knowledge-sources
-- Connected document sources that feed Product Memory (Confluence spaces, SharePoint sites, GitHub repos).
CREATE TABLE studio.knowledge_sources (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  project_id       uuid REFERENCES studio.projects(id) ON DELETE CASCADE,
  type             text NOT NULL CHECK (type IN ('confluence', 'sharepoint', 'github')),
  name             text NOT NULL,
  url              text NOT NULL,
  status           text NOT NULL DEFAULT 'connected' CHECK (status IN ('connected', 'syncing', 'error', 'disconnected')),
  last_sync_at     timestamptz,
  docs_ingested    integer NOT NULL DEFAULT 0 CHECK (docs_ingested >= 0),
  entries_created  integer NOT NULL DEFAULT 0 CHECK (entries_created >= 0),
  created_by       uuid REFERENCES studio.users(id) ON DELETE SET NULL,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX knowledge_sources_project_idx ON studio.knowledge_sources (project_id);
CREATE TRIGGER knowledge_sources_updated BEFORE UPDATE ON studio.knowledge_sources FOR EACH ROW EXECUTE FUNCTION studio.set_updated_at();

--changeset studio:004-memory-entries
CREATE TABLE studio.memory_entries (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  project_id  uuid REFERENCES studio.projects(id) ON DELETE CASCADE,         -- null = general, no project
  type        text NOT NULL CHECK (type IN ('decision', 'meeting', 'context', 'insight')),
  title       text NOT NULL CHECK (length(trim(title)) > 0),
  summary     text NOT NULL DEFAULT '',
  tags        text[] NOT NULL DEFAULT '{}',
  pinned      boolean NOT NULL DEFAULT false,
  source_id   uuid REFERENCES studio.knowledge_sources(id) ON DELETE SET NULL, -- set when ingested from a source
  author_id   uuid REFERENCES studio.users(id) ON DELETE SET NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX memory_entries_project_idx ON studio.memory_entries (project_id, pinned DESC, created_at DESC);
CREATE INDEX memory_entries_tags_idx ON studio.memory_entries USING gin (tags);
-- Simple text search over titles and summaries until vector search is added.
CREATE INDEX memory_entries_search_idx ON studio.memory_entries USING gin (to_tsvector('english', title || ' ' || summary));
CREATE TRIGGER memory_entries_updated BEFORE UPDATE ON studio.memory_entries FOR EACH ROW EXECUTE FUNCTION studio.set_updated_at();

--changeset studio:004-meetings
-- Meeting summaries: Product Memory meetings and PM Buddy meeting notes share this table.
CREATE TABLE studio.meetings (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  project_id        uuid REFERENCES studio.projects(id) ON DELETE SET NULL,
  owner_id          uuid REFERENCES studio.users(id) ON DELETE SET NULL,    -- whose notes (PM Buddy); null = shared
  title             text NOT NULL,
  starts_at         timestamptz NOT NULL,
  duration_minutes  smallint CHECK (duration_minutes BETWEEN 0 AND 1440),
  participants      text[] NOT NULL DEFAULT '{}',
  summary           text NOT NULL DEFAULT '',
  key_decisions     text[] NOT NULL DEFAULT '{}',
  open_questions    text[] NOT NULL DEFAULT '{}',
  notes             text,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX meetings_project_idx ON studio.meetings (project_id, starts_at DESC);
CREATE INDEX meetings_owner_idx ON studio.meetings (owner_id, starts_at DESC) WHERE owner_id IS NOT NULL;
CREATE TRIGGER meetings_updated BEFORE UPDATE ON studio.meetings FOR EACH ROW EXECUTE FUNCTION studio.set_updated_at();

CREATE TABLE studio.meeting_action_items (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id  uuid NOT NULL REFERENCES studio.meetings(id) ON DELETE CASCADE,
  tenant_id   uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  task        text NOT NULL,
  owner_name  text NOT NULL DEFAULT '',
  owner_id    uuid REFERENCES studio.users(id) ON DELETE SET NULL,
  due_date    date,
  done        boolean NOT NULL DEFAULT false,
  task_id     uuid,                                         -- the PM Buddy task it became (studio.buddy_items, V006)
  position    smallint NOT NULL DEFAULT 0,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX meeting_action_items_meeting_idx ON studio.meeting_action_items (meeting_id, position);

--changeset studio:004-conversation-context
-- What a chat is grounded in: Product Memory items (Conversation.contextIds) and attachments
-- (Jira / Confluence / ADO / module / lifecycle / file). Exactly one target per row.
CREATE TABLE studio.conversation_context (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id      uuid NOT NULL REFERENCES studio.conversations(id) ON DELETE CASCADE,
  tenant_id            uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  kind                 text NOT NULL CHECK (kind IN ('memory', 'meeting', 'source', 'jira', 'confluence', 'ado', 'module', 'pdlc', 'file')),
  memory_entry_id      uuid REFERENCES studio.memory_entries(id) ON DELETE CASCADE,
  meeting_id           uuid REFERENCES studio.meetings(id) ON DELETE CASCADE,
  knowledge_source_id  uuid REFERENCES studio.knowledge_sources(id) ON DELETE CASCADE,
  external_ref         text,
  title                text NOT NULL DEFAULT '',
  detail               text NOT NULL DEFAULT '',
  item_type            text,
  file_id              uuid,                                -- studio.files (V005)
  added_by             uuid REFERENCES studio.users(id) ON DELETE SET NULL,
  added_at             timestamptz NOT NULL DEFAULT now(),
  CHECK (
    (kind = 'memory' AND memory_entry_id IS NOT NULL) OR
    (kind = 'meeting' AND meeting_id IS NOT NULL) OR
    (kind = 'source' AND knowledge_source_id IS NOT NULL) OR
    (kind = 'file' AND file_id IS NOT NULL) OR
    (kind IN ('jira', 'confluence', 'ado', 'module', 'pdlc'))
  )
);
CREATE INDEX conversation_context_conversation_idx ON studio.conversation_context (conversation_id);

--changeset studio:004-decisions
-- Decision records (AI Decision Context page).
CREATE TABLE studio.decisions (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  project_id    uuid NOT NULL REFERENCES studio.projects(id) ON DELETE CASCADE,
  title         text NOT NULL,
  description   text NOT NULL DEFAULT '',
  rationale     text NOT NULL DEFAULT '',
  alternatives  text[] NOT NULL DEFAULT '{}',
  owner_id      uuid REFERENCES studio.users(id) ON DELETE SET NULL,
  owner_name    text NOT NULL DEFAULT '',
  stakeholders  text[] NOT NULL DEFAULT '{}',
  status        text NOT NULL DEFAULT 'proposed' CHECK (status IN ('proposed', 'under-review', 'approved', 'rejected', 'superseded')),
  impact        text NOT NULL DEFAULT 'medium' CHECK (impact IN ('low', 'medium', 'high', 'critical')),
  evidence      text[] NOT NULL DEFAULT '{}',
  tags          text[] NOT NULL DEFAULT '{}',
  superseded_by uuid REFERENCES studio.decisions(id) ON DELETE SET NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  resolved_at   timestamptz,
  -- resolved_at is set exactly when the decision is no longer open.
  CHECK ((status IN ('approved', 'rejected', 'superseded')) = (resolved_at IS NOT NULL))
);
CREATE INDEX decisions_project_idx ON studio.decisions (project_id, created_at DESC);
CREATE TRIGGER decisions_updated BEFORE UPDATE ON studio.decisions FOR EACH ROW EXECUTE FUNCTION studio.set_updated_at();

CREATE TABLE studio.decision_approvals (
  decision_id    uuid NOT NULL REFERENCES studio.decisions(id) ON DELETE CASCADE,
  approver_name  text NOT NULL,
  tenant_id      uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  approver_id    uuid REFERENCES studio.users(id) ON DELETE SET NULL,
  status         text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  decided_at     timestamptz,
  PRIMARY KEY (decision_id, approver_name),
  CHECK ((status = 'pending') = (decided_at IS NULL))
);

-- Documents a decision is linked to (Decision.linkedArtifacts).
CREATE TABLE studio.decision_documents (
  decision_id  uuid NOT NULL REFERENCES studio.decisions(id) ON DELETE CASCADE,
  document_id  uuid NOT NULL REFERENCES studio.documents(id) ON DELETE CASCADE,
  tenant_id    uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  PRIMARY KEY (decision_id, document_id)
);
CREATE INDEX decision_documents_document_idx ON studio.decision_documents (document_id);
