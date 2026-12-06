#!/usr/bin/env bash
# Applies db/studio/V*.sql to the local databases (DB_NAME and DB_NAME_test), in version order, each in its own
# transaction, and records it in studio.schema_migrations so re-running only applies new files.
# A file that changed after it was applied is reported, not re-run: write a new V file instead. Local only.
set -euo pipefail
cd "$(dirname "$0")/../.."
. scripts/db/_env.sh   # .env, without overriding variables already set

DB_HOST="${DB_HOST:-localhost}"; DB_PORT="${DB_PORT:-5432}"; DB_NAME="${DB_NAME:-prodstudio_nest_dev}"
case "$DB_HOST" in localhost|127.0.0.1|::1) ;; *) echo "Refusing: DB_HOST=$DB_HOST is not local." >&2; exit 1 ;; esac
export PGHOST="$DB_HOST" PGPORT="$DB_PORT"
[ -n "${DB_USER:-}" ] && export PGUSER="$DB_USER"
[ -n "${DB_PASSWORD:-}" ] && export PGPASSWORD="$DB_PASSWORD"

checksum() { shasum -a 256 "$1" | cut -d' ' -f1; }

for db in "$DB_NAME" "${DB_NAME}_test"; do
  psql -d "$db" -v ON_ERROR_STOP=1 -q <<'SQL'
CREATE SCHEMA IF NOT EXISTS studio;
CREATE TABLE IF NOT EXISTS studio.schema_migrations (
  version     text PRIMARY KEY,
  checksum    text NOT NULL,
  applied_at  timestamptz NOT NULL DEFAULT now()
);
SQL
  applied=0
  for f in $(ls db/studio/V*.sql | sort -V); do
    version="$(basename "$f" .sql)"; sum="$(checksum "$f")"
    stored="$(psql -d "$db" -Atc "select checksum from studio.schema_migrations where version = '$version'")"
    if [ -n "$stored" ]; then
      [ "$stored" = "$sum" ] || echo "$db: WARNING $version changed after it was applied (not re-run; add a new migration instead)" >&2
      continue
    fi
    if ! out="$( { cat "$f"; echo; echo "INSERT INTO studio.schema_migrations (version, checksum) VALUES ('$version', '$sum');"; } | psql -d "$db" -v ON_ERROR_STOP=1 -q -1 2>&1)"; then
      echo "$out" | grep -v NOTICE >&2; echo "$db: $version failed; nothing from it was applied" >&2; exit 1
    fi
    applied=$((applied + 1)); echo "$db: applied $version"
  done
  tables=$(psql -d "$db" -Atc "select count(*) from information_schema.tables where table_schema='studio' and table_type='BASE TABLE'")
  echo "$db: studio schema up to date ($applied new, $tables tables)"
done
