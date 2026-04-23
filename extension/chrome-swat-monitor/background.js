// Descripcion: extension/chrome-swat-monitor/background.js - codigo del sistema SWAT Protocol Web3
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
  rpcFallbackUrls: [
    "https://rpc.ankr.com/solana",
    "https://solana-api.projectserum.com"
  ],
  pollSeconds: 30,
  enableNotifications: true,
  watchedAddresses: [],
  watchedTokens: []
};

const DEFAULT_STATE = {
  lastRunAt: null,
  lastError: null,
  lastSlot: null,
  lastSeenSignatures: {},
  tokenState: {},
  recentEvents: [],
  unreadAlerts: 0
};

async function getConfig() {
  const { monitorConfig } = await chrome.storage.local.get("monitorConfig");
  return { ...DEFAULT_CONFIG, ...(monitorConfig || {}) };
}

async function getState() {
  const { monitorState } = await chrome.storage.local.get("monitorState");
  return { ...DEFAULT_STATE, ...(monitorState || {}) };
}

async function setState(state) {
  await chrome.storage.local.set({ monitorState: state });
}

async function rpcCall(rpcUrl, method, params = []) {
  const response = await fetch(rpcUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: Date.now(),
      method,
      params
    })
  });
  if (!response.ok) {
    throw new Error(`RPC HTTP ${response.status}: ${response.statusText}`);
  }
  const payload = await response.json();
  if (payload.error) {
    throw new Error(payload.error.message || `RPC error: ${method}`);
  }
  return payload.result;
}

async function rpcCallWithFallback(config, method, params = []) {
  const candidates = [config.rpcUrl, ...(config.rpcFallbackUrls || [])].filter(Boolean);
  const errors = [];
  for (const url of candidates) {
    try {
      return await rpcCall(url, method, params);
    } catch (error) {
      errors.push(`${url} => ${String(error?.message || error)}`);
    }
  }
  throw new Error(`RPC call failed (${method}). Tried: ${errors.join(" | ")}`);
}

function pushEvent(state, message, level = "info") {
  const nextEvent = {
    at: new Date().toISOString(),
    level,
    message
  };
  const recentEvents = [nextEvent, ...(state.recentEvents || [])].slice(0, 30);
  state.recentEvents = recentEvents;
  if (level === "alert" || level === "error") {
    state.unreadAlerts = Number(state.unreadAlerts || 0) + 1;
  }
}

function setBadgeIdle() {
  chrome.action.setBadgeText({ text: "" });
}

function setBadgeRunning() {
  chrome.action.setBadgeText({ text: "..." });
  chrome.action.setBadgeBackgroundColor({ color: "#2563EB" });
}

function setBadgeError() {
  chrome.action.setBadgeText({ text: "ERR" });
  chrome.action.setBadgeBackgroundColor({ color: "#B91C1C" });
}

function setBadgeAlert(count) {
  const value = Math.min(99, Number(count || 0));
  chrome.action.setBadgeText({ text: value > 0 ? String(value) : "" });
  chrome.action.setBadgeBackgroundColor({ color: "#EA580C" });
}

async function notify(config, title, message) {
  if (!config.enableNotifications) return;
  await chrome.notifications.create({
    type: "basic",
    iconUrl: "icon-128.png",
    title,
    message
  });
}

async function checkRpcHealth(config, state) {
  const slot = await rpcCallWithFallback(config, "getSlot");
  if (state.lastSlot !== null && slot <= state.lastSlot) {
    const msg = `RPC health warning: slot stalled (${slot}).`;
    pushEvent(state, msg, "warn");
    await notify(config, "SWAT RPC Alert", msg);
  }
  state.lastSlot = slot;
}

async function checkAddressActivity(config, state) {
  const lastSeenSignatures = { ...(state.lastSeenSignatures || {}) };
  for (const target of config.watchedAddresses) {
    if (!target?.address) continue;
    const result = await rpcCallWithFallback(config, "getSignaturesForAddress", [
      target.address,
      { limit: 1 }
    ]);
    const latest = result?.[0]?.signature || null;
    const previous = lastSeenSignatures[target.address] || null;
    if (latest && previous && latest !== previous) {
      const msg = `${target.type || "address"} ${target.label || target.address} has new activity.`;
      pushEvent(state, msg, "alert");
      await notify(config, "SWAT Activity Alert", msg);
    }
    if (latest) {
      lastSeenSignatures[target.address] = latest;
    }
  }
  state.lastSeenSignatures = lastSeenSignatures;
}

function pickBestPair(pairs) {
  if (!Array.isArray(pairs) || pairs.length === 0) return null;
  return [...pairs].sort((a, b) => {
    const aLiq = Number(a?.liquidity?.usd || 0);
    const bLiq = Number(b?.liquidity?.usd || 0);
    return bLiq - aLiq;
  })[0];
}

async function fetchTokenPriceUsd(tokenAddress) {
  const url = `https://api.dexscreener.com/latest/dex/tokens/${encodeURIComponent(tokenAddress)}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`DexScreener HTTP ${response.status}: ${response.statusText}`);
  }
  const payload = await response.json();
  const pair = pickBestPair(payload?.pairs || []);
  if (!pair) return null;
  return Number(pair.priceUsd || 0);
}

async function checkTokenPrices(config, state) {
  const tokenState = { ...(state.tokenState || {}) };
  for (const token of config.watchedTokens) {
    if (!token?.tokenAddress) continue;
    const price = await fetchTokenPriceUsd(token.tokenAddress);
    if (!price || Number.isNaN(price)) continue;

    const key = token.tokenAddress;
    const prev = tokenState[key]?.lastPriceUsd || null;
    const minChangePct = Number(token.minPriceChangePct || 5);
    if (prev && prev > 0) {
      const pct = ((price - prev) / prev) * 100;
      if (Math.abs(pct) >= minChangePct) {
        const direction = pct > 0 ? "up" : "down";
        const msg = `Token ${token.label || key} moved ${direction} ${pct.toFixed(2)}% (USD ${prev.toFixed(6)} -> ${price.toFixed(6)}).`;
        pushEvent(state, msg, "alert");
        await notify(config, "SWAT Token Alert", msg);
      }
    }

    tokenState[key] = {
      lastPriceUsd: price,
      checkedAt: new Date().toISOString()
    };
  }
  state.tokenState = tokenState;
}

async function runMonitoringCycle() {
  const config = await getConfig();
  const state = await getState();
  setBadgeRunning();

  const cycleErrors = [];
  try {
    await checkRpcHealth(config, state);
  } catch (error) {
    const message = `RPC health error: ${String(error?.message || error)}`;
    cycleErrors.push(message);
    pushEvent(state, message, "error");
  }

  try {
    await checkAddressActivity(config, state);
  } catch (error) {
    const message = `Address activity error: ${String(error?.message || error)}`;
    cycleErrors.push(message);
    pushEvent(state, message, "error");
  }

  try {
    await checkTokenPrices(config, state);
  } catch (error) {
    const message = `Token price error: ${String(error?.message || error)}`;
    cycleErrors.push(message);
    pushEvent(state, message, "error");
  }

  state.lastError = cycleErrors.length > 0 ? cycleErrors.join(" | ") : null;
  state.lastRunAt = new Date().toISOString();
  await setState(state);

  if (cycleErrors.length > 0) {
    setBadgeError();
  } else if (Number(state.unreadAlerts || 0) > 0) {
    setBadgeAlert(state.unreadAlerts);
  } else {
    setBadgeIdle();
  }
}

async function scheduleAlarm(seconds) {
  chrome.alarms.clear("swat-monitor");
  chrome.alarms.create("swat-monitor", { periodInMinutes: Math.max(1, seconds / 60) });
}

chrome.runtime.onInstalled.addListener(async () => {
  const config = await getConfig();
  await chrome.storage.local.set({ monitorConfig: config });
  await chrome.storage.local.set({ monitorState: DEFAULT_STATE });
  await scheduleAlarm(config.pollSeconds);
  setBadgeIdle();
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== "swat-monitor") return;
  await runMonitoringCycle();
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "RUN_NOW") {
    runMonitoringCycle()
      .then(() => sendResponse({ ok: true }))
      .catch((error) => sendResponse({ ok: false, error: String(error?.message || error) }));
    return true;
  }
  if (message?.type === "RELOAD_SCHEDULE") {
    getConfig()
      .then((config) => scheduleAlarm(config.pollSeconds))
      .then(() => sendResponse({ ok: true }))
      .catch((error) => sendResponse({ ok: false, error: String(error?.message || error) }));
    return true;
  }
  if (message?.type === "CLEAR_EVENTS") {
    getState()
      .then(async (state) => {
        state.recentEvents = [];
        state.lastError = null;
        state.unreadAlerts = 0;
        await setState(state);
        setBadgeIdle();
      })
      .then(() => sendResponse({ ok: true }))
      .catch((error) => sendResponse({ ok: false, error: String(error?.message || error) }));
    return true;
  }
  return false;
});
