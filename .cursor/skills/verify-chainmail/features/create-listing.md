## Sub-features

- `/create-listing` route renders the EML upload and listing form
- Proof generation calls the circuit and the contract

## How to get to it (user POV)

Open `http://127.0.0.1:5199/create-listing`, connect a wallet, upload an `.eml` file, then submit the listing.

## Driving it with curl

```bash
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:5199/create-listing
```

The route returns the SPA shell. Generating a real proof and submitting a listing needs a browser wallet, a deployed contract address, and `chainmail.wasm` / zkey files under `app/public/`.

## Gotchas

- `app/public/` artifacts are ignored by git and absent in a fresh checkout.
- Do not read `.env*` files during verification; report missing contract configuration instead.
