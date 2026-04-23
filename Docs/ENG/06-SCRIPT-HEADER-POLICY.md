# Mandatory Script Header Policy

This repository requires a standard header in all scripts (`.js`, `.jsx`, `.ts`, `.tsx`, `.mjs`, `.cjs`, `.py`, `.sh`, `.bash`, `.zsh`, `.ps1`).

## Required format

```txt
// Description: <path/file> - SWAT Protocol Web3 system code
// Author: Moises J. Ramos Z.
// Email: moisesiberico@gmail.com
// X: moisesiberico
// IG: moisesiberico
// Telegram: moisesiberico
// Discord: moisesiberico
// LinkedIn: linkedin.com/in/moisesjesusramoszabala
// Creation date: YYYY-MM-DD
// Last modified date: YYYY-MM-DD
// ---------
// Collaborator:
//
```

Note: for shell/python scripts, `#` is used instead of `//`.

## Commands

- Apply or update headers:

```bash
npm run headers:apply
```

- Initial mass setup (creation date = one month ago, last modified date = file mtime):

```bash
npm run headers:apply:first-setup
```

- Validate compliance:

```bash
npm run headers:check
```

- Install Git pre-push hook (when `.git` exists):

```bash
npm run headers:install-hook
```

This hook blocks `git push` when required script headers are missing.
