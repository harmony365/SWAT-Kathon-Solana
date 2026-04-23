// Descripcion: extension/chrome-swat-monitor/options.js - codigo del sistema SWAT Protocol Web3
// Autor: Moises J. Ramos Z.
// Correo: moisesiberico@gmail.com
// X: moisesiberico
// IG: moisesiberico
// Telegram: moisesiberico
// Discord: moisesiberico
// LinkedIn: linkedin.com/in/moisesjesusramoszabala
// Fecha de creacion: 2026-04-23
// Fecha ultima modificacion: 2026-04-23
// ---------
// Colaborador:
//
const DEFAULT_CONFIG = {
  rpcUrl: "https://api.mainnet-beta.solana.com",
  pollSeconds: 30,
  enableNotifications: true,
  watchedAddresses: [],
  watchedTokens: []
};

function serializeAddresses(items) {
  return items
    .map((item) => `${item.label || ""}|${item.type || "wallet"}|${item.address || ""}`)
    .join("\n");
}

function serializeTokens(items) {
  return items
    .map(
      (item) =>
        `${item.label || ""}|${item.tokenAddress || ""}|${Number(item.minPriceChangePct || 5)}`
    )
    .join("\n");
}

function parseAddresses(raw) {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, type, address] = line.split("|").map((v) => (v || "").trim());
      return {
        label,
        type: type || "wallet",
        address
      };
    })
    .filter((item) => item.address);
}

function parseTokens(raw) {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, tokenAddress, minPriceChangePct] = line
        .split("|")
        .map((v) => (v || "").trim());
      return {
        label,
        tokenAddress,
        minPriceChangePct: Number(minPriceChangePct || 5)
      };
    })
    .filter((item) => item.tokenAddress);
}

async function loadOptions() {
  const { monitorConfig } = await chrome.storage.local.get("monitorConfig");
  const config = { ...DEFAULT_CONFIG, ...(monitorConfig || {}) };

  document.getElementById("rpcUrl").value = config.rpcUrl;
  document.getElementById("pollSeconds").value = String(config.pollSeconds);
  document.getElementById("enableNotifications").checked = Boolean(config.enableNotifications);
  document.getElementById("watchedAddresses").value = serializeAddresses(
    config.watchedAddresses || []
  );
  document.getElementById("watchedTokens").value = serializeTokens(config.watchedTokens || []);
}

async function saveOptions() {
  const config = {
    rpcUrl: document.getElementById("rpcUrl").value.trim(),
    pollSeconds: Math.max(30, Number(document.getElementById("pollSeconds").value || 30)),
    enableNotifications: document.getElementById("enableNotifications").checked,
    watchedAddresses: parseAddresses(document.getElementById("watchedAddresses").value),
    watchedTokens: parseTokens(document.getElementById("watchedTokens").value)
  };

  await chrome.storage.local.set({ monitorConfig: config });
  chrome.runtime.sendMessage({ type: "RELOAD_SCHEDULE" });

  const status = document.getElementById("status");
  status.textContent = "Saved.";
  setTimeout(() => {
    status.textContent = "";
  }, 1500);
}

document.getElementById("save").addEventListener("click", saveOptions);
loadOptions();
