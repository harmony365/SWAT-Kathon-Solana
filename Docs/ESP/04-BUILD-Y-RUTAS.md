# Build y Rutas

## Config actual (`next.config.mjs`)
- `output: 'export'`
- `images.unoptimized: true`
- `basePath` configurable via `NEXT_PUBLIC_BASE_PATH`
- `assetPrefix` derivado de `basePath`
- Fallback en `production` a `/DevApp/forensiq` si no se define variable

## Por que se hizo
Para evitar rotura de CSS/JS al desplegar en subrutas distintas.

## Uso
### Build en raiz
```powershell
cd frontendv2
npm run build
```

### Build en subruta
```powershell
cd frontendv2
$env:NEXT_PUBLIC_BASE_PATH="/DevApp/forensiq"
npm run build
```

## Nota
No abrir `out/index.html` con `file://` para validar rutas absolutas. Servir `out` por HTTP.
