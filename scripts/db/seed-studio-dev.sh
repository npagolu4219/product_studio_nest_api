#!/usr/bin/env bash
# Loads db/studio/seed-dev.sql (a "demo" tenant with the app's sample people, teams and projects) into DB_NAME.
# Local only. Re-runnable: replaces the demo tenant.
set -euo pipefail
cd "$(dirname "$0")/../.."
. scripts/db/_env.sh   # .env, without overriding variables already set
DB_HOST="${DB_HOST:-localhost}"; DB_PORT="${DB_PORT:-5432}"; DB_NAME="${DB_NAME:-prodstudio_nest_dev}"
case "$DB_HOST" in localhost|127.0.0.1|::1) ;; *) echo "Refusing: DB_HOST=$DB_HOST is not local." >&2; exit 1 ;; esac
export PGHOST="$DB_HOST" PGPORT="$DB_PORT"
[ -n "${DB_USER:-}" ] && export PGUSER="$DB_USER"
[ -n "${DB_PASSWORD:-}" ] && export PGPASSWORD="$DB_PASSWORD"
psql -d "$DB_NAME" -v ON_ERROR_STOP=1 -q -f db/studio/seed-dev.sql
echo "$DB_NAME: studio demo data loaded"
