# Componentes Principales

## Home / Orquestacion
- `app/page.tsx`
  - Orquesta vistas por estado.
  - Contiene secciones de presentacion del producto.
  - Contiene botones de ejecucion del CTA.

## Motores iniciales
- `WalletRiskEngine.tsx`: analisis de riesgo de wallets.
- `PoolRiskMonitor.tsx`: monitoreo general de pools.
- `RaydiumPoolMonitor.tsx`: foco en Raydium y patrones de manipulacion.

## Nuevas vistas agregadas
- `SolanaThreatGraph.tsx`
  - Port de `solana-threat-graph.html` a TSX.
  - Canvas interactivo con nodos/edges, tooltip, tabs de alertas/pools, panel lateral.

- `SentinelClusterDrilldown.tsx`
  - Port de `sentinel-cluster-drilldown.html` a TSX.
  - Investigacion por niveles: cluster -> subcluster -> wallets -> executor.
  - Breadcrumb, profundidad, panel de investigacion y acciones.

- `RiskArenaBuilder.tsx`
  - Port/refactor de `risk-arena.html` a TSX.
  - Wizard de 7 pasos para modelar estrategia.
  - Preview lateral con YAML / validacion / score.
  - Copia de YAML y score calculado por senales.

## Cambios UX recientes en Risk Arena
- Se eliminaron botones numerados 1..7 de la cabecera superior.
- Se mantiene barra de pasos interna como patron comun.
- Pasos 1,2,3 mantienen patron uniforme de formularios.
- Pasos 4,5,6,7 fueron editados con copy operacional mas claro.
- Seccion YAML con color por seccion logica (strategy/target/hypothesis/etc.).
