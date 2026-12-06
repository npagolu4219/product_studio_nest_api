# Studio schema

Tables for everything the Product Studio app (`product_studio_core`) keeps in browser storage today:
projects, chats, documents, Product Memory, teams, integrations, jobs, notifications and PM Buddy.

They live in their own PostgreSQL schema, `studio`, next to the Java service's `product` schema, which this
project only reads. Migrations are in [`db/studio`](../db/studio).

## Where each part of the app is stored

| In the app | Today (browser) | Tables |
|---|---|---|
| Customer organisation | – | `tenants` |
| Signed-in user, team directory (`TeamMember`) | `CURRENT_USER`, mock data | `users` |
| Theme, colours, nav, tours | `psc.theme*`, `psc.nav.collapsed`, `psc.tour.*` | `user_preferences` |
| Teams | `psc.teams.v1` | `teams`, `team_members` |
| Projects (`Project`) | mock data, `psc.projects.created`, `psc.project.colors` | `projects`, `project_members`, `project_teams` |
| Lifecycle (`ProjectLifecycle`) | `psc.project-lifecycle.v1` | `project_lifecycles`, `project_phase_targets`, `project_metrics` |
| Guided-mode project brief | `psc.project-brief.v1` | `project_brief_answers` |
| Default chat context per project | `psc.project-context.v1` | `project_context_items` |
| Chats (`Conversation`) | `psc.conversations.v1` | `conversations`, `conversation_members`, `conversation_teams`, `conversation_context` |
| Messages (`AiMessage`, incl. clarify / interview / next steps) | inside the chat | `messages` (`metadata` jsonb) |
| Documents (`Artifact`) and versions | inside messages | `documents`, `document_versions`, `document_publications` |
| Product Memory | `psc.product-memory.v1` | `memory_entries`, `meetings`, `meeting_action_items`, `knowledge_sources` |
| Decisions (AI Decision Context) | mock data | `decisions`, `decision_approvals`, `decision_documents` |
| Integrations, field mappings, Tool Sync | mock data, `psc.tool-sync.auto-update.v1` | `integration_connections`, `project_integrations`, `integration_field_mappings`, `sync_runs` |
| Uploaded files | not stored | `files` (bytes go to object storage) |
| Background jobs | mock data | `background_jobs`, `job_logs` |
| Notifications | mock data | `notifications` |
| PM Buddy | `psc.pm-buddy.*` | `buddy_items`, `buddy_ideas`, `buddy_messages`, `buddy_insight_states`, `meetings` (with `owner_id`) |
| Agent Catalog | compiled into the bundle | `agent_catalog` (global, not per tenant) |
| Who did what | – | `audit_events` (append-only) |

## How the main tables relate

```mermaid
erDiagram
  tenants ||--o{ users : has
  tenants ||--o{ projects : has
  tenants ||--o{ teams : has
  teams ||--o{ team_members : ""
  users ||--o{ team_members : ""
  projects ||--o{ project_members : ""
  projects ||--o{ project_teams : ""
  projects ||--o| project_lifecycles : ""
  projects ||--o{ project_brief_answers : ""
  projects ||--o{ conversations : ""
  conversations ||--o{ messages : ""
  conversations ||--o{ conversation_members : "added / excluded"
  conversations ||--o{ conversation_teams : "added / excluded"
  conversations ||--o{ conversation_context : ""
  conversation_context }o--o| memory_entries : ""
  conversations ||--o{ documents : drafts
  documents ||--o{ document_versions : ""
  document_versions ||--o{ document_publications : ""
  projects ||--o{ memory_entries : ""
  projects ||--o{ decisions : ""
  decisions }o--o{ documents : "decision_documents"
  integration_connections ||--o{ project_integrations : ""
  projects ||--o{ project_integrations : ""
```

## Conventions

- **Ids** are uuids (`gen_random_uuid()`), except `agent_catalog` (the agent's name) and the append-only logs.
- **`tenant_id` on every tenant-owned table**, even link tables, so isolation is the same everywhere.
- **Times** are `timestamptz`. `updated_at` is maintained by a trigger.
- **Fixed lists** (statuses, roles, types) are `text` with a `CHECK`, matching the TypeScript unions in the app.
  Adding a value is a one-line migration.
- **Deleting** a tenant removes all its data. Deleting a project keeps its chats and documents (their
  `project_id` becomes null) so nothing written is lost by accident.
- **Chat membership** follows the app: project teams are in every project chat by default; `conversation_members`
  and `conversation_teams` record per-chat changes as `added` or `excluded`.
- **Secrets** are never stored: `integration_connections.token_ref` points at Key Vault / the secrets manager.
- **Old PRDs**: `documents.legacy_prd_id` links a document imported from `product.prd_doc_generation`.

## Tenant isolation (row-level security)

Every tenant table has a `tenant_isolation` policy. The API sets the caller's tenant at the start of each
transaction, and the database then returns only that tenant's rows:

```sql
BEGIN;
SET LOCAL app.tenant_id = '…tenant uuid…';
SELECT * FROM studio.projects;   -- only this tenant's projects
COMMIT;
```

The table owner bypasses the policies (PostgreSQL's default), which keeps migrations and local development
simple. **In deployed environments the API must connect as a separate role that doesn't own the tables**, so
the policies apply. `test/studio-schema.e2e-spec.ts` proves this with such a role.

## Working with it

```bash
npm run db:migrate-studio   # apply new db/studio/V*.sql files to the dev and test databases
npm run db:seed-studio      # load the demo tenant (the app's sample people, teams and projects)
npm run db:reset            # rebuild both schemas from scratch, with sample data
npm run test:e2e            # includes the studio schema checks
```

Override any setting on the command line, e.g. `DB_NAME=scratch npm run db:reset`.

### Changing the schema

1. Add a new file, `db/studio/V008__what_it_does.sql`. Never edit an applied file: the runner warns when an
   applied file's checksum changes, and won't re-run it.
2. Keep the Liquibase header and `--changeset` comments, so the files can move into
   `aava-core-data-db-scripts` unchanged when the platform team takes this schema over.
3. Give new tenant tables a `tenant_id` and add them to row-level security (V007 shows how).
4. Run `npm run db:migrate-studio` and `npm run test:e2e`.

## Not done yet

- No API endpoints use these tables yet; the next step is moving each Angular service from localStorage to the API.
- Drizzle definitions for `studio` aren't generated yet (`drizzle.config.ts` only pulls `product`).
- The Agent Catalog's 111 agents need an import script from the frontend data.
- The deployed database needs the `studio_app` role and grants described above.
