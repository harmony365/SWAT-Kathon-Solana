// Descripcion: components/RaydiumPoolMonitor.tsx - codigo del sistema SWAT Protocol Web3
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
"use client";
// @ts-nocheck
import { useState, useEffect, useRef, useCallback } from "react";

// ─── Constants ─────────────────────────────────────────────────────────────
const RISK_SIGNALS = {
  SANDWICH_ATTACK:    { label: "Sandwich Attack",       color: "#ff2055", icon: "🥪", weight: 9 },
  FLASH_DRAIN:        { label: "Flash Drain",           color: "#ff2055", icon: "⚡", weight: 10 },
  WHALE_ENTRY:        { label: "Whale Entry",           color: "#f59e0b", icon: "🐋", weight: 5 },
  WHALE_EXIT:         { label: "Whale Exit",            color: "#ff6600", icon: "🚨", weight: 7 },
  RUG_SIGNAL:         { label: "Rug Signal",            color: "#ff2055", icon: "🔴", weight: 10 },
  CONCENTRATED_LP:    { label: "LP Concentration",      color: "#a855f7", icon: "🎯", weight: 6 },
  VOLUME_ANOMALY:     { label: "Volume Anomaly",        color: "#f59e0b", icon: "📊", weight: 5 },
  WASH_TRADING:       { label: "Wash Trading",          color: "#ff6600", icon: "🔄", weight: 8 },
  FRONT_RUNNING:      { label: "Front Running",         color: "#ff6600", icon: "⚡", weight: 7 },
  LIQUIDITY_SPOOF:    { label: "Liquidity Spoof",       color: "#ff2055", icon: "👻", weight: 9 },
  NORMAL_ADD:         { label: "Add Liquidity",         color: "#00d4aa", icon: "➕", weight: 0 },
  NORMAL_REMOVE:      { label: "Remove Liquidity",      color: "#64748b", icon: "➖", weight: 0 },
  NORMAL_SWAP:        { label: "Swap",                  color: "#00d4ff", icon: "↔",  weight: 0 },
};

const KNOWN_WALLETS = [
  "3xMsP...Whale01", "7kLpR...Whale02", "BvRd9...Whale03",
  "AhTx2...LP01",    "9qWm4...LP02",    "Fp2xK...LP03",
  "CbR8n...Bot01",   "Dz5vT...Bot02",   "Eq3jH...Bot03",
  "5xot9...Arb01",   "vines...Retail01","mK9pL...Retail02",
];

const POOLS = [
  { id: "RAY-USDC", token0: "RAY",  token1: "USDC", tvl: 4820000, vol24h: 1240000, fee: 0.25 },
  { id: "SOL-USDC", token0: "SOL",  token1: "USDC", tvl: 18500000,vol24h: 7800000, fee: 0.25 },
  { id: "mSOL-SOL", token0: "mSOL", token1: "SOL",  tvl: 9200000, vol24h: 2100000, fee: 0.05 },
  { id: "RAY-SOL",  token0: "RAY",  token1: "SOL",  tvl: 2100000, vol24h: 890000,  fee: 0.25 },
];

// ─── Mock engine ────────────────────────────────────────────────────────────
let txCounter = 1000;

const roll = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rand = (min, max) => Math.random() * (max - min) + min;
const fmt  = (n) => n >= 1e6 ? `$${(n/1e6).toFixed(2)}M` : n >= 1e3 ? `$${(n/1e3).toFixed(1)}K` : `$${n.toFixed(2)}`;

function generateTx(pool) {
  const r = Math.random();
  let type, amount, signal, risk;

  if (r < 0.02) {
    // Rug signal: large LP remove
    type = "REMOVE"; amount = rand(pool.tvl * 0.08, pool.tvl * 0.22);
    signal = "RUG_SIGNAL"; risk = 10;
  } else if (r < 0.05) {
    // Sandwich attack: 3 sequential txs (we emit as one event)
    type = "SWAP"; amount = rand(50000, 400000);
    signal = "SANDWICH_ATTACK"; risk = 9;
  } else if (r < 0.08) {
    // Wash trading
    type = "SWAP"; amount = rand(10000, 80000);
    signal = "WASH_TRADING"; risk = 8;
  } else if (r < 0.11) {
    // Flash drain
    type = "REMOVE"; amount = rand(pool.tvl * 0.04, pool.tvl * 0.12);
    signal = "FLASH_DRAIN"; risk = 10;
  } else if (r < 0.14) {
    // Front running
    type = "SWAP"; amount = rand(20000, 150000);
    signal = "FRONT_RUNNING"; risk = 7;
  } else if (r < 0.17) {
    // Liquidity spoof
    type = "ADD"; amount = rand(pool.tvl * 0.05, pool.tvl * 0.15);
    signal = "LIQUIDITY_SPOOF"; risk = 9;
  } else if (r < 0.21) {
    // Whale entry
    type = "ADD"; amount = rand(200000, 1200000);
    signal = "WHALE_ENTRY"; risk = 5;
  } else if (r < 0.25) {
    // Whale exit
    type = "REMOVE"; amount = rand(150000, 900000);
    signal = "WHALE_EXIT"; risk = 7;
  } else if (r < 0.30) {
    // Volume anomaly
    type = "SWAP"; amount = rand(500000, 2000000);
    signal = "VOLUME_ANOMALY"; risk = 5;
  } else if (r < 0.35) {
    // Concentrated LP
    type = "ADD"; amount = rand(50000, 300000);
    signal = "CONCENTRATED_LP"; risk = 6;
  } else if (r < 0.55) {
    // Normal swap
    type = "SWAP"; amount = rand(200, 15000);
    signal = "NORMAL_SWAP"; risk = 0;
  } else if (r < 0.72) {
    type = "SWAP"; amount = rand(50, 5000);
    signal = "NORMAL_SWAP"; risk = 0;
  } else if (r < 0.86) {
    type = "ADD"; amount = rand(1000, 30000);
    signal = "NORMAL_ADD"; risk = 0;
  } else {
    type = "REMOVE"; amount = rand(500, 20000);
    signal = "NORMAL_REMOVE"; risk = 0;
  }

  const wallet = signal.startsWith("NORMAL")
    ? roll(KNOWN_WALLETS.slice(9))
    : roll(KNOWN_WALLETS.slice(0, 6));

  const priceImpact = type === "SWAP" ? (amount / pool.tvl) * 100 : 0;

  return {
    id: `tx${txCounter++}-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 5)}`,
    ts: Date.now(),
    pool: pool.id,
    type,
    signal,
    risk,
    amount,
    wallet,
    priceImpact,
    slot: Math.floor(rand(290000000, 290999999)),
    sig: Math.random().toString(36).slice(2, 10).toUpperCase() + "..." + Math.random().toString(36).slice(2, 6).toUpperCase(),
    details: buildDetails(signal, amount, pool, priceImpact),
  };
}

function buildDetails(signal, amount, pool, impact) {
  const map = {
    SANDWICH_ATTACK:  `Front-run + back-run detected. Victim slippage est. ${(impact * 1.8).toFixed(2)}%`,
    FLASH_DRAIN:      `${((amount / pool.tvl) * 100).toFixed(1)}% of pool TVL removed in single tx`,
    WHALE_ENTRY:      `Large LP position opened. Pool share: ${((amount / pool.tvl)*100).toFixed(1)}%`,
    WHALE_EXIT:       `Large LP position closed. TVL impact: -${((amount / pool.tvl)*100).toFixed(1)}%`,
    RUG_SIGNAL:       `Creator wallet removing ${((amount / pool.tvl)*100).toFixed(0)}% liquidity. HIGH RISK`,
    CONCENTRATED_LP:  `Single wallet controls >40% of pool liquidity`,
    VOLUME_ANOMALY:   `Volume ${(amount/pool.vol24h*100).toFixed(0)}x above hourly average`,
    WASH_TRADING:     `Circular flow detected: same wallet buy/sell within 3 blocks`,
    FRONT_RUNNING:    `Pending tx detected & sandwiched. MEV bot active`,
    LIQUIDITY_SPOOF:  `LP added then removed within 2 blocks. Ghost liquidity`,
    NORMAL_ADD:       `Standard liquidity provision`,
    NORMAL_REMOVE:    `Standard liquidity removal`,
    NORMAL_SWAP:      `Regular swap, price impact ${impact.toFixed(3)}%`,
  };
  return map[signal] || "";
}

// ─── Pool Sparkline (SVG) ──────────────────────────────────────────────────
function Sparkline({ data, color, height = 40, width = 120 }) {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data), max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / range) * height;
    return `${x},${y}`;
  }).join(" ");
  const areaPath = `M0,${height} L${pts.split(" ").join(" L")} L${width},${height} Z`;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} preserveAspectRatio="none" style={{ display: "block", marginTop: "8px" }}>
      <defs>
        <linearGradient id={`sg${color.replace("#","")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.4" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#sg${color.replace("#","")})`} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ─── Risk Meter ────────────────────────────────────────────────────────────
function RiskMeter({ score }) {
  const color = score >= 80 ? "#ff2055" : score >= 60 ? "#ff6600" : score >= 40 ? "#f59e0b" : "#00d4aa";
  const label = score >= 80 ? "CRITICAL" : score >= 60 ? "HIGH" : score >= 40 ? "MEDIUM" : "LOW";
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, color: "#475569" }}>
        <span>POOL RISK</span>
        <span style={{ color, fontWeight: "bold" }}>{label}</span>
      </div>
      <div style={{ height: 6, background: "#0f172a", borderRadius: 3, overflow: "hidden" }}>
        <div style={{
          width: `${score}%`, height: "100%",
          background: `linear-gradient(90deg, #00d4aa, ${color})`,
          borderRadius: 3, transition: "width 0.8s ease",
          boxShadow: `0 0 8px ${color}`,
        }} />
      </div>
      <div style={{ fontSize: 11, color, fontWeight: "bold", textAlign: "right" }}>{score}/100</div>
    </div>
  );
}

// ─── Signal Tag ────────────────────────────────────────────────────────────
function SignalTag({ signal }) {
  const s = RISK_SIGNALS[signal];
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      padding: "2px 8px", borderRadius: 4, fontSize: 9, fontWeight: "bold",
      letterSpacing: 0.5,
      background: s.color + "18",
      border: `1px solid ${s.color}44`,
      color: s.color,
      whiteSpace: "nowrap",
    }}>
      {s.icon} {s.label.toUpperCase()}
    </span>
  );
}

// ─── TX Row ────────────────────────────────────────────────────────────────
function TxRow({ tx, isNew }) {
  const [expanded, setExpanded] = useState(false);
  const s = RISK_SIGNALS[tx.signal];
  const typeColor = tx.type === "ADD" ? "#00d4aa" : tx.type === "REMOVE" ? "#ff6600" : "#00d4ff";

  return (
    <div
      onClick={() => setExpanded(e => !e)}
      style={{
        borderBottom: "1px solid rgba(255,255,255,0.04)",
        background: isNew
          ? `${s.color}10`
          : tx.risk >= 7 ? "rgba(255,32,85,0.04)" : "transparent",
        cursor: "pointer",
        transition: "background 0.4s",
        animation: isNew ? "slideIn 0.3s ease" : "none",
      }}
    >
      <div style={{ display: "grid", gridTemplateColumns: "80px 90px 90px 1fr 110px 90px", gap: 8, padding: "10px 16px", alignItems: "center", fontSize: 11 }}>
        {/* Time */}
        <span style={{ color: "#475569", fontFamily: "monospace", fontSize: 9 }}>
          {new Date(tx.ts).toLocaleTimeString("en", { hour12: false })}
        </span>
        {/* Type */}
        <span style={{ color: typeColor, fontWeight: "bold", letterSpacing: 1, fontSize: 10 }}>
          {tx.type === "ADD" ? "➕ ADD" : tx.type === "REMOVE" ? "➖ REMOVE" : "↔ SWAP"}
        </span>
        {/* Pool */}
        <span style={{ color: "#a855f7", fontSize: 10 }}>{tx.pool}</span>
        {/* Wallet */}
        <span style={{ color: "#64748b", fontFamily: "monospace", fontSize: 9 }}>{tx.wallet}</span>
        {/* Amount */}
        <span style={{ color: "#e2e8f0", textAlign: "right" }}>{fmt(tx.amount)}</span>
        {/* Signal */}
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <SignalTag signal={tx.signal} />
        </div>
      </div>
      {expanded && (
        <div style={{
          padding: "8px 16px 12px 24px",
          background: "rgba(0,0,0,0.3)",
          fontSize: 10, color: "#64748b",
          display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8,
        }}>
          <span>📌 Slot: <span style={{ color: "#94a3b8" }}>{tx.slot.toLocaleString()}</span></span>
          <span>🔗 Sig: <span style={{ color: "#00d4ff" }}>{tx.sig}</span></span>
          {tx.priceImpact > 0 && <span>📉 Impact: <span style={{ color: tx.priceImpact > 1 ? "#ff6600" : "#94a3b8" }}>{tx.priceImpact.toFixed(3)}%</span></span>}
          <div style={{ gridColumn: "1 / -1", color: s.color, marginTop: 4 }}>
            ⚠ {tx.details}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Pool Stat Card ────────────────────────────────────────────────────────
function PoolCard({ pool, active, onClick, riskScore, recentAlerts }) {
  const borderColor = riskScore >= 80 ? "#ff2055" : riskScore >= 60 ? "#ff6600" : riskScore >= 40 ? "#f59e0b" : "#00d4aa";
  return (
    <div onClick={onClick} style={{
      background: active ? "rgba(168,85,247,0.1)" : "rgba(255,255,255,0.02)",
      border: `1px solid ${active ? "#a855f7" : borderColor + "44"}`,
      borderRadius: 10, padding: "14px 16px", cursor: "pointer",
      transition: "all 0.2s",
      boxShadow: active ? "0 0 20px rgba(168,85,247,0.2)" : "none",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: "bold", color: "#e2e8f0" }}>{pool.id}</div>
          <div style={{ fontSize: 9, color: "#475569", marginTop: 2 }}>FEE {pool.fee}% · RAYDIUM AMM</div>
        </div>
        <div style={{
          background: borderColor + "22", border: `1px solid ${borderColor}44`,
          borderRadius: 4, padding: "2px 7px", fontSize: 9, color: borderColor, fontWeight: "bold",
        }}>
          {riskScore >= 80 ? "CRITICAL" : riskScore >= 60 ? "HIGH" : riskScore >= 40 ? "MED" : "LOW"}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
        <div>
          <div style={{ fontSize: 8, color: "#475569" }}>TVL</div>
          <div style={{ fontSize: 12, color: "#00d4aa" }}>{fmt(pool.tvl)}</div>
        </div>
        <div>
          <div style={{ fontSize: 8, color: "#475569" }}>VOL 24H</div>
          <div style={{ fontSize: 12, color: "#00d4ff" }}>{fmt(pool.vol24h)}</div>
        </div>
      </div>
      {recentAlerts > 0 && (
        <div style={{ marginTop: 8, fontSize: 9, color: "#ff6600" }}>
          ⚠ {recentAlerts} alert{recentAlerts > 1 ? "s" : ""} last 60s
        </div>
      )}
    </div>
  );
}

// ─── Alert Banner ──────────────────────────────────────────────────────────
function AlertBanner({ tx, onDismiss }) {
  const s = RISK_SIGNALS[tx.signal];
  return (
    <div style={{
      background: `linear-gradient(90deg, ${s.color}22, transparent)`,
      border: `1px solid ${s.color}55`,
      borderLeft: `3px solid ${s.color}`,
      borderRadius: 8, padding: "10px 16px",
      display: "flex", justifyContent: "space-between", alignItems: "center",
      animation: "slideDown 0.3s ease",
      marginBottom: 8,
    }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <span style={{ fontSize: 18 }}>{s.icon}</span>
        <div>
          <div style={{ fontSize: 11, color: s.color, fontWeight: "bold" }}>{s.label.toUpperCase()} — {tx.pool}</div>
          <div style={{ fontSize: 10, color: "#64748b", marginTop: 2 }}>{tx.details}</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <span style={{ fontSize: 11, color: "#e2e8f0" }}>{fmt(tx.amount)}</span>
        <button onClick={onDismiss} style={{ background: "none", border: "none", color: "#475569", cursor: "pointer", fontSize: 14 }}>✕</button>
      </div>
    </div>
  );
}

// ─── Signal Summary Bar ────────────────────────────────────────────────────
function SignalSummary({ txList }) {
  const counts = {};
  txList.forEach(tx => {
    if (tx.risk > 0) counts[tx.signal] = (counts[tx.signal] || 0) + 1;
  });
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6);
  if (!sorted.length) return null;
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      {sorted.map(([sig, cnt]) => {
        const s = RISK_SIGNALS[sig];
        return (
          <div key={sig} style={{
            display: "flex", alignItems: "center", gap: 6,
            background: s.color + "15", border: `1px solid ${s.color}33`,
            borderRadius: 6, padding: "5px 10px",
          }}>
            <span style={{ fontSize: 13 }}>{s.icon}</span>
            <span style={{ fontSize: 9, color: s.color }}>{s.label}</span>
            <span style={{
              background: s.color + "33", borderRadius: "50%",
              width: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 9, color: s.color, fontWeight: "bold",
            }}>{cnt}</span>
          </div>
        );
      })}
    </div>
  );
}

// ─── Main App ──────────────────────────────────────────────────────────────
export default function RaydiumPoolMonitor({ onBack }) {
  const [selectedPool, setSelectedPool] = useState(POOLS[0]);
  const [txFeed, setTxFeed] = useState([]);
  const [newTxIds, setNewTxIds] = useState(new Set());
  const [alerts, setAlerts] = useState([]);
  const [running, setRunning] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [poolRisks, setPoolRisks] = useState({});
  const [poolAlerts, setPoolAlerts] = useState({});
  const [tvlHistory, setTvlHistory] = useState({});
  const [volHistory, setVolHistory] = useState({});
  const [totalScanned, setTotalScanned] = useState(0);
  const intervalRef = useRef(null);
  const feedRef = useRef(null);

  // Init history
  useEffect(() => {
    const hist = {};
    const vhist = {};
    POOLS.forEach(p => {
      hist[p.id] = Array.from({ length: 20 }, (_, i) => p.tvl * (0.9 + Math.random() * 0.2));
      vhist[p.id] = Array.from({ length: 20 }, (_, i) => p.vol24h * (0.7 + Math.random() * 0.6));
    });
    setTvlHistory(hist);
    setVolHistory(vhist);
    setPoolRisks(Object.fromEntries(POOLS.map(p => [p.id, Math.floor(Math.random() * 30)])));
    setPoolAlerts(Object.fromEntries(POOLS.map(p => [p.id, 0])));
  }, []);

  const emitTx = useCallback(() => {
    const pool = Math.random() > 0.6 ? selectedPool : roll(POOLS);
    const tx = generateTx(pool);
    setTotalScanned(c => c + 1);

    setTxFeed(prev => {
      const next = [tx, ...prev].slice(0, 200);
      return next;
    });
    setNewTxIds(prev => {
      const next = new Set(prev);
      next.add(tx.id);
      setTimeout(() => setNewTxIds(s => { const n = new Set(s); n.delete(tx.id); return n; }), 1200);
      return next;
    });

    // Update pool risk score
    if (tx.risk > 0) {
      setPoolRisks(prev => ({
        ...prev,
        [tx.pool]: Math.min(100, (prev[tx.pool] || 0) + tx.risk * 0.8),
      }));
      setPoolAlerts(prev => ({ ...prev, [tx.pool]: (prev[tx.pool] || 0) + 1 }));

      // High-risk alert
      if (tx.risk >= 7) {
        setAlerts(prev => [tx, ...prev].slice(0, 5));
      }
    }

    // Decay risk over time
    if (Math.random() > 0.8) {
      setPoolRisks(prev => Object.fromEntries(
        Object.entries(prev).map(([k, v]) => [k, Math.max(0, v - 1)])
      ));
    }

    // Update sparklines
    setTvlHistory(prev => {
      const cur = prev[tx.pool] || [];
      const delta = tx.type === "ADD" ? tx.amount * 0.001 : tx.type === "REMOVE" ? -tx.amount * 0.001 : 0;
      const last = cur[cur.length - 1] || selectedPool.tvl;
      return { ...prev, [tx.pool]: [...cur.slice(-19), last + delta] };
    });
    setVolHistory(prev => {
      const cur = prev[tx.pool] || [];
      const last = cur[cur.length - 1] || selectedPool.vol24h;
      return { ...prev, [tx.pool]: [...cur.slice(-19), last + tx.amount * 0.01] };
    });
  }, [selectedPool]);

  useEffect(() => {
    if (!running) { clearInterval(intervalRef.current); return; }
    intervalRef.current = setInterval(emitTx, 600 + Math.random() * 800);
    return () => clearInterval(intervalRef.current);
  }, [running, emitTx]);

  // Reset pool alerts every 60s
  useEffect(() => {
    const t = setInterval(() => setPoolAlerts(Object.fromEntries(POOLS.map(p => [p.id, 0]))), 60000);
    return () => clearInterval(t);
  }, []);

  const filteredTxs = txFeed.filter(tx => {
    if (filter === "ALL") return tx.pool === selectedPool.id;
    if (filter === "ALERTS") return tx.pool === selectedPool.id && tx.risk >= 7;
    if (filter === "WHALES") return tx.pool === selectedPool.id && ["WHALE_ENTRY","WHALE_EXIT"].includes(tx.signal);
    if (filter === "SUSPICIOUS") return tx.pool === selectedPool.id && tx.risk > 0 && !["WHALE_ENTRY","WHALE_EXIT"].includes(tx.signal);
    return tx.pool === selectedPool.id;
  });

  const poolRisk = Math.round(poolRisks[selectedPool.id] || 0);

  return (
    <div style={{
      minHeight: "100vh",
      background: "#030712",
      backgroundImage: `
        radial-gradient(ellipse at 10% 10%, rgba(168,85,247,0.12) 0%, transparent 45%),
        radial-gradient(ellipse at 90% 90%, rgba(0,212,170,0.07) 0%, transparent 45%),
        repeating-linear-gradient(0deg, transparent, transparent 40px, rgba(255,255,255,0.008) 40px, rgba(255,255,255,0.008) 41px),
        repeating-linear-gradient(90deg, transparent, transparent 40px, rgba(255,255,255,0.008) 40px, rgba(255,255,255,0.008) 41px)
      `,
      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
      color: "#e2e8f0",
    }}>
      <style>{`
        @keyframes slideIn { from { opacity:0; transform:translateX(-10px); } to { opacity:1; transform:translateX(0); } }
        @keyframes slideDown { from { opacity:0; transform:translateY(-8px); } to { opacity:1; transform:translateY(0); } }
        @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.4; } }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #0a0f1a; }
        ::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 2px; }
      `}</style>

      {/* Header */}
      <div style={{
        padding: "14px 24px",
        borderBottom: "1px solid rgba(168,85,247,0.15)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "rgba(3,7,18,0.9)", backdropFilter: "blur(12px)",
        position: "sticky", top: 0, zIndex: 200,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button 
            onClick={onBack}
            style={{
              background: "transparent", border: "1px solid rgba(168,85,247,0.3)", borderRadius: "4px",
              color: "#a855f7", padding: "6px 12px", cursor: "pointer", marginRight: "16px",
              fontSize: "12px", fontFamily: "monospace"
            }}
          >
            ⟵ VOLVER
          </button>
          <div style={{ fontSize: 22, color: "#a855f7" }}>◈</div>
          <div>
            <div style={{ fontSize: 14, fontWeight: "bold", letterSpacing: 1 }}>RAYDIUM POOL MONITOR</div>
            <div style={{ fontSize: 8, color: "#475569", letterSpacing: 3 }}>MANIPULATION DETECTION ENGINE · LIVE</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
          <span style={{ fontSize: 10, color: "#475569" }}>TXS SCANNED: <span style={{ color: "#00d4ff" }}>{totalScanned.toLocaleString()}</span></span>
          <span style={{ fontSize: 10, color: "#475569" }}>POOL RISK: <span style={{ color: poolRisk >= 80 ? "#ff2055" : poolRisk >= 60 ? "#ff6600" : "#00d4aa" }}>{poolRisk}/100</span></span>
          <button onClick={() => setRunning(r => !r)} style={{
            padding: "6px 16px",
            background: running ? "rgba(255,32,85,0.15)" : "rgba(0,212,170,0.15)",
            border: `1px solid ${running ? "#ff205544" : "#00d4aa44"}`,
            borderRadius: 6, color: running ? "#ff2055" : "#00d4aa",
            fontSize: 10, fontFamily: "monospace", cursor: "pointer", letterSpacing: 1,
          }}>
            {running ? "⏸ PAUSE" : "▶ RESUME"}
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 0, height: "calc(100vh - 57px)" }}>

        {/* Sidebar: Pool selector */}
        <div style={{
          borderRight: "1px solid rgba(255,255,255,0.05)",
          padding: 16, overflowY: "auto",
          background: "rgba(0,0,0,0.2)",
          display: "flex", flexDirection: "column", gap: 10,
        }}>
          <div style={{ fontSize: 9, color: "#475569", letterSpacing: 2, marginBottom: 4 }}>RAYDIUM POOLS</div>
          {POOLS.map(p => (
            <PoolCard
              key={p.id} pool={p}
              active={selectedPool.id === p.id}
              onClick={() => setSelectedPool(p)}
              riskScore={Math.round(poolRisks[p.id] || 0)}
              recentAlerts={poolAlerts[p.id] || 0}
            />
          ))}

          {/* TVL Sparkline */}
          <div style={{ marginTop: 16, padding: 14, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 10 }}>
            <div style={{ fontSize: 9, color: "#475569", letterSpacing: 1, marginBottom: 8 }}>TVL TREND · {selectedPool.id}</div>
            <Sparkline data={tvlHistory[selectedPool.id]} color="#00d4aa" width={220} height={50} />
            <div style={{ fontSize: 9, color: "#64748b", marginTop: 6 }}>VOLUME TREND</div>
            <Sparkline data={volHistory[selectedPool.id]} color="#00d4ff" width={220} height={50} />
          </div>

          {/* Risk meter */}
          <div style={{ padding: 14, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 10 }}>
            <RiskMeter score={poolRisk} />
          </div>

          {/* Legend */}
          <div style={{ padding: 14, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 10 }}>
            <div style={{ fontSize: 9, color: "#475569", letterSpacing: 1, marginBottom: 10 }}>SIGNAL LEGEND</div>
            {Object.entries(RISK_SIGNALS).filter(([,s]) => s.weight > 0).slice(0, 8).map(([key, s]) => (
              <div key={key} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                <span style={{ fontSize: 12 }}>{s.icon}</span>
                <span style={{ fontSize: 9, color: s.color, flex: 1 }}>{s.label}</span>
                <div style={{ display: "flex", gap: 2 }}>
                  {Array.from({ length: 5 }, (_, i) => (
                    <div key={i} style={{ width: 4, height: 8, borderRadius: 1, background: i < Math.round(s.weight / 2) ? s.color : "#1e293b" }} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Main content */}
        <div style={{ display: "flex", flexDirection: "column", overflow: "hidden" }}>

          {/* Alert banners */}
          {alerts.length > 0 && (
            <div style={{ padding: "12px 16px", background: "rgba(0,0,0,0.4)", borderBottom: "1px solid rgba(255,255,255,0.05)", maxHeight: 160, overflowY: "auto" }}>
              {alerts.map((a, i) => (
                <AlertBanner key={a.id} tx={a} onDismiss={() => setAlerts(prev => prev.filter((_, j) => j !== i))} />
              ))}
            </div>
          )}

          {/* Controls */}
          <div style={{
            padding: "12px 16px",
            borderBottom: "1px solid rgba(255,255,255,0.05)",
            display: "flex", alignItems: "center", justifyContent: "space-between",
            flexWrap: "wrap", gap: 10,
          }}>
            <div style={{ display: "flex", gap: 6 }}>
              {["ALL", "ALERTS", "WHALES", "SUSPICIOUS"].map(f => (
                <button key={f} onClick={() => setFilter(f)} style={{
                  padding: "5px 12px",
                  background: filter === f ? "rgba(168,85,247,0.2)" : "transparent",
                  border: `1px solid ${filter === f ? "#a855f7" : "#1e293b"}`,
                  borderRadius: 5, color: filter === f ? "#a855f7" : "#475569",
                  fontSize: 9, fontFamily: "monospace", cursor: "pointer", letterSpacing: 1,
                }}>
                  {f}
                  {f === "ALERTS" && alerts.length > 0 && (
                    <span style={{ marginLeft: 6, background: "#ff2055", color: "#fff", borderRadius: "50%", padding: "0 4px", fontSize: 8 }}>{alerts.length}</span>
                  )}
                </button>
              ))}
            </div>
            <SignalSummary txList={txFeed.filter(t => t.pool === selectedPool.id).slice(0, 50)} />
          </div>

          {/* Table header */}
          <div style={{
            display: "grid", gridTemplateColumns: "80px 90px 90px 1fr 110px 90px",
            gap: 8, padding: "8px 16px",
            background: "rgba(0,0,0,0.4)",
            borderBottom: "1px solid rgba(255,255,255,0.04)",
            fontSize: 9, color: "#334155", letterSpacing: 1,
          }}>
            <span>TIME</span><span>TYPE</span><span>POOL</span><span>WALLET</span><span style={{ textAlign: "right" }}>AMOUNT</span><span style={{ textAlign: "right" }}>SIGNAL</span>
          </div>

          {/* Feed */}
          <div ref={feedRef} style={{ flex: 1, overflowY: "auto" }}>
            {filteredTxs.length === 0 ? (
              <div style={{ textAlign: "center", padding: 60, color: "#1e293b" }}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>◈</div>
                <div style={{ fontSize: 10, letterSpacing: 2 }}>WAITING FOR TRANSACTIONS...</div>
              </div>
            ) : (
              filteredTxs.map(tx => (
                <TxRow key={tx.id} tx={tx} isNew={newTxIds.has(tx.id)} />
              ))
            )}
          </div>

          {/* Status bar */}
          <div style={{
            padding: "8px 16px",
            borderTop: "1px solid rgba(255,255,255,0.04)",
            display: "flex", gap: 24, fontSize: 9, color: "#334155",
            background: "rgba(0,0,0,0.4)",
          }}>
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: running ? "#00d4aa" : "#ff2055", animation: running ? "pulse 1.5s infinite" : "none" }} />
              {running ? "LIVE" : "PAUSED"}
            </span>
            <span>POOL: {selectedPool.id}</span>
            <span>TVL: {fmt(selectedPool.tvl)}</span>
            <span>SHOWING: {filteredTxs.length} TXS</span>
            <span style={{ marginLeft: "auto" }}>CLICK ANY ROW FOR DETAILS</span>
          </div>
        </div>
      </div>
    </div>
  );
}
