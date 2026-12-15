---
name: verify-chainmail
description: "Launch the Chainmail Vite React app, check the dev server is healthy, drive the app shell over HTTP, and capture evidence. Use after changing app dependencies, imports, routes, or components."
---

# Verify Chainmail

The primary surface is the Vite React app in `app/`. The circuit and Foundry folders are not driven here.

## Launch

Install dependencies once per checkout, then start Vite on an isolated port:

```bash
cd app && yarn install --frozen-lockfile
cd app && yarn dev --host 127.0.0.1 --port 5199 > /tmp/verify-chainmail/dev.log 2>&1 &
DEV_PID=$!
```

Ready means `/tmp/verify-chainmail/dev.log` contains `ready in` and `curl -fsS http://127.0.0.1:5199/` returns HTTP 200. Teardown kills only `$DEV_PID`; never `pkill` by process name.

## Doctor

Run before driving when anything looks off:

```bash
curl -fsS http://127.0.0.1:5199/ | grep -q '<title>Chainmail</title>'
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:5199/src/main.tsx
! grep -q 'could not be resolved' /tmp/verify-chainmail/dev.log
```

The first two commands exit 0 when the HTML and entry module are served. The third fails when Vite reports an unresolved import in the log.

## Drive

Drive the mapped feature with the HTTP commands in `features/`. The helper runs launch, doctor, one drive, evidence capture, and cleanup in one shot:

```bash
.cursor/skills/verify-chainmail/scripts/drive.sh
```

## Evidence

Every run writes to `/tmp/verify-chainmail/<UTC timestamp>/`:

- `index.html` — HTML served for `/`
- `status.txt` — HTTP status codes for `/`, `/src/main.tsx`, and `/create-listing`
- `module.js` — transformed `decodePublicSignals.ts` module
- `dev.log` — Vite server log
- `commands.txt` — commands that produced the above

Proof standards: the dev log must show no unresolved-import error, `/` must return the app shell, and the transformed module must be served as JavaScript. Cleanup keeps this directory.

## Cleanup

```bash
kill "$DEV_PID"
wait "$DEV_PID" 2>/dev/null || true
```

The helper does this itself. Remove only scratch state you created, never the evidence directory.

## Helpers

`scripts/drive.sh` is executable and takes an optional port (default `5199`). Run it from the repository root.
