#!/bin/sh
set -e

echo "==> Prisma migrate deploy"
npx prisma migrate deploy

if [ "${DEMO_SEED_ON_START:-true}" = "true" ]; then
  echo "==> Prisma db seed (demo)"
  npx prisma db seed
fi

echo "==> Arranque API"
exec "$@"
