#!/usr/bin/env bash
# Demonstração local MCFC — stack completa em Docker.
# Uso: ./scripts/demo.sh  (na raiz do monorepo)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.yml}"

echo "==> Stack Docker (postgres + backend + frontend)"
docker compose -f "$COMPOSE_FILE" up --build -d

echo ""
echo "Aguardar arranque (migrate + seed na primeira vez)..."
for i in $(seq 1 60); do
  if curl -sf -o /dev/null "http://127.0.0.1:${UI_HOST_PORT:-5173}/" 2>/dev/null; then
    break
  fi
  sleep 2
done

echo ""
echo "UI:      http://localhost:${UI_HOST_PORT:-5173}"
echo "API:     http://localhost:${API_HOST_PORT:-3000}/api/v1"
echo "Postgres (host): localhost:${POSTGRES_HOST_PORT:-5433}"
echo ""
echo "Parar:   docker compose -f $COMPOSE_FILE down"
echo "Roteiro: ../3-implementacao/21.demo.md"
