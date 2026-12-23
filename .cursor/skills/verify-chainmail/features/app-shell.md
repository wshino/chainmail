## Sub-features

- HTML shell at `/` with `<title>Chainmail</title>` and `<div id="root"></div>`
- Vite module graph for `src/main.tsx` and `src/lib/utils/decodePublicSignals.ts`

## How to get to it (user POV)

Open `http://127.0.0.1:5199/` in a browser. The header and home page render from the module graph.

## Driving it

The verify helper covers the shell, the entry module, and the `decodePublicSignals.ts` transform.

## Gotchas

- The browser needs a wallet and a deployed contract for live listing data; the shell and module transforms do not.
- A missing direct dependency shows up in the Vite log as `could not be resolved` even though `/` still returns 200. Always read the log.
