--liquibase formatted sql
-- Tenant isolation in the database itself. The API sets the caller's tenant at the start of each transaction:
--   SET LOCAL app.tenant_id = '<uuid>';
-- and every query then sees only that tenant's rows. With no tenant set, nothing is visible.
--
-- The table owner (the role that runs migrations, and local development) bypasses these policies, as PostgreSQL
-- does by default. In deployed environments the API must connect as a separate, non-owner role
-- (for example studio_app, granted SELECT/INSERT/UPDATE/DELETE on the studio tables) so the policies apply.

--changeset studio:007-rls splitStatements:false
CREATE OR REPLACE FUNCTION studio.current_tenant_id() RETURNS uuid
LANGUAGE sql STABLE AS $$
  SELECT nullif(current_setting('app.tenant_id', true), '')::uuid
$$;

DO $$
DECLARE t record;
BEGIN
  FOR t IN
    SELECT c.table_name
      FROM information_schema.columns c
      JOIN information_schema.tables tb ON tb.table_schema = c.table_schema AND tb.table_name = c.table_name AND tb.table_type = 'BASE TABLE'
     WHERE c.table_schema = 'studio' AND c.column_name = 'tenant_id'
  LOOP
    EXECUTE format('ALTER TABLE studio.%I ENABLE ROW LEVEL SECURITY', t.table_name);
    EXECUTE format('CREATE POLICY tenant_isolation ON studio.%I USING (tenant_id = studio.current_tenant_id()) WITH CHECK (tenant_id = studio.current_tenant_id())', t.table_name);
  END LOOP;
END $$;

ALTER TABLE studio.tenants ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON studio.tenants USING (id = studio.current_tenant_id()) WITH CHECK (id = studio.current_tenant_id());
--rollback DO $$ DECLARE t record; BEGIN FOR t IN SELECT tablename FROM pg_policies WHERE schemaname = 'studio' AND policyname = 'tenant_isolation' LOOP EXECUTE format('DROP POLICY tenant_isolation ON studio.%I', t.tablename); EXECUTE format('ALTER TABLE studio.%I DISABLE ROW LEVEL SECURITY', t.tablename); END LOOP; END $$;
