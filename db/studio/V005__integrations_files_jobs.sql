--liquibase formatted sql
-- Tool connections and sync, uploaded files, background jobs, notifications and the audit log
-- (app: Integration, FieldMapping, Tool Sync page, BackgroundJob, Notification).

--changeset studio:005-integrations
-- One row per connected tool instance. Tokens never live here: token_ref points at the secret store.
CREATE TABLE studio.integration_connections (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  provider      text NOT NULL CHECK (provider IN ('jira', 'ado', 'github', 'confluence', 'figma', 'slack', 'teams')),
  name          text NOT NULL,
  instance_url  text,
  status        text NOT NULL DEFAULT 'pending' CHECK (status IN ('connected', 'disconnected', 'error', 'pending')),
  status_detail text,                                        -- "Token expired", shown on the Tool Sync page
  token_ref     text,                                        -- Key Vault / secrets-manager reference, never the token
  auto_update   boolean NOT NULL DEFAULT true,               -- Tool Sync on/off switch (psc.tool-sync.auto-update.v1)
  last_sync_at  timestamptz,
  created_by    uuid REFERENCES studio.users(id) ON DELETE SET NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX integration_connections_uq ON studio.integration_connections (tenant_id, provider, coalesce(instance_url, ''));
CREATE TRIGGER integration_connections_updated BEFORE UPDATE ON studio.integration_connections FOR EACH ROW EXECUTE FUNCTION studio.set_updated_at();

-- Which tools a project uses (Project.integrations).
CREATE TABLE studio.project_integrations (
  project_id     uuid NOT NULL REFERENCES studio.projects(id) ON DELETE CASCADE,
  connection_id  uuid NOT NULL REFERENCES studio.integration_connections(id) ON DELETE CASCADE,
  tenant_id      uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  external_key   text,                                       -- Jira project key / ADO project name for this project
  added_at       timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (project_id, connection_id)
);
CREATE INDEX project_integrations_connection_idx ON studio.project_integrations (connection_id);

CREATE TABLE studio.integration_field_mappings (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  connection_id  uuid NOT NULL REFERENCES studio.integration_connections(id) ON DELETE CASCADE,
  tenant_id      uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  source_field   text NOT NULL,                              -- Product Studio field
  target_field   text NOT NULL,                              -- tool field
  transform      text,
  status         text NOT NULL DEFAULT 'mapped' CHECK (status IN ('mapped', 'conflict', 'unmapped')),
  UNIQUE (connection_id, source_field)
);

CREATE TABLE studio.sync_runs (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  connection_id  uuid NOT NULL REFERENCES studio.integration_connections(id) ON DELETE CASCADE,
  tenant_id      uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  project_id     uuid REFERENCES studio.projects(id) ON DELETE SET NULL,
  trigger        text NOT NULL DEFAULT 'auto' CHECK (trigger IN ('auto', 'manual', 'webhook')),
  action         text NOT NULL,                              -- "Synced 8 work items"
  status         text NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'success', 'failed')),
  items          integer NOT NULL DEFAULT 0 CHECK (items >= 0),
  error          text,
  started_at     timestamptz NOT NULL DEFAULT now(),
  finished_at    timestamptz,
  CHECK ((status = 'running') = (finished_at IS NULL))
);
CREATE INDEX sync_runs_connection_idx ON studio.sync_runs (connection_id, started_at DESC);

--changeset studio:005-files
-- Files attached to chats or projects. The bytes live in object storage; this is the record.
CREATE TABLE studio.files (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  project_id    uuid REFERENCES studio.projects(id) ON DELETE SET NULL,
  name          text NOT NULL,
  content_type  text NOT NULL,
  size_bytes    bigint NOT NULL CHECK (size_bytes >= 0 AND size_bytes <= 104857600),   -- 100 MB
  storage_key   text NOT NULL UNIQUE,
  sha256        text CHECK (sha256 ~ '^[0-9a-f]{64}$'),
  uploaded_by   uuid REFERENCES studio.users(id) ON DELETE SET NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX files_project_idx ON studio.files (project_id);

ALTER TABLE studio.project_context_items ADD CONSTRAINT project_context_items_file_fk FOREIGN KEY (file_id) REFERENCES studio.files(id) ON DELETE CASCADE;
ALTER TABLE studio.conversation_context ADD CONSTRAINT conversation_context_file_fk FOREIGN KEY (file_id) REFERENCES studio.files(id) ON DELETE CASCADE;

--changeset studio:005-jobs
CREATE TABLE studio.background_jobs (
  id                       uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id                uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  project_id               uuid REFERENCES studio.projects(id) ON DELETE SET NULL,
  name                     text NOT NULL,
  type                     text NOT NULL,
  agent_name               text,
  status                   text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'running', 'paused', 'completed', 'failed')),
  progress                 smallint NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  can_pause                boolean NOT NULL DEFAULT false,
  can_retry                boolean NOT NULL DEFAULT true,
  queue_job_id             text,                             -- id in the job queue (BullMQ)
  error                    text,
  created_by               uuid REFERENCES studio.users(id) ON DELETE SET NULL,
  created_at               timestamptz NOT NULL DEFAULT now(),
  started_at               timestamptz,
  estimated_completion_at  timestamptz,
  finished_at              timestamptz
);
CREATE INDEX background_jobs_active_idx ON studio.background_jobs (tenant_id, created_at DESC) WHERE status IN ('queued', 'running', 'paused');
CREATE INDEX background_jobs_project_idx ON studio.background_jobs (project_id, created_at DESC);

CREATE TABLE studio.job_logs (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  job_id     uuid NOT NULL REFERENCES studio.background_jobs(id) ON DELETE CASCADE,
  tenant_id  uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  level      text NOT NULL DEFAULT 'info' CHECK (level IN ('debug', 'info', 'warn', 'error')),
  message    text NOT NULL,
  at         timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX job_logs_job_idx ON studio.job_logs (job_id, id);

--changeset studio:005-notifications
CREATE TABLE studio.notifications (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  user_id       uuid NOT NULL REFERENCES studio.users(id) ON DELETE CASCADE,
  project_id    uuid REFERENCES studio.projects(id) ON DELETE CASCADE,
  type          text NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning', 'error', 'ai')),
  title         text NOT NULL,
  message       text NOT NULL DEFAULT '',
  action_label  text,
  action_route  text,
  payload       jsonb,                                       -- e.g. a conversation snapshot (Notification.conversationState)
  read_at       timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX notifications_unread_idx ON studio.notifications (user_id, created_at DESC) WHERE read_at IS NULL;
CREATE INDEX notifications_user_idx ON studio.notifications (user_id, created_at DESC);

--changeset studio:005-audit
-- Append-only record of who did what. Never updated or deleted by the app.
CREATE TABLE studio.audit_events (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tenant_id    uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  actor_id     uuid REFERENCES studio.users(id) ON DELETE SET NULL,
  action       text NOT NULL,                                -- "document.published", "project.member.removed"
  entity_type  text NOT NULL,
  entity_id    uuid,
  project_id   uuid,
  diff         jsonb,
  ip           inet,
  at           timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_events_tenant_idx ON studio.audit_events (tenant_id, at DESC);
CREATE INDEX audit_events_entity_idx ON studio.audit_events (entity_type, entity_id);
