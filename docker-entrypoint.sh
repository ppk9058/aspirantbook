#!/bin/sh
set -eu

# Run pending Prisma migrations before accepting traffic.
# Uses existing Render environment variables; if DIRECT_URL is unset, falls back
# to DATABASE_URL so schema.prisma's directUrl env() lookup succeeds.
if [ -z "${DIRECT_URL:-}" ] && [ -n "${DATABASE_URL:-}" ]; then
  export DIRECT_URL="$DATABASE_URL"
fi

echo "[startup] Running prisma migrate deploy..."
node /opt/prisma-cli/node_modules/prisma/build/index.js migrate deploy
echo "[startup] Migrations up to date. Starting Next.js server..."

exec node server.js
