# Sourced by the db scripts. Loads .env for settings that aren't already set, so a variable on the command
# line wins over .env (e.g. DB_NAME=other npm run db:reset). Plain KEY=value lines only; comments ignored.
if [ -f .env ]; then
  while IFS= read -r line || [ -n "$line" ]; do
    case "$line" in ''|\#*) continue ;; esac
    key="${line%%=*}"; value="${line#*=}"
    case "$key" in *[!A-Za-z0-9_]*|'') continue ;; esac
    if [ -z "${!key+x}" ]; then export "$key=$value"; fi
  done < .env
fi
