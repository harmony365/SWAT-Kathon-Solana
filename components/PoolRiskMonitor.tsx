// Descripcion: components/PoolRiskMonitor.tsx - codigo del sistema SWAT Protocol Web3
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

// ─── Protocol registry ──────────────────────────────────────────────────────
const PROTOCOLS = {
  raydium:   { name: "Raydium",   color: "#c84b31", icon: "◈", type: "AMM" },
  orca:      { name: "Orca",      color: "#00c2c7", icon: "◉", type: "CLMM" },
  meteora:   { name: "Meteora",   color: "#9b59b6", icon: "◆", type: "DLMM" },
  lifinity:  { name: "Lifinity",  color: "#3498db", icon: "◇", type: "PFAMM" },
  saber:     { name: "Saber",     color: "#f39c12", icon: "◐", type: "StableSwap" },
  custom:    { name: "Custom",    color: "#64748b", icon: "◌", type: "Unknown" },
};

const FEE_TIERS = ["0.01", "0.05", "0.1", "0.25", "0.3", "0.5", "1.0"];

// ─── Risk signals ───────────────────────────────────────────────────────────
const RISK_SIGNALS = {
  SANDWICH_ATTACK: { label: "Sandwich Attack",    color: "#ff2055", icon: "🥪", weight: 9 },
  FLASH_DRAIN:     { label: "Flash Drain",        color: "#ff2055", icon: "⚡", weight: 10 },
  WHALE_ENTRY:     { label: "Whale Entry",        color: "#f59e0b", icon: "🐋", weight: 5 },
  WHALE_EXIT:      { label: "Whale Exit",         color: "#ff6600", icon: "🚨", weight: 7 },
  RUG_SIGNAL:      { label: "Rug Signal",         color: "#ff2055", icon: "🔴", weight: 10 },
  CONCENTRATED_LP: { label: "LP Concentration",   color: "#a855f7", icon: "🎯", weight: 6 },
  VOLUME_ANOMALY:  { label: "Volume Anomaly",     color: "#f59e0b", icon: "📊", weight: 5 },
  WASH_TRADING:    { label: "Wash Trading",       color: "#ff6600", icon: "🔄", weight: 8 },
  FRONT_RUNNING:   { label: "Front Running",      color: "#ff6600", icon: "⚡", weight: 7 },
  LIQUIDITY_SPOOF: { label: "Liquidity Spoof",   color: "#ff2055", icon: "👻", weight: 9 },
  PRICE_MANIP:     { label: "Price Manipulation", color: "#ff2055", icon: "📉", weight: 9 },
  POOL_DRAIN:      { label: "Pool Drain",         color: "#ff2055", icon: "🕳",  weight: 10 },
  NORMAL_ADD:      { label: "Add Liquidity",      color: "#00d4aa", icon: "➕", weight: 0 },
  NORMAL_REMOVE:   { label: "Remove Liquidity",   color: "#64748b", icon: "➖", weight: 0 },
  NORMAL_SWAP:     { label: "Swap",               color: "#00d4ff", icon: "↔",  weight: 0 },
};

const SIGNAL_GLOSSARY = {
  SANDWICH_ATTACK:
    "Bot coloca una orden antes y otra después de la tuya. Te empeora el precio y captura la diferencia como MEV.",
  FLASH_DRAIN:
    "Uso de flash loans para extraer liquidez o explotar un pool en una secuencia atómica. Es difícil de frenar en tiempo real.",
  WHALE_ENTRY:
    "Entrada de gran capital en el pool. Puede subir actividad y fees, pero incrementa volatilidad y dependencia de una sola wallet.",
  WHALE_EXIT:
    "Salida masiva de liquidez por grandes actores. Puede provocar caída de precio, inestabilidad y efecto dominó.",
  RUG_SIGNAL:
    "Indicador temprano de posible rug pull: cambios sospechosos en liquidez, control del contrato o comportamiento del equipo.",
  CONCENTRATED_LP:
    "Pocos participantes concentran gran parte de la liquidez. Aumenta riesgo de manipulación y de shock si retiran fondos.",
  VOLUME_ANOMALY:
    "Cambio brusco o atípico de volumen. Puede indicar bots, wash trading o fase temprana de ataque.",
  WASH_TRADING:
    "Operaciones repetidas entre entidades relacionadas para inflar volumen y simular actividad real.",
  FRONT_RUNNING:
    "Bots detectan tx en mempool y se adelantan pagando más prioridad. Es extracción de valor (MEV) contra el usuario.",
  LIQUIDITY_SPOOF:
    "Liquidez aparente que entra/sale rápido para fingir profundidad de mercado y atraer posiciones.",
  PRICE_MANIP:
    "Alteración artificial del precio con órdenes coordinadas o capital temporal (flash loans), normalmente para explotar oráculos o slippage.",
  POOL_DRAIN:
    "Extracción masiva de fondos del pool por hack, exploit o fraude. Es escenario crítico para LPs.",
};

// ─── Defaults ───────────────────────────────────────────────────────────────
const DEFAULT_POOLS = [
  { id: "RAY-USDC",  token0: "RAY",  token1: "USDC", tvl: 4820000,  vol24h: 1240000, fee: "0.25", protocol: "raydium",  address: "6UmmUiYoBjSrhakAobJw8BvkmJtDVxaeBtbt7rxWo1mg" },
  { id: "SOL-USDC",  token0: "SOL",  token1: "USDC", tvl: 18500000, vol24h: 7800000, fee: "0.25", protocol: "raydium",  address: "58oQChx4yWmvKdwLLZzBi4ChoCc2fqCUWaYwNApBSBEm" },
  { id: "mSOL-SOL",  token0: "mSOL", token1: "SOL",  tvl: 9200000,  vol24h: 2100000, fee: "0.05", protocol: "orca",     address: "APDFRM3HMr8CAGXwKHiu2f5ePSpaiEJhaURwhsRrUUt9" },
  { id: "wBTC-USDC", token0: "wBTC", token1: "USDC", tvl: 6700000,  vol24h: 3400000, fee: "0.3",  protocol: "meteora",  address: "8sLbNZoA1cfnvMJLPfp98ZLAnFSYCFApfJKMbiXNLwxj" },
];

let txCounter = 5000;
const roll  = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rand  = (a, b) => Math.random() * (b - a) + a;
const fmt   = (n) => n >= 1e6 ? `$${(n/1e6).toFixed(2)}M` : n >= 1e3 ? `$${(n/1e3).toFixed(1)}K` : `$${n.toFixed(2)}`;
const short = (s) => s ? `${s.slice(0,4)}…${s.slice(-4)}` : "—";

const WALLETS = [
  "3xMs…Wh01","7kLp…Wh02","BvRd…Wh03","AhTx…LP01","9qWm…LP02",
  "Fp2x…LP03","CbR8…Bt01","Dz5v…Bt02","Eq3j…Bt03","5xot…Ar01",
  "vine…Re01","mK9p…Re02","7zQr…Re03","Kx2n…Re04",
];

function buildDetails(signal, amount, pool, impact) {
  const pct = pool.tvl > 0 ? ((amount / pool.tvl)*100).toFixed(1) : "?";
  return {
    SANDWICH_ATTACK: `Front-run + back-run sequence. Est. victim slippage ${(impact*1.8).toFixed(2)}%`,
    FLASH_DRAIN:     `${pct}% of pool TVL removed in single tx — potential drain`,
    WHALE_ENTRY:     `Large LP position opened. Pool share: ${pct}%`,
    WHALE_EXIT:      `LP position closed. TVL impact: -${pct}%`,
    RUG_SIGNAL:      `Deployer wallet removing ${pct}% liquidity — RUG RISK`,
    CONCENTRATED_LP: `Single wallet now controls >40% of pool reserves`,
    VOLUME_ANOMALY:  `Volume spike: ${pool.vol24h > 0 ? (amount/pool.vol24h*100).toFixed(0) : "?"}× hourly avg`,
    WASH_TRADING:    `Circular flow: same wallet buy/sell within 3 blocks`,
    FRONT_RUNNING:   `Pending tx intercepted. MEV bot active in pool`,
    LIQUIDITY_SPOOF: `LP added and removed within 2 blocks — ghost liquidity`,
    PRICE_MANIP:     `Repeated small swaps pushing price boundary — manipulation pattern`,
    POOL_DRAIN:      `Multi-tx drain sequence detected — pool may be compromised`,
    NORMAL_ADD:      `Standard liquidity provision`,
    NORMAL_REMOVE:   `Standard liquidity withdrawal`,
    NORMAL_SWAP:     `Routine swap, price impact ${impact.toFixed(3)}%`,
  }[signal] || "";
}

function generateTx(pool) {
  const r = Math.random();
  let type, amount, signal, risk;
  const tvl = pool.tvl || 1000000;

  if      (r < 0.015) { type="REMOVE"; amount=rand(tvl*0.10,tvl*0.25); signal="RUG_SIGNAL";      risk=10; }
  else if (r < 0.03)  { type="SWAP";   amount=rand(40000,350000);       signal="SANDWICH_ATTACK"; risk=9;  }
  else if (r < 0.05)  { type="SWAP";   amount=rand(8000,70000);         signal="WASH_TRADING";    risk=8;  }
  else if (r < 0.07)  { type="REMOVE"; amount=rand(tvl*0.03,tvl*0.10); signal="FLASH_DRAIN";     risk=10; }
  else if (r < 0.09)  { type="SWAP";   amount=rand(15000,130000);       signal="FRONT_RUNNING";   risk=7;  }
  else if (r < 0.11)  { type="ADD";    amount=rand(tvl*0.04,tvl*0.14); signal="LIQUIDITY_SPOOF"; risk=9;  }
  else if (r < 0.135) { type="ADD";    amount=rand(180000,1100000);     signal="WHALE_ENTRY";     risk=5;  }
  else if (r < 0.16)  { type="REMOVE"; amount=rand(120000,800000);      signal="WHALE_EXIT";      risk=7;  }
  else if (r < 0.185) { type="SWAP";   amount=rand(400000,1800000);     signal="VOLUME_ANOMALY";  risk=5;  }
  else if (r < 0.21)  { type="ADD";    amount=rand(40000,280000);       signal="CONCENTRATED_LP"; risk=6;  }
  else if (r < 0.23)  { type="SWAP";   amount=rand(500,8000);           signal="PRICE_MANIP";     risk=8;  }
  else if (r < 0.245) { type="REMOVE"; amount=rand(tvl*0.05,tvl*0.18); signal="POOL_DRAIN";      risk=10; }
  else if (r < 0.48)  { type="SWAP";   amount=rand(80,12000);           signal="NORMAL_SWAP";     risk=0;  }
  else if (r < 0.70)  { type="SWAP";   amount=rand(20,4000);            signal="NORMAL_SWAP";     risk=0;  }
  else if (r < 0.86)  { type="ADD";    amount=rand(800,25000);          signal="NORMAL_ADD";      risk=0;  }
  else                 { type="REMOVE"; amount=rand(400,18000);          signal="NORMAL_REMOVE";   risk=0;  }

  const wallet = signal.startsWith("NORMAL") ? roll(WALLETS.slice(9)) : roll(WALLETS.slice(0,6));
  const impact = type==="SWAP" ? (amount/tvl)*100 : 0;

  return {
    id: `tx${txCounter++}-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 5)}`,
    ts: Date.now(),
    pool: pool.id,
    protocol: pool.protocol,
    type, signal, risk, amount, wallet,
    priceImpact: impact,
    slot: Math.floor(rand(290000000,290999999)),
    sig: Math.random().toString(36).slice(2,10).toUpperCase()+"…"+Math.random().toString(36).slice(2,6).toUpperCase(),
    details: buildDetails(signal, amount, pool, impact),
  };
}

// ─── Sub-components ─────────────────────────────────────────────────────────

function Sparkline({ data, color, w=200, h=40 }) {
  if (!data || data.length < 2) return <div style={{ height:h, width:w }} />;
  const min=Math.min(...data), max=Math.max(...data), range=max-min||1;
  const pts = data.map((v,i) => `${(i/(data.length-1))*w},${h-((v-min)/range)*h}`).join(" ");
  const id = `sp${color.replace(/[^a-z0-9]/gi,"")}${h}`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} preserveAspectRatio="none" style={{display:"block",overflow:"visible",marginTop:"8px"}}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <path d={`M0,${h} L${pts.split(" ").join(" L")} L${w},${h} Z`} fill={`url(#${id})`}/>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function RiskBar({ score }) {
  const color = score>=80?"#ff2055":score>=60?"#ff6600":score>=40?"#f59e0b":"#00d4aa";
  const label = score>=80?"CRITICAL":score>=60?"HIGH":score>=40?"MEDIUM":"LOW";
  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
        <span style={{fontSize:8,color:"#475569",letterSpacing:2}}>POOL RISK INDEX</span>
        <span style={{fontSize:9,color,fontWeight:"bold"}}>{label} {score}/100</span>
      </div>
      <div style={{height:5,background:"#0f172a",borderRadius:3,overflow:"hidden"}}>
        <div style={{width:`${score}%`,height:"100%",background:`linear-gradient(90deg,#00d4aa,${color})`,borderRadius:3,transition:"width 0.9s ease",boxShadow:`0 0 6px ${color}`}}/>
      </div>
    </div>
  );
}

function SignalTag({ signal, small = false }) {
  const s = RISK_SIGNALS[signal];
  return (
    <span style={{
      display:"inline-flex",alignItems:"center",gap:3,
      padding: small ? "1px 6px" : "2px 8px",
      borderRadius:4, fontSize: small ? 8 : 9, fontWeight:"bold",
      background:s.color+"18", border:`1px solid ${s.color}44`, color:s.color,
      whiteSpace:"nowrap",
    }}>
      {s.icon} {s.label.toUpperCase()}
    </span>
  );
}

function ProtoBadge({ protocol }) {
  const p = PROTOCOLS[protocol] || PROTOCOLS.custom;
  return (
    <span style={{
      fontSize:8, color:p.color, background:p.color+"15",
      border:`1px solid ${p.color}33`, borderRadius:3,
      padding:"1px 6px", letterSpacing:1,
    }}>{p.icon} {p.name.toUpperCase()}</span>
  );
}

function TxRow({ tx, isNew }) {
  const [open, setOpen] = useState(false);
  const s  = RISK_SIGNALS[tx.signal];
  const tc = tx.type==="ADD"?"#00d4aa":tx.type==="REMOVE"?"#ff6600":"#00d4ff";
  const proto = PROTOCOLS[tx.protocol] || PROTOCOLS.custom;
  return (
    <div onClick={()=>setOpen(o=>!o)} style={{
      borderBottom:"1px solid rgba(255,255,255,0.035)",
      background: isNew ? s.color+"12" : tx.risk>=7 ? "rgba(255,32,85,0.03)" : "transparent",
      cursor:"pointer", transition:"background 0.5s",
      animation: isNew ? "slideIn 0.25s ease" : "none",
    }}>
      <div style={{
        display:"grid", gridTemplateColumns:"72px 80px 100px 1fr 110px 130px",
        gap:8, padding:"9px 16px", alignItems:"center", fontSize:10,
      }}>
        <span style={{color:"#334155",fontFamily:"monospace",fontSize:9}}>
          {new Date(tx.ts).toLocaleTimeString("en",{hour12:false})}
        </span>
        <span style={{color:tc,fontWeight:"bold",fontSize:9,letterSpacing:1}}>
          {tx.type==="ADD"?"➕ ADD":tx.type==="REMOVE"?"➖ REM":"↔ SWAP"}
        </span>
        <div style={{display:"flex",flexDirection:"column",gap:2}}>
          <span style={{color:"#e2e8f0",fontSize:9}}>{tx.pool}</span>
          <ProtoBadge protocol={tx.protocol}/>
        </div>
        <span style={{color:"#475569",fontFamily:"monospace",fontSize:9,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{tx.wallet}</span>
        <span style={{color:"#e2e8f0",textAlign:"right"}}>{fmt(tx.amount)}</span>
        <div style={{display:"flex",justifyContent:"flex-end"}}><SignalTag signal={tx.signal}/></div>
      </div>
      {open && (
        <div style={{
          padding:"8px 16px 12px 20px", background:"rgba(0,0,0,0.35)",
          display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8,
          fontSize:9, color:"#475569",
        }}>
          <span>📌 Slot: <span style={{color:"#94a3b8"}}>{tx.slot.toLocaleString()}</span></span>
          <span>🔗 Sig: <span style={{color:"#00d4ff"}}>{tx.sig}</span></span>
          {tx.priceImpact>0 && <span>📉 Impact: <span style={{color:tx.priceImpact>1?"#ff6600":"#94a3b8"}}>{tx.priceImpact.toFixed(3)}%</span></span>}
          <div style={{gridColumn:"1/-1",color:s.color,marginTop:4}}>⚠ {tx.details}</div>
        </div>
      )}
    </div>
  );
}

function AlertBanner({ tx, onDismiss }) {
  const s = RISK_SIGNALS[tx.signal];
  return (
    <div style={{
      background:`linear-gradient(90deg,${s.color}1a,transparent)`,
      border:`1px solid ${s.color}44`, borderLeft:`3px solid ${s.color}`,
      borderRadius:8, padding:"9px 14px",
      display:"flex", justifyContent:"space-between", alignItems:"center",
      animation:"slideDown 0.3s ease", marginBottom:6,
    }}>
      <div style={{display:"flex",gap:10,alignItems:"center"}}>
        <span style={{fontSize:16}}>{s.icon}</span>
        <div>
          <div style={{fontSize:10,color:s.color,fontWeight:"bold"}}>{s.label.toUpperCase()} — {tx.pool}</div>
          <div style={{fontSize:9,color:"#64748b",marginTop:1}}>{tx.details}</div>
        </div>
      </div>
      <div style={{display:"flex",gap:12,alignItems:"center"}}>
        <span style={{fontSize:10,color:"#e2e8f0"}}>{fmt(tx.amount)}</span>
        <ProtoBadge protocol={tx.protocol}/>
        <button onClick={onDismiss} style={{background:"none",border:"none",color:"#475569",cursor:"pointer",fontSize:13}}>✕</button>
      </div>
    </div>
  );
}

function PoolCard({ pool, active, onClick, riskScore, recentAlerts, tvlHist, volHist }) {
  const risk  = riskScore || 0;
  const bc    = risk>=80?"#ff2055":risk>=60?"#ff6600":risk>=40?"#f59e0b":"#00d4aa";
  const proto = PROTOCOLS[pool.protocol] || PROTOCOLS.custom;
  return (
    <div onClick={onClick} style={{
      background: active ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.015)",
      border:`1px solid ${active ? proto.color : bc+"44"}`,
      borderRadius:10, padding:"12px 14px", cursor:"pointer",
      transition:"all 0.2s",
      boxShadow: active ? `0 0 18px ${proto.color}25` : "none",
    }}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
        <div>
          <div style={{fontSize:12,fontWeight:"bold",color:"#e2e8f0"}}>{pool.id}</div>
          <div style={{marginTop:3}}><ProtoBadge protocol={pool.protocol}/></div>
        </div>
        <div style={{
          background:bc+"22",border:`1px solid ${bc}44`,
          borderRadius:4,padding:"2px 7px",fontSize:8,color:bc,fontWeight:"bold",
        }}>
          {risk>=80?"CRIT":risk>=60?"HIGH":risk>=40?"MED":"LOW"} {risk}
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginBottom:8}}>
        <div><div style={{fontSize:7,color:"#475569"}}>TVL</div><div style={{fontSize:11,color:"#00d4aa"}}>{fmt(pool.tvl)}</div></div>
        <div><div style={{fontSize:7,color:"#475569"}}>VOL 24H</div><div style={{fontSize:11,color:"#00d4ff"}}>{fmt(pool.vol24h)}</div></div>
      </div>
      {tvlHist && <Sparkline data={tvlHist} color="#00d4aa" w={200} h={28}/>}
      {recentAlerts>0 && <div style={{marginTop:6,fontSize:8,color:"#ff6600"}}>⚠ {recentAlerts} alert{recentAlerts>1?"s":""} · 60s</div>}
    </div>
  );
}

// ─── ADD POOL MODAL ──────────────────────────────────────────────────────────
function AddPoolModal({ onAdd, onClose }) {
  const [form, setForm] = useState<any>({
    address:"", token0:"", token1:"",
    tvl:"", vol24h:"", fee:"0.25", protocol:"raydium",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = (k: string, v: string) => setForm((f: any)=>({...f,[k]:v}));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.token0.trim()) e.token0="Required";
    if (!form.token1.trim()) e.token1="Required";
    if (!form.tvl || isNaN(+form.tvl) || +form.tvl < 0) e.tvl="Enter a valid number";
    if (!form.vol24h || isNaN(+form.vol24h) || +form.vol24h < 0) e.vol24h="Enter a valid number";
    setErrors(e);
    return Object.keys(e).length===0;
  };

  const submit = () => {
    if (!validate()) return;
    const t0 = form.token0.toUpperCase().trim();
    const t1 = form.token1.toUpperCase().trim();
    onAdd({
      id: `${t0}-${t1}`,
      token0: t0, token1: t1,
      tvl: +form.tvl,
      vol24h: +form.vol24h,
      fee: form.fee,
      protocol: form.protocol,
      address: form.address.trim() || "—",
    });
    onClose();
  };

  const inp = (label, key, placeholder, type="text") => (
    <div style={{marginBottom:14}}>
      <label style={{display:"block",fontSize:9,color:"#64748b",letterSpacing:2,marginBottom:5}}>{label}</label>
      <input
        type={type}
        value={form[key]}
        onChange={e=>set(key,e.target.value)}
        placeholder={placeholder}
        style={{
          width:"100%", boxSizing:"border-box",
          background:"rgba(255,255,255,0.04)",
          border:`1px solid ${errors[key]?"#ff205566":"rgba(255,255,255,0.1)"}`,
          borderRadius:6, padding:"9px 12px",
          color:"#e2e8f0", fontSize:11, fontFamily:"monospace", outline:"none",
        }}
      />
      {errors[key] && <div style={{fontSize:8,color:"#ff2055",marginTop:3}}>⚠ {errors[key]}</div>}
    </div>
  );

  return (
    <div style={{
      position:"fixed",inset:0,zIndex:9999,
      display:"flex",alignItems:"center",justifyContent:"center",
      background:"rgba(0,0,0,0.75)", backdropFilter:"blur(8px)",
      animation:"fadeIn 0.2s ease",
    }} onClick={e=>{ if(e.target===e.currentTarget) onClose(); }}>
      <div style={{
        width:480, maxHeight:"90vh", overflowY:"auto",
        background:"#0a0f1a",
        border:"1px solid rgba(168,85,247,0.3)",
        borderRadius:16, padding:28,
        boxShadow:"0 0 60px rgba(168,85,247,0.15)",
      }}>
        {/* Header */}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
          <div>
            <div style={{fontSize:14,fontWeight:"bold",color:"#e2e8f0",letterSpacing:1}}>ADD POOL</div>
            <div style={{fontSize:8,color:"#475569",letterSpacing:3,marginTop:2}}>ANY SOLANA ECOSYSTEM PROTOCOL</div>
          </div>
          <button onClick={onClose} style={{background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:6,color:"#94a3b8",cursor:"pointer",padding:"4px 10px",fontFamily:"monospace",fontSize:11}}>✕ ESC</button>
        </div>

        {/* Protocol picker */}
        <div style={{marginBottom:18}}>
          <label style={{display:"block",fontSize:9,color:"#64748b",letterSpacing:2,marginBottom:8}}>PROTOCOL</label>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8}}>
            {Object.entries(PROTOCOLS).map(([key,p])=>(
              <button key={key} onClick={()=>set("protocol",key)} style={{
                padding:"8px 6px", borderRadius:8, cursor:"pointer",
                background: form.protocol===key ? p.color+"25" : "rgba(255,255,255,0.03)",
                border:`1px solid ${form.protocol===key ? p.color : "rgba(255,255,255,0.07)"}`,
                color: form.protocol===key ? p.color : "#64748b",
                fontSize:10, fontFamily:"monospace",
                display:"flex",flexDirection:"column",alignItems:"center",gap:3,
                transition:"all 0.15s",
              }}>
                <span style={{fontSize:16}}>{p.icon}</span>
                <span style={{letterSpacing:1}}>{p.name.toUpperCase()}</span>
                <span style={{fontSize:7,opacity:0.6}}>{p.type}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Token pair */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 24px 1fr",gap:8,alignItems:"end",marginBottom:14}}>
          <div>
            <label style={{display:"block",fontSize:9,color:"#64748b",letterSpacing:2,marginBottom:5}}>TOKEN A</label>
            <input value={form.token0} onChange={e=>set("token0",e.target.value)} placeholder="SOL"
              style={{width:"100%",boxSizing:"border-box",background:"rgba(255,255,255,0.04)",border:`1px solid ${errors.token0?"#ff205566":"rgba(255,255,255,0.1)"}`,borderRadius:6,padding:"9px 12px",color:"#e2e8f0",fontSize:12,fontFamily:"monospace",outline:"none",fontWeight:"bold"}}/>
            {errors.token0&&<div style={{fontSize:8,color:"#ff2055",marginTop:3}}>⚠ {errors.token0}</div>}
          </div>
          <div style={{textAlign:"center",color:"#334155",fontSize:14,paddingBottom:10}}>↔</div>
          <div>
            <label style={{display:"block",fontSize:9,color:"#64748b",letterSpacing:2,marginBottom:5}}>TOKEN B</label>
            <input value={form.token1} onChange={e=>set("token1",e.target.value)} placeholder="USDC"
              style={{width:"100%",boxSizing:"border-box",background:"rgba(255,255,255,0.04)",border:`1px solid ${errors.token1?"#ff205566":"rgba(255,255,255,0.1)"}`,borderRadius:6,padding:"9px 12px",color:"#e2e8f0",fontSize:12,fontFamily:"monospace",outline:"none",fontWeight:"bold"}}/>
            {errors.token1&&<div style={{fontSize:8,color:"#ff2055",marginTop:3}}>⚠ {errors.token1}</div>}
          </div>
        </div>

        {/* Fee tier */}
        <div style={{marginBottom:18}}>
          <label style={{display:"block",fontSize:9,color:"#64748b",letterSpacing:2,marginBottom:8}}>FEE TIER</label>
          <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
            {FEE_TIERS.map(f=>(
              <button key={f} onClick={()=>set("fee",f)} style={{
                padding:"5px 12px", borderRadius:6, cursor:"pointer",
                background: form.fee===f?"rgba(168,85,247,0.2)":"rgba(255,255,255,0.03)",
                border:`1px solid ${form.fee===f?"#a855f7":"rgba(255,255,255,0.07)"}`,
                color: form.fee===f?"#a855f7":"#64748b",
                fontSize:10, fontFamily:"monospace",
              }}>{f}%</button>
            ))}
          </div>
        </div>

        {/* TVL + Vol */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <div>
            <label style={{display:"block",fontSize:9,color:"#64748b",letterSpacing:2,marginBottom:5}}>TVL (USD)</label>
            <input type="number" value={form.tvl} onChange={e=>set("tvl",e.target.value)} placeholder="4820000"
              style={{width:"100%",boxSizing:"border-box",background:"rgba(255,255,255,0.04)",border:`1px solid ${errors.tvl?"#ff205566":"rgba(255,255,255,0.1)"}`,borderRadius:6,padding:"9px 12px",color:"#00d4aa",fontSize:11,fontFamily:"monospace",outline:"none"}}/>
            {errors.tvl&&<div style={{fontSize:8,color:"#ff2055",marginTop:3}}>⚠ {errors.tvl}</div>}
          </div>
          <div>
            <label style={{display:"block",fontSize:9,color:"#64748b",letterSpacing:2,marginBottom:5}}>VOL 24H (USD)</label>
            <input type="number" value={form.vol24h} onChange={e=>set("vol24h",e.target.value)} placeholder="1240000"
              style={{width:"100%",boxSizing:"border-box",background:"rgba(255,255,255,0.04)",border:`1px solid ${errors.vol24h?"#ff205566":"rgba(255,255,255,0.1)"}`,borderRadius:6,padding:"9px 12px",color:"#00d4ff",fontSize:11,fontFamily:"monospace",outline:"none"}}/>
            {errors.vol24h&&<div style={{fontSize:8,color:"#ff2055",marginTop:3}}>⚠ {errors.vol24h}</div>}
          </div>
        </div>

        {/* Pool address (optional) */}
        <div style={{marginTop:14}}>
          <label style={{display:"block",fontSize:9,color:"#64748b",letterSpacing:2,marginBottom:5}}>POOL ADDRESS <span style={{color:"#334155"}}>(OPTIONAL)</span></label>
          <input value={form.address} onChange={e=>set("address",e.target.value)} placeholder="58oQChx4yWmvKdwLLZzBi4ChoCc2fqCUWaYwNApBSBEm"
            style={{width:"100%",boxSizing:"border-box",background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:6,padding:"9px 12px",color:"#94a3b8",fontSize:10,fontFamily:"monospace",outline:"none"}}/>
        </div>

        {/* Preview */}
        {form.token0 && form.token1 && (
          <div style={{
            marginTop:20, padding:"12px 16px",
            background:"rgba(168,85,247,0.08)", border:"1px solid rgba(168,85,247,0.2)", borderRadius:8,
          }}>
            <div style={{fontSize:9,color:"#64748b",letterSpacing:2,marginBottom:6}}>PREVIEW</div>
            <div style={{display:"flex",gap:12,alignItems:"center",flexWrap:"wrap"}}>
              <span style={{fontSize:14,fontWeight:"bold",color:"#e2e8f0"}}>{form.token0.toUpperCase()}-{form.token1.toUpperCase()}</span>
              <ProtoBadge protocol={form.protocol}/>
              <span style={{fontSize:9,color:"#a855f7"}}>FEE {form.fee}%</span>
              {form.tvl && <span style={{fontSize:9,color:"#00d4aa"}}>TVL {fmt(+form.tvl)}</span>}
              {form.vol24h && <span style={{fontSize:9,color:"#00d4ff"}}>VOL {fmt(+form.vol24h)}</span>}
            </div>
          </div>
        )}

        {/* Actions */}
        <div style={{display:"flex",gap:10,marginTop:24}}>
          <button onClick={onClose} style={{
            flex:1,padding:"11px",background:"transparent",
            border:"1px solid rgba(255,255,255,0.1)",borderRadius:8,
            color:"#64748b",fontSize:11,fontFamily:"monospace",cursor:"pointer",
          }}>CANCEL</button>
          <button onClick={submit} style={{
            flex:2,padding:"11px",
            background:"linear-gradient(135deg,#7c3aed,#4f46e5)",
            border:"1px solid rgba(168,85,247,0.5)",borderRadius:8,
            color:"#e2e8f0",fontSize:11,fontFamily:"monospace",cursor:"pointer",
            fontWeight:"bold",letterSpacing:1,
            boxShadow:"0 0 20px rgba(124,58,237,0.35)",
          }}>+ ADD POOL TO MONITOR</button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ────────────────────────────────────────────────────────────────
export default function PoolRiskMonitor({ onBack }) {
  const [pools,        setPools]        = useState<any[]>(DEFAULT_POOLS);
  const [selected,     setSelected]     = useState<any>(DEFAULT_POOLS[0]);
  const [txFeed,       setTxFeed]       = useState<any[]>([]);
  const [newIds,       setNewIds]       = useState<Set<string>>(new Set());
  const [alerts,       setAlerts]       = useState<any[]>([]);
  const [running,      setRunning]      = useState(true);
  const [filter,       setFilter]       = useState("ALL");
  const [poolRisks,    setPoolRisks]    = useState<Record<string, number>>({});
  const [poolAlerts,   setPoolAlerts]   = useState<Record<string, number>>({});
  const [tvlHistory,   setTvlHistory]   = useState<Record<string, number[]>>({});
  const [volHistory,   setVolHistory]   = useState<Record<string, number[]>>({});
  const [totalScanned, setTotalScanned] = useState(0);
  const [showModal,    setShowModal]    = useState(false);
  const [sigSearch,    setSigSearch]    = useState("");
  const [activeLegendSignal, setActiveLegendSignal] = useState<string | null>(null);
  const intervalRef = useRef<any>(null);

  // Init histories for all pools
  const initPool = useCallback((p: any) => {
    setTvlHistory(h => ({ ...h, [p.id]: Array.from({length:20},()=>p.tvl*(0.88+Math.random()*0.24)) }));
    setVolHistory(h => ({ ...h, [p.id]: Array.from({length:20},()=>p.vol24h*(0.65+Math.random()*0.7)) }));
    setPoolRisks(r => ({ ...r, [p.id]: Math.floor(Math.random()*25) }));
    setPoolAlerts(a => ({ ...a, [p.id]: 0 }));
  }, []);

  useEffect(() => { pools.forEach(initPool); }, []);

  const addPool = useCallback((pool: any) => {
    // Prevent duplicates
    setPools(prev => {
      if (prev.find(p=>p.id===pool.id)) return prev;
      return [...prev, pool];
    });
    initPool(pool);
    setSelected(pool);
  }, [initPool]);

  const removePool = useCallback((poolId: string) => {
    setPools(prev => {
      const next = prev.filter(p=>p.id!==poolId);
      if (selected.id===poolId && next.length>0) setSelected(next[0]);
      return next;
    });
  }, [selected]);

  // Emit transactions
  const emitTx = useCallback(() => {
    if (pools.length === 0) return;
    const pool = Math.random()>0.55 ? selected : roll(pools);
    const tx   = generateTx(pool);
    setTotalScanned(c=>c+1);

    setTxFeed(prev=>[tx,...prev].slice(0,300));
    setNewIds(prev=>{ const n=new Set(prev); n.add(tx.id); setTimeout(()=>setNewIds(s=>{const m=new Set(s);m.delete(tx.id);return m;}),1000); return n; });

    if (tx.risk>0) {
      setPoolRisks(prev=>({...prev,[tx.pool]:Math.min(100,(prev[tx.pool]||0)+tx.risk*0.75)}));
      setPoolAlerts(prev=>({...prev,[tx.pool]:(prev[tx.pool]||0)+1}));
      if (tx.risk>=7) setAlerts(prev=>[tx,...prev].slice(0,6));
    }
    if (Math.random()>0.82) setPoolRisks(prev=>Object.fromEntries(Object.entries(prev).map(([k,v])=>[k,Math.max(0,v-1.2)])));

    setTvlHistory(prev=>{
      const cur=prev[tx.pool]||[];
      const delta=tx.type==="ADD"?tx.amount*0.0005:tx.type==="REMOVE"?-tx.amount*0.0005:0;
      const last=cur[cur.length-1]||(pools.find(p=>p.id===tx.pool)?.tvl||1000000);
      return {...prev,[tx.pool]:[...cur.slice(-19),Math.max(0,last+delta)]};
    });
    setVolHistory(prev=>{
      const cur=prev[tx.pool]||[];
      const last=cur[cur.length-1]||(pools.find(p=>p.id===tx.pool)?.vol24h||500000);
      return {...prev,[tx.pool]:[...cur.slice(-19),last+tx.amount*0.008]};
    });
  }, [pools, selected]);

  useEffect(()=>{
    if(!running){clearInterval(intervalRef.current);return;}
    intervalRef.current=setInterval(emitTx,500+Math.random()*700);
    return ()=>clearInterval(intervalRef.current);
  },[running,emitTx]);

  useEffect(()=>{
    const t=setInterval(()=>setPoolAlerts(Object.fromEntries(pools.map(p=>[p.id,0]))),60000);
    return ()=>clearInterval(t);
  },[pools]);

  const poolRisk = Math.round(poolRisks[selected.id]||0);

  const filteredTxs = txFeed.filter(tx=>{
    if (tx.pool!==selected.id) return false;
    if (sigSearch && !tx.signal.toLowerCase().includes(sigSearch.toLowerCase()) && !tx.wallet.toLowerCase().includes(sigSearch.toLowerCase())) return false;
    if (filter==="ALERTS")     return tx.risk>=7;
    if (filter==="WHALES")     return ["WHALE_ENTRY","WHALE_EXIT"].includes(tx.signal);
    if (filter==="SUSPICIOUS") return tx.risk>0 && !["WHALE_ENTRY","WHALE_EXIT"].includes(tx.signal);
    if (filter==="NORMAL")     return tx.risk===0;
    return true;
  });

  // Signal counts for the badge bar
  const sigCounts: Record<string, number> = {};
  txFeed.filter(t=>t.pool===selected.id&&t.risk>0).slice(0,80).forEach(t=>{ sigCounts[t.signal]=(sigCounts[t.signal]||0)+1; });

  const riskBorderColor = poolRisk>=80?"#ff2055":poolRisk>=60?"#ff6600":poolRisk>=40?"#f59e0b":"#00d4aa";

  return (
    <div style={{
      minHeight:"100vh", background:"#030712",
      backgroundImage:`
        radial-gradient(ellipse at 15% 15%,rgba(124,58,237,0.13) 0%,transparent 50%),
        radial-gradient(ellipse at 85% 85%,rgba(0,212,170,0.07) 0%,transparent 50%),
        repeating-linear-gradient(0deg,transparent,transparent 44px,rgba(255,255,255,0.007) 44px,rgba(255,255,255,0.007) 45px),
        repeating-linear-gradient(90deg,transparent,transparent 44px,rgba(255,255,255,0.007) 44px,rgba(255,255,255,0.007) 45px)
      `,
      fontFamily:"'JetBrains Mono','Fira Code',monospace",
      color:"#e2e8f0",
    }}>
      <style>{`
        @keyframes slideIn   { from{opacity:0;transform:translateX(-8px)} to{opacity:1;transform:translateX(0)} }
        @keyframes slideDown { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn    { from{opacity:0} to{opacity:1} }
        @keyframes pulse     { 0%,100%{opacity:1} 50%{opacity:0.3} }
        input[type=number]::-webkit-outer-spin-button,
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance:none; margin:0; }
        ::-webkit-scrollbar{width:3px;height:3px}
        ::-webkit-scrollbar-track{background:#0a0f1a}
        ::-webkit-scrollbar-thumb{background:#1e293b;border-radius:2px}
      `}</style>

      {showModal && <AddPoolModal onAdd={addPool} onClose={()=>setShowModal(false)}/>}

      {/* ── HEADER ── */}
      <div style={{
        padding:"13px 24px",
        borderBottom:"1px solid rgba(124,58,237,0.18)",
        display:"flex",alignItems:"center",justifyContent:"space-between",
        background:"rgba(3,7,18,0.92)",backdropFilter:"blur(14px)",
        position:"sticky",top:0,zIndex:200,
      }}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <button 
            onClick={onBack}
            style={{
              background: "transparent", border: "1px solid rgba(124,58,237,0.3)", borderRadius: "4px",
              color: "#a855f7", padding: "6px 12px", cursor: "pointer", marginRight: "16px",
              fontSize: "12px", fontFamily: "monospace"
            }}
          >
            ⟵ VOLVER
          </button>
          <div style={{fontSize:20,color:"#a855f7"}}>◈</div>
          <div>
            <div style={{fontSize:13,fontWeight:"bold",letterSpacing:2}}>POOL RISK MONITOR</div>
            <div style={{fontSize:7,color:"#475569",letterSpacing:3}}>UNIVERSAL · SOLANA ECOSYSTEM · LIVE</div>
          </div>
        </div>
        <div style={{display:"flex",gap:16,alignItems:"center"}}>
          <span style={{fontSize:9,color:"#475569"}}>SCANNED <span style={{color:"#00d4ff"}}>{totalScanned.toLocaleString()}</span></span>
          <span style={{fontSize:9,color:"#475569"}}>POOLS <span style={{color:"#a855f7"}}>{pools.length}</span></span>
          <span style={{fontSize:9,color:"#475569"}}>RISK <span style={{color:riskBorderColor}}>{poolRisk}/100</span></span>
          <button onClick={()=>setRunning(r=>!r)} style={{
            padding:"5px 14px",
            background:running?"rgba(255,32,85,0.12)":"rgba(0,212,170,0.12)",
            border:`1px solid ${running?"#ff205533":"#00d4aa33"}`,
            borderRadius:6,color:running?"#ff2055":"#00d4aa",
            fontSize:9,fontFamily:"monospace",cursor:"pointer",letterSpacing:1,
          }}>{running?"⏸ PAUSE":"▶ LIVE"}</button>
          <button onClick={()=>setShowModal(true)} style={{
            padding:"5px 16px",
            background:"linear-gradient(135deg,rgba(124,58,237,0.3),rgba(79,70,229,0.3))",
            border:"1px solid rgba(168,85,247,0.45)",
            borderRadius:6,color:"#c4b5fd",
            fontSize:9,fontFamily:"monospace",cursor:"pointer",letterSpacing:1,
            boxShadow:"0 0 14px rgba(124,58,237,0.2)",
          }}>+ ADD POOL</button>
        </div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"256px 1fr",height:"calc(100vh - 50px)"}}>

        {/* ── SIDEBAR ── */}
        <div style={{
          borderRight:"1px solid rgba(255,255,255,0.05)",
          overflowY:"auto",background:"rgba(0,0,0,0.25)",
          display:"flex",flexDirection:"column",
        }}>
          <div style={{padding:"14px 14px 0",fontSize:8,color:"#334155",letterSpacing:3}}>
            MONITORED POOLS ({pools.length})
          </div>
          <div style={{padding:10,display:"flex",flexDirection:"column",gap:8}}>
            {pools.map(p=>(
              <div key={p.id} style={{position:"relative"}}>
                <PoolCard
                  pool={p}
                  active={selected.id===p.id}
                  onClick={()=>setSelected(p)}
                  riskScore={Math.round(poolRisks[p.id]||0)}
                  recentAlerts={poolAlerts[p.id]||0}
                  tvlHist={tvlHistory[p.id]}
                  volHist={volHistory[p.id]}
                />
                {pools.length > 1 && (
                  <button
                    onClick={e=>{e.stopPropagation();removePool(p.id);}}
                    title="Remove pool"
                    style={{
                      position:"absolute",top:6,right:6,
                      background:"rgba(255,32,85,0.12)",border:"1px solid rgba(255,32,85,0.2)",
                      borderRadius:4,color:"#ff205577",cursor:"pointer",
                      fontSize:9,padding:"1px 5px",lineHeight:1,
                    }}>✕</button>
                )}
              </div>
            ))}
            <button onClick={()=>setShowModal(true)} style={{
              padding:"10px",border:"1px dashed rgba(168,85,247,0.25)",borderRadius:10,
              background:"transparent",color:"#4b5563",fontSize:10,
              fontFamily:"monospace",cursor:"pointer",letterSpacing:1,
              transition:"all 0.2s",
            }}
            onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(168,85,247,0.5)";e.currentTarget.style.color="#a855f7";}}
            onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(168,85,247,0.25)";e.currentTarget.style.color="#4b5563";}}>
              + ADD NEW POOL
            </button>
          </div>

          {/* Selected pool stats */}
          <div style={{padding:"0 10px 10px",display:"flex",flexDirection:"column",gap:8,marginTop:"auto"}}>
            <div style={{padding:"12px 14px",background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.05)",borderRadius:10}}>
              <div style={{fontSize:8,color:"#334155",letterSpacing:2,marginBottom:8}}>TVL TREND</div>
              <Sparkline data={tvlHistory[selected.id]} color="#00d4aa" w={222} h={36}/>
              <div style={{fontSize:8,color:"#334155",letterSpacing:2,marginTop:8,marginBottom:6}}>VOLUME TREND</div>
              <Sparkline data={volHistory[selected.id]} color="#00d4ff" w={222} h={36}/>
            </div>
            <div style={{padding:"12px 14px",background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.05)",borderRadius:10}}>
              <RiskBar score={poolRisk}/>
            </div>
            <div style={{padding:"12px 14px",background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.05)",borderRadius:10}}>
              <div style={{fontSize:8,color:"#334155",letterSpacing:2,marginBottom:10}}>SIGNAL WEIGHTS</div>
              {Object.entries(RISK_SIGNALS).filter(([,s])=>s.weight>0).map(([key,s])=>(
                <div
                  key={key}
                  tabIndex={0}
                  onMouseEnter={() => setActiveLegendSignal(key)}
                  onMouseLeave={() => setActiveLegendSignal((prev) => (prev === key ? null : prev))}
                  onFocus={() => setActiveLegendSignal(key)}
                  onBlur={() => setActiveLegendSignal((prev) => (prev === key ? null : prev))}
                  style={{
                    display:"flex",
                    alignItems:"center",
                    gap:6,
                    marginBottom:5,
                    position:"relative",
                    borderRadius:4,
                    outline:"none",
                    cursor:"help",
                    padding:"2px 4px",
                    background:activeLegendSignal===key ? "rgba(255,255,255,0.02)" : "transparent",
                  }}
                >
                  <span style={{fontSize:10}}>{s.icon}</span>
                  <span style={{fontSize:8,color:s.color,flex:1}}>{s.label}</span>
                  <div style={{display:"flex",gap:2}}>
                    {Array.from({length:5},(_,i)=>(
                      <div key={i} style={{width:3,height:7,borderRadius:1,background:i<Math.round(s.weight/2)?s.color:"#1e293b"}}/>
                    ))}
                  </div>
                  {activeLegendSignal===key && (
                    <div
                      role="tooltip"
                      style={{
                        position:"absolute",
                        left:0,
                        right:0,
                        top:"calc(100% + 3px)",
                        zIndex:40,
                        background:"rgba(3,7,18,0.96)",
                        border:`1px solid ${s.color}55`,
                        borderLeft:`3px solid ${s.color}`,
                        borderRadius:6,
                        padding:"7px 8px",
                        color:"#cbd5e1",
                        fontSize:8,
                        lineHeight:1.45,
                        boxShadow:"0 6px 18px rgba(0,0,0,0.35)",
                        pointerEvents:"none",
                      }}
                    >
                      <div style={{color:s.color,fontWeight:"bold",marginBottom:3,letterSpacing:0.6}}>
                        {s.icon} {s.label.toUpperCase()}
                      </div>
                      {SIGNAL_GLOSSARY[key] || "Señal forense detectada en la actividad del pool."}
                    </div>
                  )}
                </div>
              ))}
            </div>
            {selected.address && selected.address!=="—" && (
              <div style={{padding:"10px 14px",background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.05)",borderRadius:10}}>
                <div style={{fontSize:8,color:"#334155",letterSpacing:2,marginBottom:5}}>POOL ADDRESS</div>
                <div style={{fontSize:8,color:"#00d4ff",fontFamily:"monospace",wordBreak:"break-all"}}>{selected.address}</div>
              </div>
            )}
          </div>
        </div>

        {/* ── MAIN FEED ── */}
        <div style={{display:"flex",flexDirection:"column",overflow:"hidden"}}>

          {/* Alert banners */}
          {alerts.filter(a=>a.pool===selected.id).length>0 && (
            <div style={{padding:"10px 14px",background:"rgba(0,0,0,0.45)",borderBottom:"1px solid rgba(255,255,255,0.04)",maxHeight:155,overflowY:"auto"}}>
              {alerts.filter(a=>a.pool===selected.id).map((a,i)=>(
                <AlertBanner key={a.id} tx={a} onDismiss={()=>setAlerts(prev=>prev.filter((_,j)=>j!==i))}/>
              ))}
            </div>
          )}

          {/* Controls bar */}
          <div style={{
            padding:"10px 14px",
            borderBottom:"1px solid rgba(255,255,255,0.05)",
            display:"flex",alignItems:"center",gap:10,flexWrap:"wrap",
          }}>
            {/* Filter tabs */}
            <div style={{display:"flex",gap:5}}>
              {["ALL","ALERTS","WHALES","SUSPICIOUS","NORMAL"].map(f=>(
                <button key={f} onClick={()=>setFilter(f)} style={{
                  padding:"4px 11px",
                  background:filter===f?"rgba(168,85,247,0.18)":"transparent",
                  border:`1px solid ${filter===f?"#a855f7":"#1e293b"}`,
                  borderRadius:5,color:filter===f?"#a855f7":"#334155",
                  fontSize:8,fontFamily:"monospace",cursor:"pointer",letterSpacing:1,
                }}>
                  {f}
                  {f==="ALERTS" && alerts.filter(a=>a.pool===selected.id).length>0 && (
                    <span style={{marginLeft:5,background:"#ff2055",color:"#fff",borderRadius:"50%",padding:"0 3px",fontSize:7}}>
                      {alerts.filter(a=>a.pool===selected.id).length}
                    </span>
                  )}
                </button>
              ))}
            </div>
            {/* Search */}
            <input
              value={sigSearch} onChange={e=>setSigSearch(e.target.value)}
              placeholder="filter by signal or wallet…"
              style={{
                flex:1,minWidth:160,background:"rgba(255,255,255,0.03)",
                border:"1px solid rgba(255,255,255,0.07)",borderRadius:5,
                padding:"4px 10px",color:"#94a3b8",fontSize:9,
                fontFamily:"monospace",outline:"none",
              }}
            />
            {/* Active signal badges */}
            <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
              {Object.entries(sigCounts).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([sig,cnt])=>{
                const s=RISK_SIGNALS[sig];
                return (
                  <div key={sig} style={{
                    display:"flex",alignItems:"center",gap:4,
                    background:s.color+"12",border:`1px solid ${s.color}2a`,
                    borderRadius:5,padding:"3px 8px",
                  }}>
                    <span style={{fontSize:10}}>{s.icon}</span>
                    <span style={{fontSize:8,color:s.color}}>{cnt}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Table header */}
          <div style={{
            display:"grid",gridTemplateColumns:"72px 80px 100px 1fr 110px 130px",
            gap:8,padding:"7px 16px",
            background:"rgba(0,0,0,0.45)",
            borderBottom:"1px solid rgba(255,255,255,0.04)",
            fontSize:8,color:"#1e293b",letterSpacing:2,
          }}>
            <span>TIME</span><span>TYPE</span><span>POOL</span>
            <span>WALLET</span><span style={{textAlign:"right"}}>AMOUNT</span>
            <span style={{textAlign:"right"}}>SIGNAL</span>
          </div>

          {/* Feed */}
          <div style={{flex:1,overflowY:"auto"}}>
            {filteredTxs.length===0 ? (
              <div style={{textAlign:"center",padding:"60px 0",color:"#1e293b"}}>
                <div style={{fontSize:28,marginBottom:10}}>◈</div>
                <div style={{fontSize:9,letterSpacing:3}}>{running?"WAITING FOR TRANSACTIONS…":"FEED PAUSED"}</div>
              </div>
            ) : filteredTxs.map(tx=>(
              <TxRow key={tx.id} tx={tx} isNew={newIds.has(tx.id)}/>
            ))}
          </div>

          {/* Status bar */}
          <div style={{
            padding:"7px 16px",
            borderTop:"1px solid rgba(255,255,255,0.04)",
            display:"flex",gap:20,fontSize:8,color:"#1e293b",
            background:"rgba(0,0,0,0.45)",alignItems:"center",
          }}>
            <span style={{display:"flex",alignItems:"center",gap:5}}>
              <span style={{width:5,height:5,borderRadius:"50%",background:running?"#00d4aa":"#ff2055",animation:running?"pulse 1.5s infinite":"none"}}/>
              {running?"LIVE":"PAUSED"}
            </span>
            <span>POOL: <span style={{color:"#e2e8f0"}}>{selected.id}</span></span>
            <span>FEE: <span style={{color:"#a855f7"}}>{selected.fee}%</span></span>
            <span>TVL: <span style={{color:"#00d4aa"}}>{fmt(selected.tvl)}</span></span>
            <span>TXS: <span style={{color:"#00d4ff"}}>{filteredTxs.length}</span></span>
            <span style={{marginLeft:"auto",color:"#0f172a"}}>CLICK ROW FOR DETAILS · ESC CLOSES MODAL</span>
          </div>
        </div>
      </div>
    </div>
  );
}
