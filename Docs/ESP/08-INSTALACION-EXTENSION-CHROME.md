# Instalacion - Extension Chrome SWAT Solana Monitor

## Ubicacion en este repo

- Carpeta: `extension/chrome-swat-monitor`
- Archivo principal: `manifest.json`

## Pasos de instalacion (modo desarrollador)

1. Abrir Chrome y entrar a:
- `chrome://extensions/`

2. Activar `Modo de desarrollador` (arriba a la derecha).

3. Click en `Cargar descomprimida`.

4. Seleccionar la carpeta:
- `extension/chrome-swat-monitor`

5. Verificar que la extension aparece como:
- `SWAT Solana Realtime Monitor`

## Configuracion inicial

1. Abrir `Options` de la extension.

2. Definir RPC:
- `https://api.mainnet-beta.solana.com` (o tu RPC privado).

3. Definir frecuencia:
- `pollSeconds`: 30 a 60 recomendado.

4. Cargar watchlist de direcciones:
- Formato por linea: `label|type|address`
- Ejemplos:
```txt
Treasury|wallet|<SOLANA_ADDRESS>
JupiterProgram|contract|<SOLANA_PROGRAM_ID>
PoolA|pool|<POOL_ACCOUNT_ADDRESS>
```

5. Cargar watchlist de tokens:
- Formato por linea: `label|tokenAddress|minPriceChangePct`
- Ejemplo:
```txt
SOL|So11111111111111111111111111111111111111112|3
```

6. Guardar y ejecutar prueba:
- Boton `Run now` en el popup.

## Permisos usados por la extension

1. `storage`
- Guardar configuracion y estado.

2. `alarms`
- Ejecutar sondeos periodicos.

3. `notifications`
- Mostrar alertas de escritorio.

4. `host_permissions`
- RPC Solana mainnet.
- API de precio DexScreener.

## Diagnostico rapido

1. Si no alerta nada:
- Revisa que las direcciones tengan actividad real.
- Aumenta temporalmente `pollSeconds` a 30.

2. Si hay errores RPC:
- Cambia a un endpoint RPC privado.
- Error tipico: `RPC HTTP 403` o `Failed to fetch` en endpoints publicos.
- Solucion: usar un RPC con API key (Helius, QuickNode, Alchemy, Chainstack).
- Ejemplos de formato:
```txt
https://mainnet.helius-rpc.com/?api-key=TU_API_KEY
https://solana-mainnet.g.alchemy.com/v2/TU_API_KEY
https://TU_SUBDOMINIO.solana-mainnet.quiknode.pro/TU_API_KEY/
```

3. Si no hay precio de token:
- Verifica que el token exista en DexScreener.
