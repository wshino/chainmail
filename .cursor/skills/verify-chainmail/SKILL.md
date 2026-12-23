---
name: verify-chainmail
description: "Launch the Chainmail Vite React app, check the dev server is healthy, drive the app shell over HTTP, and capture evidence. Use after changing app dependencies, imports, routes, or components."
---

# Verify Chainmail

The primary surface is the Vite React app in `app/`. The circuit and Foundry folders are not driven here.

## Run

From the repository root, run the helper with an optional port (default `5199`):

```bash
.cursor/skills/verify-chainmail/scripts/drive.sh [port]
```

The helper owns dependency install, Vite launch on `127.0.0.1`, readiness and doctor checks, the app-shell drive, evidence capture, and teardown of its own PID. It prints the evidence directory under `/tmp/verify-chainmail/`; keep that directory.

## What is drivable

Without a deployed contract only the app shell and module transforms are drivable. See `features/README.md` for the route map and the feature docs for preconditions and gotchas.

## Gotchas

- A missing direct dependency shows up in the Vite log as `could not be resolved` even when `/` returns 200; the helper fails on it.
- The browser needs a wallet and a deployed contract for live listing data; the shell and module transforms do not.
- Do not read `.env*` files during verification; report missing contract configuration instead.
- `app/public/` artifacts are ignored by git and absent in a fresh checkout.
