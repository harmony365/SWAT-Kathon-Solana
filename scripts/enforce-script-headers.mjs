// Descripcion: scripts/enforce-script-headers.mjs - codigo del sistema SWAT Protocol Web3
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

const MODE_APPLY = process.argv.includes("--apply");
const MODE_CHECK = process.argv.includes("--check");
const MODE_FIRST_SETUP = process.argv.includes("--first-setup");

if (!MODE_APPLY && !MODE_CHECK) {
  console.error("Uso: node scripts/enforce-script-headers.mjs --apply | --check");
  process.exit(1);
}

const TODAY = new Date().toISOString().slice(0, 10);
const ONE_MONTH_AGO = toIsoDate(addMonths(new Date(), -1));
const ROOT = process.cwd();

const IGNORED_DIRS = new Set([
  ".git",
  ".next",
  "node_modules",
  "out",
  "dist",
  "build",
  "coverage",
  ".turbo",
  ".vercel",
]);

const SCRIPT_EXTENSIONS = new Set([
  ".js",
  ".jsx",
  ".ts",
  ".tsx",
  ".mjs",
  ".cjs",
  ".py",
  ".sh",
  ".bash",
  ".zsh",
  ".ps1",
]);

const REQUIRED_VALUES = {
  Autor: "Moises J. Ramos Z.",
  Correo: "moisesiberico@gmail.com",
  X: "moisesiberico",
  IG: "moisesiberico",
  Telegram: "moisesiberico",
  Discord: "moisesiberico",
  LinkedIn: "linkedin.com/in/moisesjesusramoszabala",
};

function isScriptFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return SCRIPT_EXTENSIONS.has(ext);
}

function getCommentPrefix(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (
    ext === ".py" ||
    ext === ".sh" ||
    ext === ".bash" ||
    ext === ".zsh" ||
    ext === ".ps1"
  ) {
    return "#";
  }
  return "//";
}

function addMonths(date, months) {
  const next = new Date(date);
  next.setMonth(next.getMonth() + months);
  return next;
}

function toIsoDate(date) {
  return date.toISOString().slice(0, 10);
}

function walkFiles(dir, acc) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name)) continue;
      walkFiles(full, acc);
      continue;
    }
    if (isScriptFile(full)) acc.push(full);
  }
}

function extractHeaderValues(lines, prefix, maxScan = 70) {
  const values = {};
  const prefRegex = new RegExp(`^\\s*${escapeRegex(prefix)}\\s*(.*)$`);
  for (let i = 0; i < Math.min(lines.length, maxScan); i += 1) {
    const line = lines[i];
    const match = line.match(prefRegex);
    if (!match) continue;
    const content = match[1].trim();
    const idx = content.indexOf(":");
    if (idx === -1) continue;
    const key = content.slice(0, idx).trim();
    const value = content.slice(idx + 1).trim();
    values[key] = value;
  }
  return values;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function detectHeaderRange(lines, prefix) {
  const prefRegex = new RegExp(`^\\s*${escapeRegex(prefix)}\\s*(.*)$`);
  const shebangOffset = lines[0]?.startsWith("#!") ? 1 : 0;
  let start = -1;

  for (let i = shebangOffset; i < Math.min(lines.length, 80); i += 1) {
    const match = lines[i].match(prefRegex);
    if (!match) {
      if (start !== -1) break;
      if (lines[i].trim() === "") continue;
      continue;
    }
    if (match[1].trim().startsWith("Descripcion:")) {
      start = i;
      break;
    }
  }

  if (start === -1) return null;

  let end = start + 1;
  for (let i = start + 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.trim() === "") {
      end = i + 1;
      continue;
    }
    if (prefRegex.test(line)) {
      end = i + 1;
      continue;
    }
    break;
  }
  return { start, end, shebangOffset };
}

function validateDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function buildHeaderLines(prefix, relativePath, existingValues, options = {}) {
  const { creationDateOverride, lastModifiedDate } = options;
  const creationDate = validateDate(existingValues["Fecha de creacion"])
    ? existingValues["Fecha de creacion"]
    : TODAY;
  const effectiveCreationDate = creationDateOverride || creationDate;
  const effectiveLastModified = lastModifiedDate || TODAY;

  return [
    `${prefix} Descripcion: ${relativePath} - codigo del sistema SWAT Protocol Web3`,
    `${prefix} Autor: ${REQUIRED_VALUES.Autor}`,
    `${prefix} Correo: ${REQUIRED_VALUES.Correo}`,
    `${prefix} X: ${REQUIRED_VALUES.X}`,
    `${prefix} IG: ${REQUIRED_VALUES.IG}`,
    `${prefix} Telegram: ${REQUIRED_VALUES.Telegram}`,
    `${prefix} Discord: ${REQUIRED_VALUES.Discord}`,
    `${prefix} LinkedIn: ${REQUIRED_VALUES.LinkedIn}`,
    `${prefix} Fecha de creacion: ${effectiveCreationDate}`,
    `${prefix} Fecha ultima modificacion: ${effectiveLastModified}`,
    `${prefix} ---------`,
    `${prefix} Colaborador:`,
    `${prefix}`,
  ];
}

function applyHeader(filePath) {
  const relativePath = path.relative(ROOT, filePath).replace(/\\/g, "/");
  const prefix = getCommentPrefix(filePath);
  const fileStats = fs.statSync(filePath);
  const fileLastModifiedDate = toIsoDate(fileStats.mtime);
  const original = fs.readFileSync(filePath, "utf8");
  const normalized = original.replace(/\r\n/g, "\n");
  const lines = normalized.split("\n");
  const range = detectHeaderRange(lines, prefix);
  const existingValues = extractHeaderValues(lines, prefix);
  const headerLines = buildHeaderLines(prefix, relativePath, existingValues, {
    creationDateOverride: MODE_FIRST_SETUP ? ONE_MONTH_AGO : undefined,
    lastModifiedDate: MODE_FIRST_SETUP ? fileLastModifiedDate : TODAY,
  });

  let nextLines;
  if (range) {
    nextLines = [
      ...lines.slice(0, range.start),
      ...headerLines,
      ...lines.slice(range.end),
    ];
  } else {
    const shebangOffset = lines[0]?.startsWith("#!") ? 1 : 0;
    nextLines = [
      ...lines.slice(0, shebangOffset),
      ...headerLines,
      ...lines.slice(shebangOffset),
    ];
  }

  const next = nextLines.join("\n").replace(/\n+$/g, "\n");
  if (next !== normalized) {
    fs.writeFileSync(filePath, next, "utf8");
    return true;
  }
  return false;
}

function checkHeader(filePath) {
  const prefix = getCommentPrefix(filePath);
  const raw = fs.readFileSync(filePath, "utf8").replace(/\r\n/g, "\n");
  const lines = raw.split("\n");
  const values = extractHeaderValues(lines, prefix);
  const errors = [];

  if (!values.Descripcion) errors.push("Falta 'Descripcion'");
  for (const [key, expected] of Object.entries(REQUIRED_VALUES)) {
    if (!values[key]) {
      errors.push(`Falta '${key}'`);
      continue;
    }
    if (values[key] !== expected) {
      errors.push(`'${key}' invalido (esperado: ${expected})`);
    }
  }

  if (!values["Fecha de creacion"]) {
    errors.push("Falta 'Fecha de creacion'");
  } else if (!validateDate(values["Fecha de creacion"])) {
    errors.push("'Fecha de creacion' debe ser YYYY-MM-DD");
  }

  if (!values["Fecha ultima modificacion"]) {
    errors.push("Falta 'Fecha ultima modificacion'");
  } else if (!validateDate(values["Fecha ultima modificacion"])) {
    errors.push("'Fecha ultima modificacion' debe ser YYYY-MM-DD");
  }

  if (!("Colaborador" in values)) {
    errors.push("Falta 'Colaborador'");
  }

  return errors;
}

const files = [];
walkFiles(ROOT, files);

if (MODE_APPLY) {
  let changed = 0;
  for (const file of files) {
    if (applyHeader(file)) changed += 1;
  }
  console.log(`Headers aplicados/actualizados en ${changed} archivo(s).`);
}

if (MODE_CHECK) {
  const allErrors = [];
  for (const file of files) {
    const relativePath = path.relative(ROOT, file).replace(/\\/g, "/");
    const errors = checkHeader(file);
    if (errors.length > 0) {
      allErrors.push({ relativePath, errors });
    }
  }

  if (allErrors.length > 0) {
    console.error("Se detectaron scripts sin encabezado obligatorio:");
    for (const { relativePath, errors } of allErrors) {
      console.error(`- ${relativePath}`);
      for (const err of errors) console.error(`  - ${err}`);
    }
    process.exit(1);
  }
  console.log("Todos los scripts cumplen el encabezado obligatorio.");
}
