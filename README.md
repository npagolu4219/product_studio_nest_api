# aava-prodstudio-nest-api

A NestJS port of the Product Studio API (`aava-prodstudio-java-api-service`). It reads the same `product`
schema, serves the same paths, and returns the same response bodies, so the existing Product Studio UI can
point at it without code changes.

**Status:** foundation plus the read side of PRDs. Generation, revision, export and the other document types
still live in the Java service. See [docs/ANALYSIS.md](docs/ANALYSIS.md) for what was found and what's next.

| Endpoint | Same as Java | Notes |
|---|---|---|
| `GET /health`, `GET /api/product/health` | yes | also checks the database; 503 when it's down |
| `GET /api/product/prd/getAll` | yes | your PRDs with content, newest first |
| `GET /api/product/prd/:referenceId` | yes | only your own PRDs (Java returns anyone's) |
| `GET /api/product/prd/history/:referenceId` | yes | only your own PRDs; `executionId` is filled in (Java always sends null) |
| `GET /api/product/docs` | – | OpenAPI / Swagger UI, not in production |

## Quick start

Needs Node 24, a local PostgreSQL (14 or newer), and a checkout of `aava-core-data-db-scripts`.

```bash
npm install
cp .env.example .env            # set LIQUIBASE_DIR to …/aava-core-data-db-scripts/dbmigration
npm run db:reset                # create local DBs, build the product schema from Liquibase, add sample PRDs
npm run start:dev               # http://localhost:8041
```

```bash
curl localhost:8041/api/product/health
curl localhost:8041/api/product/prd/getAll                                   # as the default dev user
curl -H "X-Dev-User-Email: <someone>" localhost:8041/api/product/prd/getAll    # as someone else
```

## How it's put together

```
src/
  config/env.ts               every setting, validated at startup (zod); bad config stops the app with a list
  database/
    schema/                   GENERATED table definitions (npm run db:pull); never edit by hand
    sequences.ts              which sequence each table takes ids from (same as Hibernate)
    soft-delete.ts            tables Hibernate silently filters with is_deleted = false
    timestamps.ts             LocalDateTime-compatible date formatting
  auth/                       global guard; every route needs a caller unless @Public()
  common/                     Java-compatible error body, id validation
  prd/                        PRD read endpoints
  health/
scripts/db/                   local DB create / load DDL from Liquibase / seed / schema sync
test/                         end-to-end tests against the local _test database
```

## Rules for anyone adding endpoints

1. **Liquibase owns the schema.** New tables or columns go into `aava-core-data-db-scripts`. Then run
   `npm run db:reset && npm run db:pull`. Never use drizzle-kit `push` or `migrate`.
2. **Take ids from `nextId(db, '<table>')`**, never from column defaults. `artifact_audit`'s default uses a
   different sequence from Hibernate, and 15 tables have no default at all.
3. **Add `notDeleted(table.isDeleted)`** to every query on a table listed in `soft-delete.ts`. Hibernate
   adds it invisibly; Drizzle doesn't.
4. **Check ownership** (`created_by` = caller) on every read and write of a user's document, and answer 404
   for someone else's.
5. **Keep the Java response shape** (field names, nulls included, dates as `2026-12-04T09:58:12.12345`), and
   cover it with an e2e test.

## AI chat

Chat replies in the app can come from the AAVA AI platform: the agent fabric service (`AI_PROVIDER=fabric`) or a
named platform agent, called the way the Java service calls its agents (`AI_PROVIDER=agent`). The API grounds
each answer in the project's facts from the database. Off by default. See [docs/AI_INTEGRATION.md](docs/AI_INTEGRATION.md).

## Studio schema (new tables for the app)

The `studio` schema holds what the Angular app keeps in browser storage today: projects, chats, documents,
Product Memory, teams, integrations, jobs, notifications and PM Buddy (42 tables, with row-level security per
tenant). See [docs/STUDIO_SCHEMA.md](docs/STUDIO_SCHEMA.md).

## Commands

| Command | What it does |
|---|---|
| `npm run start:dev` | run with reload |
| `npm test` | unit tests (no database) |
| `npm run test:e2e` | HTTP tests + schema contract against `<DB_NAME>_test` |
| `npm run typecheck` / `npm run build` | compile checks / production build |
| `npm run db:reset` | drop and rebuild both local databases, then seed |
| `npm run db:load-ddl` | build the product schema from Liquibase (skips a DB that already has it) |
| `npm run db:seed` | (re)insert the sample PRDs |
| `npm run db:migrate-studio` | apply new `db/studio` migrations to the dev and test databases |
| `npm run db:seed-studio` | (re)load the studio demo tenant |
| `npm run db:pull` | regenerate `src/database/schema` from the local database |

All `db:*` scripts refuse to run against anything but localhost.

## Configuration

See [.env.example](.env.example). In deployed environments the values come from Key Vault, never from files.
`AUTH_MODE=dev` is for local development only and is refused when `NODE_ENV=production`; the real AAVA auth
mode isn't ported yet (see the analysis).

## Deploying to Vercel

`vercel.json` runs `npm run build`, then serves every path through one serverless function
(`api/index.js`), which boots the compiled app from `dist/` with the same middleware as `main.ts`.
`.vercelignore` keeps `.env` files, tests and DB scripts out of the upload.

Set the variables from `.env.example` in the Vercel project settings (not in a file). For a hosted database
use `DB_SSL=true` and a small `DB_POOL_MAX` (1–2), since each function instance opens its own pool.

Vercel runs with `NODE_ENV=production`, so the app will refuse to start until the AAVA auth mode is
ported: `dev` mode trusts a request header for identity and must not be reachable from the internet.
