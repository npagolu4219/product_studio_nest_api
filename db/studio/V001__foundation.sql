--liquibase formatted sql
-- Studio schema: the data behind the Product Studio app (product_studio_core), which today lives in browser
-- storage. Kept apart from the `product` schema, which the Java service owns.
--
-- Conventions for every studio table:
--   * uuid primary keys (gen_random_uuid(), built into PostgreSQL 13+)
--   * tenant_id on everything that belongs to a customer, for row-level security (V007)
--   * timestamptz, created_at / updated_at maintained by studio.set_updated_at()
--   * fixed value lists as text + CHECK, so adding a value is a one-line migration

--changeset studio:001-schema
CREATE SCHEMA IF NOT EXISTS studio;
COMMENT ON SCHEMA studio IS 'Product Studio app data (projects, chats, documents, memory). The product schema belongs to the Java service.';

CREATE OR REPLACE FUNCTION studio.set_updated_at() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END $$;
--rollback DROP SCHEMA studio CASCADE;

--changeset studio:001-tenants
CREATE TABLE studio.tenants (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9][a-z0-9-]{1,62}$'),
  name        text NOT NULL,
  region      text NOT NULL DEFAULT 'eu' CHECK (region IN ('eu', 'us', 'in', 'apac')),
  plan        text NOT NULL DEFAULT 'standard' CHECK (plan IN ('trial', 'standard', 'enterprise')),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE TRIGGER tenants_updated BEFORE UPDATE ON studio.tenants FOR EACH ROW EXECUTE FUNCTION studio.set_updated_at();
COMMENT ON TABLE studio.tenants IS 'A customer organisation. Every studio row belongs to one.';

--changeset studio:001-users
-- People: signed-in users and the team directory (app: CURRENT_USER, TeamMember).
CREATE TABLE studio.users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  email         text NOT NULL CHECK (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  display_name  text NOT NULL,
  initials      text NOT NULL DEFAULT '' CHECK (length(initials) <= 3),
  job_title     text NOT NULL DEFAULT '',                    -- TeamMember.role / CURRENT_USER.role
  avatar_url    text,
  skills        text[] NOT NULL DEFAULT '{}',
  availability  smallint NOT NULL DEFAULT 100 CHECK (availability BETWEEN 0 AND 100),
  idp_subject   text,                                         -- id from the identity provider (OIDC "sub")
  status        text NOT NULL DEFAULT 'active' CHECK (status IN ('invited', 'active', 'deactivated')),
  last_seen_at  timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
-- One account per email per tenant, case-insensitive. The product schema stores the same email in created_by.
CREATE UNIQUE INDEX users_tenant_email_uq ON studio.users (tenant_id, lower(email));
CREATE UNIQUE INDEX users_idp_subject_uq ON studio.users (tenant_id, idp_subject) WHERE idp_subject IS NOT NULL;
CREATE TRIGGER users_updated BEFORE UPDATE ON studio.users FOR EACH ROW EXECUTE FUNCTION studio.set_updated_at();

--changeset studio:001-user-preferences
-- Per-person settings now kept in localStorage: psc.theme, psc.theme.colors, psc.nav.collapsed, tour progress.
CREATE TABLE studio.user_preferences (
  user_id        uuid PRIMARY KEY REFERENCES studio.users(id) ON DELETE CASCADE,
  tenant_id      uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  theme_mode     text NOT NULL DEFAULT 'system' CHECK (theme_mode IN ('light', 'dark', 'system')),
  theme_colors   jsonb,                                       -- { primary, secondary } or null for the default palette
  nav_collapsed  boolean NOT NULL DEFAULT false,
  tours_seen     text[] NOT NULL DEFAULT '{}',
  settings       jsonb NOT NULL DEFAULT '{}'::jsonb,          -- anything else small and per-person
  updated_at     timestamptz NOT NULL DEFAULT now()
);
CREATE TRIGGER user_preferences_updated BEFORE UPDATE ON studio.user_preferences FOR EACH ROW EXECUTE FUNCTION studio.set_updated_at();

--changeset studio:001-teams
-- Named groups ("Checkout squad") added to projects and chats (app: Team, psc.teams.v1).
CREATE TABLE studio.teams (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  name         text NOT NULL CHECK (length(trim(name)) > 0),
  description  text NOT NULL DEFAULT '',
  created_by   uuid REFERENCES studio.users(id) ON DELETE SET NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX teams_tenant_name_uq ON studio.teams (tenant_id, lower(name));
CREATE TRIGGER teams_updated BEFORE UPDATE ON studio.teams FOR EACH ROW EXECUTE FUNCTION studio.set_updated_at();

CREATE TABLE studio.team_members (
  team_id    uuid NOT NULL REFERENCES studio.teams(id) ON DELETE CASCADE,
  user_id    uuid NOT NULL REFERENCES studio.users(id) ON DELETE CASCADE,
  tenant_id  uuid NOT NULL REFERENCES studio.tenants(id) ON DELETE CASCADE,
  added_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (team_id, user_id)
);
CREATE INDEX team_members_user_idx ON studio.team_members (user_id);
