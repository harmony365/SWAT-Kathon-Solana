# Politica de encabezado obligatorio en scripts

Este repositorio exige un encabezado estandar en todos los scripts (`.js`, `.jsx`, `.ts`, `.tsx`, `.mjs`, `.cjs`, `.py`, `.sh`, `.bash`, `.zsh`, `.ps1`).

## Formato obligatorio

```txt
// Descripcion: <ruta/archivo> - codigo del sistema SWAT Protocol Web3
// Autor: Moises J. Ramos Z.
// Correo: moisesiberico@gmail.com
// X: moisesiberico
// IG: moisesiberico
// Telegram: moisesiberico
// Discord: moisesiberico
// LinkedIn: linkedin.com/in/moisesjesusramoszabala
// Fecha de creacion: YYYY-MM-DD
// Fecha ultima modificacion: YYYY-MM-DD
// ---------
// Colaborador:
//
```

Nota: en scripts tipo shell/python se usa `#` en lugar de `//`.

## Comandos

- Aplicar o actualizar encabezados:

```bash
npm run headers:apply
```

- Primer seteo masivo (creacion = hace 1 mes, ultima modificacion = mtime del archivo):

```bash
npm run headers:apply:first-setup
```

- Validar cumplimiento:

```bash
npm run headers:check
```

- Instalar hook de Git pre-push (cuando exista `.git`):

```bash
npm run headers:install-hook
```

Este hook bloquea `git push` si falta el encabezado obligatorio.
