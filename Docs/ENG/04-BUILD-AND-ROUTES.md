# Build and Routes

## Current config (`next.config.mjs`)
- `output: 'export'`
- `images.unoptimized: true`
- `basePath` configurable via `NEXT_PUBLIC_BASE_PATH`
- `assetPrefix` derived from `basePath`
- Production fallback to `/DevApp/forensiq` if variable is not defined

## Why this was done
To avoid CSS/JS path breakage when deploying under different subpaths.

## Usage
### Build at root path
```powershell
cd frontendv2
npm run build
```

### Build in subpath
```powershell
cd frontendv2
$env:NEXT_PUBLIC_BASE_PATH="/DevApp/forensiq"
npm run build
```

## Note
Do not open `out/index.html` with `file://` to validate absolute routes. Serve `out` over HTTP.
