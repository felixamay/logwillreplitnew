#!/usr/bin/env bash
# Idempotent local Postgres + .env for Cursor/cloud (Replit used hosted secrets).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if ! command -v psql >/dev/null 2>&1; then
  echo "Installing PostgreSQL..."
  sudo apt-get update -qq
  sudo DEBIAN_FRONTEND=noninteractive apt-get install -y -qq postgresql postgresql-contrib
fi

if ! pg_isready -q 2>/dev/null; then
  sudo service postgresql start || true
  sudo pg_ctlcluster 16 main start || sudo pg_ctlcluster "$(ls /etc/postgresql | head -1)" main start || true
  sleep 2
fi

if ! pg_isready -q; then
  echo "PostgreSQL is not ready" >&2
  exit 1
fi

sudo -u postgres psql -v ON_ERROR_STOP=1 -c "DO \$\$ BEGIN IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'logwill') THEN CREATE ROLE logwill LOGIN PASSWORD 'logwill'; END IF; END \$\$;"
sudo -u postgres psql -v ON_ERROR_STOP=1 -c "SELECT 1 FROM pg_database WHERE datname = 'logwill'" | grep -q 1 \
  || sudo -u postgres createdb -O logwill logwill
sudo -u postgres psql -v ON_ERROR_STOP=1 -d logwill -c "GRANT ALL ON SCHEMA public TO logwill;"

ENV_FILE="$ROOT/.env"
if [ ! -f "$ENV_FILE" ]; then
  SESSION_SECRET="$(openssl rand -hex 32)"
  cat > "$ENV_FILE" <<EOF
DATABASE_URL=postgresql://logwill:logwill@127.0.0.1:5432/logwill
PORT=5000
NODE_ENV=development
SESSION_SECRET=$SESSION_SECRET
APP_BASE_URL=http://localhost:5000
FIREBASE_PROJECT_ID=demo-logwill
FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
VITE_FIREBASE_PROJECT_ID=demo-logwill
VITE_FIREBASE_API_KEY=demo-logwill
VITE_FIREBASE_AUTH_DOMAIN=localhost
VITE_FIREBASE_USE_EMULATOR=true
EOF
  echo "Wrote $ENV_FILE"
else
  echo "$ENV_FILE already exists"
fi

set -a
# shellcheck disable=SC1090
. "$ENV_FILE"
set +a

npx drizzle-kit push --force
echo "Database schema is up to date."
