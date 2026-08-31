#!/usr/bin/env bash
# Per-boot: Postgres + Logwill dev server on :5000
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if command -v pg_isready >/dev/null 2>&1 && ! pg_isready -q; then
  sudo service postgresql start || true
  sudo pg_ctlcluster 16 main start || sudo pg_ctlcluster "$(ls /etc/postgresql | head -1)" main start || true
  for _ in $(seq 1 20); do
    pg_isready -q && break
    sleep 0.5
  done
fi

if [ ! -f "$ROOT/.env" ]; then
  bash "$ROOT/scripts/setup-local-db.sh"
fi

if curl -sf "http://127.0.0.1:${PORT:-5000}/api/health" >/dev/null 2>&1; then
  echo "Logwill already running on port ${PORT:-5000}"
  exit 0
fi

# Firebase Auth emulator only when explicitly enabled
if grep -q '^VITE_FIREBASE_USE_EMULATOR=true' "$ROOT/.env" 2>/dev/null; then
  if ! curl -sf "http://127.0.0.1:9099/" >/dev/null 2>&1; then
    nohup npx --yes firebase emulators:start --only auth --project demo-logwill >> /tmp/firebase-auth-emu.log 2>&1 &
    echo $! > /tmp/firebase-auth-emu.pid
    for _ in $(seq 1 40); do
      if curl -sf "http://127.0.0.1:9099/" >/dev/null 2>&1; then
        break
      fi
      sleep 0.5
    done
  fi
fi

export NODE_ENV=development
# Pick up .env including FIREBASE_AUTH_EMULATOR_HOST
set -a
# shellcheck disable=SC1091
. "$ROOT/.env"
set +a
nohup npm run dev >> /tmp/logwill-dev.log 2>&1 &
echo $! > /tmp/logwill-dev.pid

for _ in $(seq 1 60); do
  if curl -sf "http://127.0.0.1:${PORT:-5000}/api/health" >/dev/null 2>&1; then
    echo "Logwill is healthy at http://127.0.0.1:${PORT:-5000}"
    exit 0
  fi
  sleep 1
done

echo "Logwill failed to become healthy. Last log:" >&2
tail -n 80 /tmp/logwill-dev.log >&2 || true
exit 1
