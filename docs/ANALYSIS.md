# Analysis: porting aava-prodstudio-java-api-service to NestJS

What was found while building this project, so the next person doesn't have to rediscover it.
Sources: `aava-prodstudio-java-api-service` (development branch), `aava-core-data-db-scripts/dbmigration`,
`aava-ui-product-studio`, and a local database built from the Liquibase scripts.

## 1. The Java service at a glance

- Spring Boot 3.5, Java 21, about 48,700 lines in 371 files; 49 test files (about 18,000 lines).
- About 115 REST endpoints under `/api/product/*` in 20 controllers: PRD, epics/features/stories
  (`docRequirement`, `artifacts`), market research, competitive analysis, goal plan, scope definition,
  ideation, field mapping, team mapping, ALM publish/import, health.
- **It does no AI itself.** Generation calls the AAVA agent and workflow platform (Python services), gets an
  `executionId`, and the UI polls `fetch-generate/{executionId}`. Results are parsed and stored.
- Depends on in-house libraries whose source isn't in this workspace: `aava-core-java-starter`,
  `aava-core-datasource-java-library`, `aava-core-java-passwordless-library`, `aava-core-secrets-spring-boot-starter`
  (+ Azure/AWS/GCP adapters).

## 2. The database (verified, not assumed)

The `product` schema is built by Liquibase from four DDL scripts (listed in `scripts/db/product-ddl.manifest`),
which are `pg_dump` output saved as UTF-16. Loaded into a fresh PostgreSQL, they produce:

| | Count |
|---|---|
| Tables | 46 |
| Columns | 509 |
| Foreign keys | 30 |
| Indexes | 101 |
| Columns stored as `jsonb` | 7 (most JSON lives in `text` columns, e.g. `full_json`) |

**Entity vs DDL drift: none.** Every column in all 46 Hibernate entities exists in the DDL and vice versa.

### Hidden behaviours a port must reproduce

1. **Ids come from named sequences, not column defaults.** 46 of 47 entities use `@SequenceGenerator` with
   `allocationSize = 1`; `alm_publication_history` uses IDENTITY. 15 tables have no id default at all.
   - **Mismatch:** `artifact_audit`'s column default uses `artifact_audit_id_seq`, but Hibernate uses
     `artifact_audit_seq`. If one service used the default while the other used Hibernate's sequence, they
     would issue duplicate ids. → `src/database/sequences.ts` maps every table to Hibernate's sequence and the
     schema contract test checks it.
2. **Soft delete is invisible in Java.** 33 entities carry `@Where(clause = "is_deleted = false")`, so every
   Hibernate query skips deleted rows without saying so. The three `team_*` tables have `is_deleted` but filter
   it explicitly per query. → `src/database/soft-delete.ts`.
3. **Ownership is `created_by` (an email).** There are no users, tenants or projects tables. `getAll` filters on
   `created_by`, not `user_email`, though both are usually the same address.
4. **Timestamps are `timestamp without time zone`** and are returned as Jackson `LocalDateTime`
   (`2026-12-04T09:58:12.12345`). No timezone conversion anywhere. → `src/database/timestamps.ts`.
5. **The PRD list hides empty documents** by parsing `full_json` (`isNotEmptyDocument`). PRD JSON arrives in
   two shapes, flat or wrapped in `sections`; both are handled. → `src/prd/prd-content.ts`.
6. **Schema split:** entities use schema `product`; the connection pool's default schema is `core`.

## 3. Behaviour differences in this port (deliberate)

| Area | Java service | NestJS port | Why |
|---|---|---|---|
| Authorisation | `anyRequest().permitAll()` | every route needs a caller unless `@Public()` | no anonymous data access |
| Reading someone else's PRD | allowed by id (`getById` has no owner check) | 404, same as missing | closes an insecure direct object reference |
| CORS | any origin, with credentials | allow-list (`CORS_ORIGINS`) | credentialed wildcard CORS is unsafe |
| Outbound TLS | `InsecureTrustManagerFactory` (no certificate checks) | DB TLS verifies certificates | man-in-the-middle risk |
| Unexpected errors | returns the exception message | generic message; detail in logs | avoids leaking internals |
| Non-numeric id | 500 (type mismatch) | 400 | correct status |
| History `executionId` | always `null` (builder never sets it) | the stored value | additive, more useful |
| Health | always UP | checks the database, 503 when down | real readiness probe |

Everything else (paths, field names, null inclusion, date format, error body shape, 404 messages) matches.

## 4. What's still needed to go further

| Gap | Blocks | Where to get it |
|---|---|---|
| How `UserDetailsDecryptor` decodes the `Authorization` token (encrypted user details, PEM private key) | real auth (`AUTH_MODE=aava`) | source or spec of `aava-core-java-starter` security module |
| Agent / workflow platform contracts (execute, execution history, status values, agent name → id lookup) | generate, revise, fetch-generate | `aava-core-platform-agent-fabric-service`, `aava-core-platform-workflow-service` (Postman collections exist; response schemas needed) |
| Integration service (per-user Jira/ADO tokens, consent) | ALM publish/import, export | its API spec |
| Config service (`fetchAgentNames`) | agent registry | its API spec |
| Database IAM sign-in and secrets loading (Azure/AWS/GCP) | deploying next to the Java service | the `aava-core-datasource` and secrets libraries, or Node equivalents (`@azure/identity`) |
| Python-service mode (`aava.usePythonService`) | parity of agent calls | confirm whether both paths are still needed |

## 5. Suggested next steps

1. Get the `UserDetailsDecryptor` spec and implement `AUTH_MODE=aava`; until then this API is local-only.
2. Port the PRD write path (generate → fetch-generate → revise → reset → delete) with a typed client for the
   agent platform, using `nextId` and transactions; copy the Java tests' cases as e2e tests.
3. Repeat per document type (scope, goal plan, ideation, market research, competitive analysis, epics/stories).
4. Agree on database ownership before any shared-environment writes: either the Java service is retired per
   module as NestJS takes it over, or only one service writes each table.
5. Add CI (typecheck, unit, e2e with a Postgres service container, Checkmarx as in the Java pipeline) and a
   Helm chart matching the Java service's.
