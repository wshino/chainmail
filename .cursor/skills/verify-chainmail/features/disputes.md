## Sub-features

- `/disputes` lists disputes for the connected account
- `/disputes/:id` shows dispute information and voting

## How to get to it (user POV)

Open `http://127.0.0.1:5199/disputes` with a connected wallet that has listings in dispute.

## Driving it with curl

```bash
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:5199/disputes
```

The route returns the SPA shell. Reading dispute data needs a deployed contract and wallet.

## Gotchas

- `ViewDispute` reads `getDispute` and `getVoteStatusOfListing` from the contract; without `VITE_CHAINMAIL_CONTRACT_ADDRESS` the page shows empty state or errors in the browser console.
