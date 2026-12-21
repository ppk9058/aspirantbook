#!/usr/bin/env bash
# Container startup entrypoint: apply pending Prisma migrations idempotently
# before launching the Next.js standalone server.
#
# Uses DIRECT_URL (non-pooled) when set; falls back to DATABASE_URL only if
# DIRECT_URL is unset. Never prints credentials or full connection URLs.
set -euo pipefail

MIGRATE_URL="${DIRECT_URL:-${DATABASE_URL:-}}"
if [ -z "$MIGRATE_URL" ]; then
  echo "[startup] ERROR: Neither DIRECT_URL nor DATABASE_URL is set; cannot run prisma migrate deploy." >&2
  exit 1
fi

HOST="$(node -e 'const u=new URL(process.argv[1]); console.log(u.hostname)' "$MIGRATE_URL" 2>/dev/null || echo "unknown")"
echo "[startup] Running prisma migrate deploy (host=${HOST})..."

if ! DATABASE_URL="$MIGRATE_URL" ./node_modules/.bin/prisma migrate deploy; then
  echo "[startup] ERROR: prisma migrate deploy failed; aborting container startup." >&2
  exit 1
fi

echo "[startup] prisma migrate deploy succeeded; starting server..."
exec node server.js
