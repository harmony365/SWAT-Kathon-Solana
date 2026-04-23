# Arquitectura General

## Stack
- Next.js (App Router) en `frontendv2/app`.
- Componentes client-side en `frontendv2/components`.
- Build estatico con `output: 'export'`.

## Entry Point
- `app/page.tsx` controla la home y el enrutamiento por estado (`view`).
- Cada boton del CTA cambia `view` para renderizar una vista especializada.

## Flujo de Vistas
- `home`: landing + secciones + CTA.
- `wallet`: `WalletRiskEngine` (desktop) / `WalletRiskEngineMobile` (mobile).
- `pool`: `PoolRiskMonitor` / `PoolRiskMonitorMobile`.
- `raydium`: `RaydiumPoolMonitor` / `RaydiumPoolMonitorMobile`.
- `threatGraph`: `SolanaThreatGraph`.
- `clusterDrilldown`: `SentinelClusterDrilldown`.
- `riskArena`: `RiskArenaBuilder`.

## Patron de navegacion
- Todas las vistas especializadas reciben `onBack` y regresan a `home`.
- En `home`, el CTA centraliza la ejecucion de cada modulo.

## Mobile
- Se detecta mobile por user-agent + media query.
- Para modulos legacy se usan wrappers `components/mobile/*`.
