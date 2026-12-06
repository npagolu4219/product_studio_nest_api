#!/usr/bin/env bash
# Builds the product schema in the local database straight from the Liquibase repo, so this project never keeps
# its own copy of the schema. The scripts are pg_dump output saved as UTF-16; they're converted to UTF-8 on the fly.
#   LIQUIBASE_DIR  path to aava-core-data-db-scripts/dbmigration (default: ../codebase/aava-core-data-db-scripts/dbmigration)
# Runs against DB_NAME and DB_NAME_test. Local only.
set -euo pipefail
cd "$(dirname "$0")/../.."
. scripts/db/_env.sh   # .env, without overriding variables already set

DB_HOST="${DB_HOST:-localhost}"; DB_PORT="${DB_PORT:-5432}"; DB_NAME="${DB_NAME:-prodstudio_nest_dev}"
LIQUIBASE_DIR="${LIQUIBASE_DIR:-$HOME/codebase/aava-core-data-db-scripts/dbmigration}"
case "$DB_HOST" in localhost|127.0.0.1|::1) ;; *) echo "Refusing: DB_HOST=$DB_HOST is not local." >&2; exit 1 ;; esac
[ -d "$LIQUIBASE_DIR" ] || { echo "LIQUIBASE_DIR not found: $LIQUIBASE_DIR" >&2; exit 1; }

export PGHOST="$DB_HOST" PGPORT="$DB_PORT"
[ -n "${DB_USER:-}" ] && export PGUSER="$DB_USER"
[ -n "${DB_PASSWORD:-}" ] && export PGPASSWORD="$DB_PASSWORD"

tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
i=0
while IFS= read -r rel; do
  case "$rel" in ''|\#*) continue ;; esac
  i=$((i + 1)); src="$LIQUIBASE_DIR/$rel"; out="$tmp/$i.sql"
  [ -f "$src" ] || { echo "Missing script: $src" >&2; exit 1; }
  node -e '
    const fs = require("fs"); const b = fs.readFileSync(process.argv[1]);
    const utf16 = b[0] === 0xff && b[1] === 0xfe;
    let t = utf16 ? b.toString("utf16le") : b.toString("utf8");
    fs.writeFileSync(process.argv[2], t.replace(/^﻿/, "").replace(/\r\n/g, "\n"));
  ' "$src" "$out"
done < scripts/db/product-ddl.manifest

for db in "$DB_NAME" "${DB_NAME}_test"; do
  if psql -d "$db" -Atc "select 1 from information_schema.schemata where schema_name='product'" | grep -q 1; then
    echo "$db: product schema already exists (run npm run db:reset to rebuild)"; continue
  fi
  for n in $(seq 1 "$i"); do
    if ! out="$(psql -d "$db" -v ON_ERROR_STOP=1 -q -f "$tmp/$n.sql" 2>&1)"; then
      echo "$out" | grep -v NOTICE >&2; echo "$db: failed on script $n of $i" >&2; exit 1
    fi
  done
  tables=$(psql -d "$db" -Atc "select count(*) from information_schema.tables where table_schema='product'")
  echo "$db: product schema loaded ($tables tables)"
done
