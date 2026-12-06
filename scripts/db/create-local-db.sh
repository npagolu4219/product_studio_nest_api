#!/usr/bin/env bash
# Creates the local development database (and the test database). Pass --recreate to drop them first.
# Local only: refuses to run against anything but localhost.
set -euo pipefail
cd "$(dirname "$0")/../.."
. scripts/db/_env.sh   # .env, without overriding variables already set

DB_HOST="${DB_HOST:-localhost}"; DB_PORT="${DB_PORT:-5432}"; DB_NAME="${DB_NAME:-prodstudio_nest_dev}"
case "$DB_HOST" in localhost|127.0.0.1|::1) ;; *) echo "Refusing: DB_HOST=$DB_HOST is not local." >&2; exit 1 ;; esac

export PGHOST="$DB_HOST" PGPORT="$DB_PORT"
[ -n "${DB_USER:-}" ] && export PGUSER="$DB_USER"
[ -n "${DB_PASSWORD:-}" ] && export PGPASSWORD="$DB_PASSWORD"

for db in "$DB_NAME" "${DB_NAME}_test"; do
  if [ "${1:-}" = "--recreate" ]; then dropdb --if-exists "$db"; fi
  if psql -d postgres -Atc "select 1 from pg_database where datname='$db'" | grep -q 1; then
    echo "exists:  $db"
  else
    createdb "$db" && echo "created: $db"
  fi
done
