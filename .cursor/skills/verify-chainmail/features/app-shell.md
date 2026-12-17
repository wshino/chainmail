## Sub-features

- HTML shell at `/` with `<title>Chainmail</title>` and `<div id="root"></div>`
- Vite module graph for `src/main.tsx` and `src/lib/utils/decodePublicSignals.ts`

## How to get to it (user POV)

Open `http://127.0.0.1:5199/` in a browser. The header and home page render from the module graph.

## Driving it with curl

```bash
curl -fsS http://127.0.0.1:5199/ -o /tmp/verify-chainmail/index.html
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:5199/src/main.tsx
curl -fsS http://127.0.0.1:5199/src/lib/utils/decodePublicSignals.ts -o /tmp/verify-chainmail/module.js
```

## Gotchas

- The browser needs a wallet and a deployed contract for live listing data; the shell and module transforms do not.
- A missing direct dependency shows up in `dev.log` as `could not be resolved` even though `/` still returns 200. Always read the log.
