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

# One-shot post-boot catalogue revalidation.
# Since Docker HEALTHCHECK and Render healthCheckPath now hit DB-free /api/ping,
# call /api/health exactly once after the server starts listening so the
# build-time ISR shells for public catalogues are revalidated once per deploy
# without polling the database continuously afterwards.
(
  PORT_NUM="${PORT:-3000}"
  i=0
  while [ "$i" -lt 60 ]; do
    if curl -fsS --max-time 2 "http://127.0.0.1:${PORT_NUM}/api/ping" >/dev/null 2>&1; then
      if curl -fsS --max-time 15 "http://127.0.0.1:${PORT_NUM}/api/health" >/dev/null 2>&1; then
        echo "[startup] Post-boot /api/health warm-up completed (catalogues revalidated)."
      else
        echo "[startup] Warning: post-boot /api/health warm-up failed."
      fi
      exit 0
    fi
    i=$((i + 1))
    sleep 1
  done
  echo "[startup] Warning: server did not respond to /api/ping within 60s; skipping /api/health warm-up."
) &

exec node server.js
