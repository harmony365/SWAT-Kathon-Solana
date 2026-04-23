# General Architecture

## Stack
- Next.js (App Router) in `frontendv2/app`.
- Client-side components in `frontendv2/components`.
- Static build with `output: 'export'`.

## Entry Point
- `app/page.tsx` controls the home and state-based routing (`view`).
- Each CTA button changes `view` to render a specialized screen.

## View Flow
- `home`: landing + sections + CTA.
- `wallet`: `WalletRiskEngine` (desktop) / `WalletRiskEngineMobile` (mobile).
- `pool`: `PoolRiskMonitor` / `PoolRiskMonitorMobile`.
- `raydium`: `RaydiumPoolMonitor` / `RaydiumPoolMonitorMobile`.
- `threatGraph`: `SolanaThreatGraph`.
- `clusterDrilldown`: `SentinelClusterDrilldown`.
- `riskArena`: `RiskArenaBuilder`.

## Navigation Pattern
- All specialized views receive `onBack` and return to `home`.
- In `home`, the CTA centralizes execution of each module.

## Mobile
- Mobile is detected by user-agent + media query.
- For legacy modules, wrappers under `components/mobile/*` are used.
