# Realtime Monitoring (SWAT Chrome Extension)

## Enumerated list of what you can monitor

1. Wallets
- New transactions (`getSignaturesForAddress`).
- Activity frequency per time window.
- Tagged wallet activity (whales, treasury, risk actors).

2. Contracts / Programs
- New program invocations.
- Behavioral changes by call volume.
- Unexpected activity on critical contracts.

3. Pools (DEX)
- Activity on watched pool accounts.
- Sudden interaction changes (signature spikes).
- Correlation with token price events.

4. Tokens
- Realtime USD price (DexScreener).
- Percent change with configurable threshold.
- Alerts on sharp movements (pump/dump).

5. RPC health
- Slot progression (`getSlot`) to detect stalls.
- RPC endpoint availability errors.
- Early signal of infrastructure degradation.

6. Operational events and alerts
- Recent alert history in popup.
- Desktop notifications for critical events.
- Basic traceability for last runs and errors.

## Suggested configuration model

1. Address watchlist
- Format: `label|type|address`
- `type`: `wallet`, `contract`, `pool`

2. Token watchlist
- Format: `label|tokenAddress|minPriceChangePct`
- Threshold example: `5` to alert on +/-5%

3. Polling cadence
- `pollSeconds`: recommended 30-60 seconds.

4. Alert channel
- Internal popup (always).
- Desktop notifications (`enableNotifications`).
