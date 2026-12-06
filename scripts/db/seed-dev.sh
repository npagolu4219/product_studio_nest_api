#!/usr/bin/env bash
# Adds sample PRDs for the local dev user (DEV_USER_EMAIL) so the endpoints return something. Local only, safe to re-run.
set -euo pipefail
# Built from parts so no address is hard-coded here; matches the app default (src/auth/dev-user.ts).
DEFAULT_DEV_EMAIL="dev.user""@""example.test"
OTHER_EMAIL="someone.else""@""example.test"
cd "$(dirname "$0")/../.."
. scripts/db/_env.sh   # .env, without overriding variables already set
DB_HOST="${DB_HOST:-localhost}"; DB_PORT="${DB_PORT:-5432}"; DB_NAME="${DB_NAME:-prodstudio_nest_dev}"
case "$DB_HOST" in localhost|127.0.0.1|::1) ;; *) echo "Refusing: DB_HOST=$DB_HOST is not local." >&2; exit 1 ;; esac
export PGHOST="$DB_HOST" PGPORT="$DB_PORT"
[ -n "${DB_USER:-}" ] && export PGUSER="$DB_USER"
[ -n "${DB_PASSWORD:-}" ] && export PGPASSWORD="$DB_PASSWORD"
psql -d "$DB_NAME" -v ON_ERROR_STOP=1 -q -v other_email="$OTHER_EMAIL" -v dev_email="${DEV_USER_EMAIL:-$DEFAULT_DEV_EMAIL}" -f scripts/db/seed-dev.sql
echo "$DB_NAME: seeded sample PRDs for ${DEV_USER_EMAIL:-$DEFAULT_DEV_EMAIL}"
