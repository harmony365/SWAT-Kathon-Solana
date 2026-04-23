# Installation - SWAT Solana Monitor Chrome Extension

## Location in this repo

- Folder: `extension/chrome-swat-monitor`
- Main file: `manifest.json`

## Installation steps (developer mode)

1. Open Chrome and go to:
- `chrome://extensions/`

2. Enable `Developer mode` (top-right).

3. Click `Load unpacked`.

4. Select folder:
- `extension/chrome-swat-monitor`

5. Verify extension appears as:
- `SWAT Solana Realtime Monitor`

## Initial setup

1. Open extension `Options`.

2. Set RPC:
- `https://api.mainnet-beta.solana.com` (or your private RPC).

3. Set polling frequency:
- `pollSeconds`: 30 to 60 recommended.

4. Add address watchlist:
- Per-line format: `label|type|address`
- Examples:
```txt
Treasury|wallet|<SOLANA_ADDRESS>
JupiterProgram|contract|<SOLANA_PROGRAM_ID>
PoolA|pool|<POOL_ACCOUNT_ADDRESS>
```

5. Add token watchlist:
- Per-line format: `label|tokenAddress|minPriceChangePct`
- Example:
```txt
SOL|So11111111111111111111111111111111111111112|3
```

6. Save and run a test:
- Use `Run now` in the popup.

## Extension permissions used

1. `storage`
- Saves configuration and monitor state.

2. `alarms`
- Runs periodic polling cycles.

3. `notifications`
- Shows desktop alerts.

4. `host_permissions`
- Solana mainnet RPC.
- DexScreener pricing API.

## Quick troubleshooting

1. If no alerts:
- Confirm watched addresses are actively used.
- Temporarily set `pollSeconds` to 30.

2. If RPC errors appear:
- Switch to a private RPC endpoint.
- Common case: `RPC HTTP 403` or `Failed to fetch` on public endpoints.
- Fix: use an API-key RPC (Helius, QuickNode, Alchemy, Chainstack).
- Format examples:
```txt
https://mainnet.helius-rpc.com/?api-key=YOUR_API_KEY
https://solana-mainnet.g.alchemy.com/v2/YOUR_API_KEY
https://YOUR_SUBDOMAIN.solana-mainnet.quiknode.pro/YOUR_API_KEY/
```

3. If no token price is detected:
- Verify token is indexed by DexScreener.
