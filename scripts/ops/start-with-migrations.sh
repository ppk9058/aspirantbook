#!/usr/bin/env bash
# Startup entrypoint for Render / Docker production container.
# Runs pending Prisma migrations BEFORE starting Next.js server.js.
# Exits non-zero if migrations fail so Render fails the deploy instead of
# serving traffic against an out-of-date schema.
#
# Never prints credentials — logs database host only.
set -euo pipefail

MIGRATE_URL="${DIRECT_URL:-${DATABASE_URL:-}}"
if [ -z "${MIGRATE_URL}" ]; then
  echo "startup-migrate: ERROR — neither DIRECT_URL nor DATABASE_URL is set. Refusing to start." >&2
  exit 1
fi

HOST="$(node -e 'try { const u = new URL(process.argv[1]); if (!/^postgres(ql)?:$/.test(u.protocol)) process.exit(1); console.log(u.hostname); } catch { process.exit(1); }' "$MIGRATE_URL" || true)"
if [ -z "${HOST}" ]; then
  echo "startup-migrate: ERROR — database URL is not a valid postgres:// URL. Refusing to start." >&2
  exit 1
fi

echo "startup-migrate: running prisma migrate deploy (host=${HOST})"
if ! DATABASE_URL="$MIGRATE_URL" node /app/node_modules/prisma/build/index.js migrate deploy --schema=/app/prisma/schema.prisma; then
  echo "startup-migrate: ERROR — prisma migrate deploy failed. Aborting startup so deploy fails." >&2
  exit 1
fi

echo "startup-migrate: migrations OK — starting Next.js server.js"
exec node /app/server.js
