--liquibase formatted sql
-- The Angular app's sample data (Product Memory, context, document library, saved chats) refers to projects,
-- teams and people by their mock ids ("p1", "team-checkout", "t3"). While those features still run on mock data,
-- records that came from the mock keep that id here so the app can keep them linked. New records leave it null.
-- Drop these columns once every feature reads from the API.

--changeset studio:008-legacy-ids
ALTER TABLE studio.projects ADD COLUMN legacy_id text;
ALTER TABLE studio.teams ADD COLUMN legacy_id text;
ALTER TABLE studio.users ADD COLUMN legacy_id text;
CREATE UNIQUE INDEX projects_legacy_uq ON studio.projects (tenant_id, legacy_id) WHERE legacy_id IS NOT NULL;
CREATE UNIQUE INDEX teams_legacy_uq ON studio.teams (tenant_id, legacy_id) WHERE legacy_id IS NOT NULL;
CREATE UNIQUE INDEX users_legacy_uq ON studio.users (tenant_id, legacy_id) WHERE legacy_id IS NOT NULL;
--rollback ALTER TABLE studio.projects DROP COLUMN legacy_id; ALTER TABLE studio.teams DROP COLUMN legacy_id; ALTER TABLE studio.users DROP COLUMN legacy_id;
