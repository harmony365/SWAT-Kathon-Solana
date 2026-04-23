// Descripcion: scripts/install-header-hook.mjs - codigo del sistema SWAT Protocol Web3
// Autor: Moises J. Ramos Z.
// Correo: moisesiberico@gmail.com
// X: moisesiberico
// IG: moisesiberico
// Telegram: moisesiberico
// Discord: moisesiberico
// LinkedIn: linkedin.com/in/moisesjesusramoszabala
// Fecha de creacion: 2026-03-23
// Fecha ultima modificacion: 2026-04-23
// ---------
// Colaborador:
//
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const ROOT = process.cwd();
const gitDir = path.join(ROOT, ".git");
const hooksDir = path.join(ROOT, ".githooks");
const hookPath = path.join(hooksDir, "pre-push");

if (!fs.existsSync(gitDir)) {
  console.log("No se detecto .git en este directorio. Hook no instalado.");
  process.exit(0);
}

if (!fs.existsSync(hooksDir)) {
  fs.mkdirSync(hooksDir, { recursive: true });
}

if (!fs.existsSync(hookPath)) {
  const hookContent = `#!/usr/bin/env sh
npm run headers:check
status=$?
if [ "$status" -ne 0 ]; then
  echo "Push bloqueado: faltan encabezados obligatorios en scripts."
fi
exit "$status"
`;
  fs.writeFileSync(hookPath, hookContent, "utf8");
}

try {
  execSync("git config core.hooksPath .githooks", { stdio: "inherit" });
  console.log("Hook pre-push instalado: .githooks/pre-push");
} catch (err) {
  console.error("No se pudo configurar core.hooksPath.");
  process.exit(1);
}
