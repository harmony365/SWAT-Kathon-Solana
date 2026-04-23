# Main Components

## Home / Orchestration
- `app/page.tsx`
  - Orchestrates views by state.
  - Contains product presentation sections.
  - Contains CTA execution buttons.

## Initial Engines
- `WalletRiskEngine.tsx`: wallet risk analysis.
- `PoolRiskMonitor.tsx`: general pool monitoring.
- `RaydiumPoolMonitor.tsx`: focus on Raydium and manipulation patterns.

## Newly Added Views
- `SolanaThreatGraph.tsx`
  - Port of `solana-threat-graph.html` to TSX.
  - Interactive canvas with nodes/edges, tooltip, alerts/pools tabs, side panel.

- `SentinelClusterDrilldown.tsx`
  - Port of `sentinel-cluster-drilldown.html` to TSX.
  - Multi-level investigation: cluster -> subcluster -> wallets -> executor.
  - Breadcrumb, depth, research panel, and actions.

- `RiskArenaBuilder.tsx`
  - Port/refactor of `risk-arena.html` to TSX.
  - 7-step wizard to model strategy.
  - Side preview with YAML / validation / score.
  - YAML copy and signal-based computed score.

## Recent UX Changes in Risk Arena
- Removed numbered 1..7 buttons from the top header.
- Kept an internal step bar as the common pattern.
- Steps 1,2,3 keep a uniform form pattern.
- Steps 4,5,6,7 were edited with clearer operational copy.
- YAML section with color by logical section (strategy/target/hypothesis/etc.).
