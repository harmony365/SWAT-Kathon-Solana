// Descripcion: extension/chrome-swat-monitor/popup.js - codigo del sistema SWAT Protocol Web3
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
function formatDate(iso) {
  if (!iso) return "-";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

async function loadData() {
  const { monitorConfig, monitorState } = await chrome.storage.local.get([
    "monitorConfig",
    "monitorState"
  ]);

  const config = monitorConfig || {};
  const state = monitorState || {};

  const watchCount =
    (config.watchedAddresses?.length || 0) + (config.watchedTokens?.length || 0);
  document.getElementById("watchCount").textContent = String(watchCount);
  document.getElementById("lastRunAt").textContent = formatDate(state.lastRunAt);
  document.getElementById("lastError").textContent = state.lastError || "None";

  const eventsList = document.getElementById("events");
  eventsList.innerHTML = "";
  const events = state.recentEvents || [];
  if (events.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No events yet.";
    eventsList.appendChild(li);
  } else {
    for (const event of events.slice(0, 10)) {
      const li = document.createElement("li");
      li.textContent = `[${formatDate(event.at)}] ${event.message}`;
      eventsList.appendChild(li);
    }
  }
}

document.getElementById("runNow").addEventListener("click", () => {
  chrome.runtime.sendMessage({ type: "RUN_NOW" }, () => {
    loadData();
  });
});

document.getElementById("clearEvents").addEventListener("click", () => {
  chrome.runtime.sendMessage({ type: "CLEAR_EVENTS" }, () => {
    loadData();
  });
});

document.getElementById("openOptions").addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});

loadData();
