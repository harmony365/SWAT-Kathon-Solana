# Monitoreo en Tiempo Real (Extension Chrome SWAT)

## Lista enumerada de lo que puedes monitorizar

1. Wallets
- Nuevas transacciones (`getSignaturesForAddress`).
- Frecuencia de actividad por ventana de tiempo.
- Actividad de wallets etiquetadas (whales, treasury, riesgo).

2. Contratos / Programas
- Nuevas invocaciones del programa.
- Cambios de comportamiento por volumen de llamadas.
- Actividad inesperada en contratos criticos.

3. Pools (DEX)
- Actividad en cuentas de pool vigiladas.
- Cambios abruptos de interaccion (picos de firmas).
- Correlacion con eventos de precio.

4. Tokens
- Precio USD en tiempo real (DexScreener).
- Variacion porcentual por umbral configurable.
- Alertas por movimientos bruscos (pump/dump).

5. Salud RPC
- Avance de slot (`getSlot`) para detectar estancamiento.
- Errores de disponibilidad en endpoint RPC.
- Deteccion temprana de degradacion de infraestructura.

6. Eventos y alertas operativas
- Historial reciente de alertas en popup.
- Notificaciones de escritorio para eventos criticos.
- Trazabilidad basica de ultimas ejecuciones y errores.

## Modelo de configuracion sugerido

1. Watchlist de direcciones
- Formato: `label|type|address`
- `type`: `wallet`, `contract`, `pool`

2. Watchlist de tokens
- Formato: `label|tokenAddress|minPriceChangePct`
- Ejemplo de umbral: `5` para alertar ante +/-5%

3. Cadencia de sondeo
- `pollSeconds`: recomendado 30-60 segundos.

4. Canal de alerta
- Popup interno (siempre).
- Notificacion escritorio (`enableNotifications`).
