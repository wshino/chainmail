#!/usr/bin/env bash
set -euo pipefail

PORT="${1:-5199}"
ROOT="$(cd "$(dirname "$0")/../../../.." && pwd)"
APP="$ROOT/app"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
EVID="/tmp/verify-chainmail/$STAMP"
mkdir -p "$EVID"

cd "$APP"
if [ ! -x node_modules/.bin/vite ]; then
  yarn install --frozen-lockfile > "$EVID/install.log" 2>&1
fi

yarn dev --host 127.0.0.1 --port "$PORT" > "$EVID/dev.log" 2>&1 &
DEV_PID=$!
cleanup() {
  kill "$DEV_PID" 2>/dev/null || true
  wait "$DEV_PID" 2>/dev/null || true
}
trap cleanup EXIT

ready=0
for _ in $(seq 1 60); do
  if grep -q 'ready in' "$EVID/dev.log" && curl -fsS "http://127.0.0.1:$PORT/" -o "$EVID/index.html" 2>/dev/null; then
    ready=1
    break
  fi
  sleep 0.5
done
if [ "$ready" -ne 1 ]; then
  echo "FAIL: dev server not ready" >&2
  cat "$EVID/dev.log" >&2
  exit 1
fi

MODULE_STATUS=$(curl -sS -o "$EVID/module.js" -w '%{http_code}' "http://127.0.0.1:$PORT/src/lib/utils/decodePublicSignals.ts")
{
  echo "GET / -> $(curl -sS -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PORT/")"
  echo "GET /src/main.tsx -> $(curl -sS -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PORT/src/main.tsx")"
  echo "GET /create-listing -> $(curl -sS -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PORT/create-listing")"
  echo "GET /src/lib/utils/decodePublicSignals.ts -> $MODULE_STATUS"
} > "$EVID/status.txt"

if grep -q 'could not be resolved' "$EVID/dev.log"; then
  echo "FAIL: unresolved import in dev.log" >&2
  grep -A3 'could not be resolved' "$EVID/dev.log" >&2
  cat "$EVID/status.txt" >&2
  exit 1
fi
grep -q '<title>Chainmail</title>' "$EVID/index.html"
grep -q '^GET / -> 200$' "$EVID/status.txt"
grep -q '^GET /src/main.tsx -> 200$' "$EVID/status.txt"
grep -q '^GET /create-listing -> 200$' "$EVID/status.txt"
grep -q '^GET /src/lib/utils/decodePublicSignals.ts -> 200$' "$EVID/status.txt"
grep -q 'bigInt' "$EVID/module.js" || grep -q 'decodeBase64FromDecimal' "$EVID/module.js"

cat > "$EVID/commands.txt" <<EOF
cd app && yarn dev --host 127.0.0.1 --port $PORT
curl -fsS http://127.0.0.1:$PORT/
curl -fsS http://127.0.0.1:$PORT/src/main.tsx
curl -fsS http://127.0.0.1:$PORT/create-listing
curl -fsS http://127.0.0.1:$PORT/src/lib/utils/decodePublicSignals.ts
EOF

echo "PASS: chainmail dev server ready on 127.0.0.1:$PORT"
cat "$EVID/status.txt"
echo "evidence: $EVID"
