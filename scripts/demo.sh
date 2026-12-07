#!/usr/bin/env bash
# Runs the demo steps one by one (press Enter between steps) - use while screen recording.
# Usage: ./scripts/demo.sh            (from the repo root)
#        ./scripts/demo.sh --fresh    (also wipes the database volume first, to show seeding)
set -euo pipefail
cd "$(dirname "$0")/.."

PORT="${NGINX_PORT:-8080}"
step() { echo; printf '\033[1;34m$ %s\033[0m\n' "$*"; eval "$@"; }
pause() { echo; read -r -p "--- press Enter for the next step ---" _; }

if [[ "${1:-}" == "--fresh" ]]; then
  step "docker compose down -v"; pause
fi

step "docker compose up -d --build --wait"; pause
step "docker compose ps"; pause
step "curl -s http://localhost:$PORT/trips | head -c 600; echo; echo ..."; pause
step "curl -s http://localhost:$PORT/trips | grep -o '\"id\"' | wc -l   # number of trips"; pause
step "curl -s http://localhost:$PORT/health; echo; curl -s http://localhost:$PORT/nginx-health"; pause
step "docker compose exec db psql -U wanderways -d wanderways -c 'SELECT destination, COUNT(*) AS trips FROM trips GROUP BY destination ORDER BY destination;'"; pause
step "curl -s -m 3 http://localhost:3000/trips || echo 'port 3000 closed - API only reachable through Nginx'"
echo; echo "Demo done. Stop the stack with: docker compose down"
