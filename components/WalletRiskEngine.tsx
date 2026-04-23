// Descripcion: components/WalletRiskEngine.tsx - codigo del sistema SWAT Protocol Web3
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

// ─── Mock data generator ───────────────────────────────────────────────────
const MOCK_WALLETS = {
  "5xot9PVkphiX2adznghwrAuxGs2zeWisNSxMW6hU6Hkj": {
    risk: { score: 87, level: "CRITICAL" },
    signals: {
      mixer_interaction: true,
      sanctioned_counterparty: true,
      rapid_fund_movement: true,
      new_wallet: false,
      high_volume: true,
      dormant_activation: false,
      tornado_cash: true,
      darknet_market: false,
    },
    edges: [
      { src: "5xot9PVkphiX2adznghwrAuxGs2zeWisNSxMW6hU6Hkj", dst: "3Qn7...Mixer", amount: 14.2, type: "mixer" },
      { src: "5xot9PVkphiX2adznghwrAuxGs2zeWisNSxMW6hU6Hkj", dst: "9xYm...OFAC", amount: 5.0, type: "sanctioned" },
      { src: "5xot9PVkphiX2adznghwrAuxGs2zeWisNSxMW6hU6Hkj", dst: "7kLp...Burner", amount: 0.5, type: "normal" },
      { src: "3Qn7...Mixer", dst: "BvRd...Clean", amount: 13.8, type: "mixer" },
      { src: "7kLp...Burner", dst: "AhTx...Exch", amount: 0.49, type: "normal" },
    ],
  },
  "vines1vzrYbzLMRdu58ou5XTby4qAqVRLmqo36NKPTg": {
    risk: { score: 23, level: "LOW" },
    signals: {
      mixer_interaction: false,
      sanctioned_counterparty: false,
      rapid_fund_movement: false,
      new_wallet: true,
      high_volume: false,
      dormant_activation: false,
      tornado_cash: false,
      darknet_market: false,
    },
    edges: [
      { src: "vines1vzrYbzLMRdu58ou5XTby4qAqVRLmqo36NKPTg", dst: "Cb9k...Stake", amount: 2.1, type: "normal" },
      { src: "vines1vzrYbzLMRdu58ou5XTby4qAqVRLmqo36NKPTg", dst: "Fp2x...DEX", amount: 0.8, type: "normal" },
    ],
  },
};

const generateMockData = (wallet) => {
  if (MOCK_WALLETS[wallet]) return { ...MOCK_WALLETS[wallet], wallet };
  const score = Math.floor(Math.random() * 100);
  const level = score > 75 ? "CRITICAL" : score > 50 ? "HIGH" : score > 25 ? "MEDIUM" : "LOW";
  const numEdges = Math.floor(Math.random() * 6) + 2;
  const edges = Array.from({ length: numEdges }, (_, i) => ({
    src: wallet,
    dst: `${Math.random().toString(36).slice(2, 6)}...${["DEX","Stake","Exch","Pool","Vault"][i % 5]}`,
    amount: parseFloat((Math.random() * 20).toFixed(2)),
    type: Math.random() > 0.8 ? "mixer" : Math.random() > 0.9 ? "sanctioned" : "normal",
  }));
  return {
    wallet,
    risk: { score, level },
    signals: {
      mixer_interaction: score > 60,
      sanctioned_counterparty: score > 80,
      rapid_fund_movement: score > 50,
      new_wallet: Math.random() > 0.7,
      high_volume: score > 70,
      dormant_activation: Math.random() > 0.8,
      tornado_cash: score > 85,
      darknet_market: score > 90,
    },
    edges,
  };
};

// ─── Force-directed graph (canvas-based, no lib needed) ────────────────────
function ForceGraph({ nodes, links, centerNode }) {
  const canvasRef = useRef(null);
  const stateRef = useRef({ nodes: [], links: [], animId: null });
  const [hovered, setHovered] = useState(null);

  useEffect(() => {
    if (!nodes.length) return;
    const W = canvasRef.current.offsetWidth;
    const H = canvasRef.current.offsetHeight;
    canvasRef.current.width = W;
    canvasRef.current.height = H;

    const simNodes = nodes.map((n, i) => ({
      ...n,
      x: W / 2 + (i === 0 ? 0 : (Math.random() - 0.5) * 200),
      y: H / 2 + (i === 0 ? 0 : (Math.random() - 0.5) * 200),
      vx: 0, vy: 0,
    }));
    const simLinks = links.map(l => ({
      ...l,
      source: simNodes.find(n => n.id === l.source),
      target: simNodes.find(n => n.id === l.target),
    })).filter(l => l.source && l.target);

    stateRef.current = { nodes: simNodes, links: simLinks };

    const tick = () => {
      const { nodes: sn, links: sl } = stateRef.current;
      // repulsion
      for (let i = 0; i < sn.length; i++) {
        for (let j = i + 1; j < sn.length; j++) {
          const dx = sn[j].x - sn[i].x, dy = sn[j].y - sn[i].y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = 3000 / (dist * dist);
          sn[i].vx -= (dx / dist) * force;
          sn[i].vy -= (dy / dist) * force;
          sn[j].vx += (dx / dist) * force;
          sn[j].vy += (dy / dist) * force;
        }
      }
      // attraction along links
      sl.forEach(l => {
        const dx = l.target.x - l.source.x, dy = l.target.y - l.source.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = (dist - 120) * 0.05;
        l.source.vx += (dx / dist) * force;
        l.source.vy += (dy / dist) * force;
        l.target.vx -= (dx / dist) * force;
        l.target.vy -= (dy / dist) * force;
      });
      // center gravity + damping + pin center node
      sn.forEach((n, i) => {
        if (i === 0) { n.x = W / 2; n.y = H / 2; n.vx = 0; n.vy = 0; return; }
        n.vx = (n.vx + (W / 2 - n.x) * 0.002) * 0.85;
        n.vy = (n.vy + (H / 2 - n.y) * 0.002) * 0.85;
        n.x = Math.max(30, Math.min(W - 30, n.x + n.vx));
        n.y = Math.max(30, Math.min(H - 30, n.y + n.vy));
      });

      // draw
      const ctx = canvasRef.current?.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, W, H);

      // links
      sl.forEach(l => {
        const color = l.type === "mixer" ? "#ff3366" : l.type === "sanctioned" ? "#ff6600" : "#00d4ff";
        ctx.beginPath();
        ctx.moveTo(l.source.x, l.source.y);
        ctx.lineTo(l.target.x, l.target.y);
        ctx.strokeStyle = color + "88";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        // arrow
        const angle = Math.atan2(l.target.y - l.source.y, l.target.x - l.source.x);
        const mx = (l.source.x + l.target.x) / 2, my = (l.source.y + l.target.y) / 2;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(mx - 8 * Math.cos(angle - 0.4), my - 8 * Math.sin(angle - 0.4));
        ctx.lineTo(mx - 8 * Math.cos(angle + 0.4), my - 8 * Math.sin(angle + 0.4));
        ctx.closePath();
        ctx.fillStyle = color + "cc";
        ctx.fill();
      });

      // nodes
      sn.forEach((n, i) => {
        const isCenter = i === 0;
        const r = isCenter ? 22 : 14;
        const color = isCenter ? "#a855f7" : "#00d4ff";
        // glow
        const grd = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, r * 2.5);
        grd.addColorStop(0, color + "55");
        grd.addColorStop(1, "transparent");
        ctx.beginPath();
        ctx.arc(n.x, n.y, r * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();
        // circle
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fillStyle = isCenter ? "#1a0a2e" : "#0a1a2e";
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();
        // label
        ctx.fillStyle = "#e2e8f0";
        ctx.font = isCenter ? "bold 9px monospace" : "8px monospace";
        ctx.textAlign = "center";
        const label = n.id.length > 12 ? n.id.slice(0, 6) + "…" + n.id.slice(-4) : n.id;
        ctx.fillText(label, n.x, n.y + r + 12);
      });

      stateRef.current.animId = requestAnimationFrame(tick);
    };

    if (stateRef.current.animId) cancelAnimationFrame(stateRef.current.animId);
    stateRef.current.animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(stateRef.current.animId);
  }, [nodes, links]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: "100%", height: "100%", display: "block" }}
    />
  );
}

// ─── Risk Gauge ────────────────────────────────────────────────────────────
function RiskGauge({ score }) {
  const color = score > 75 ? "#ff2055" : score > 50 ? "#ff6600" : score > 25 ? "#f59e0b" : "#00d4aa";
  const angle = -135 + (score / 100) * 270;
  const rad = (angle * Math.PI) / 180;
  const r = 70;
  const nx = 90 + r * Math.cos(rad);
  const ny = 90 + r * Math.sin(rad);

  return (
    <svg width="180" height="130" viewBox="0 0 180 130">
      <defs>
        <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#00d4aa" />
          <stop offset="40%" stopColor="#f59e0b" />
          <stop offset="75%" stopColor="#ff6600" />
          <stop offset="100%" stopColor="#ff2055" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      {/* Track */}
      <path d="M 20 90 A 70 70 0 0 1 160 90" fill="none" stroke="#1e293b" strokeWidth="12" strokeLinecap="round" />
      {/* Colored arc */}
      <path d="M 20 90 A 70 70 0 0 1 160 90" fill="none" stroke="url(#gaugeGrad)" strokeWidth="8" strokeLinecap="round" opacity="0.4" />
      {/* Needle */}
      <line x1="90" y1="90" x2={nx} y2={ny} stroke={color} strokeWidth="3" strokeLinecap="round" filter="url(#glow)" />
      <circle cx="90" cy="90" r="6" fill={color} filter="url(#glow)" />
      {/* Score */}
      <text x="90" y="118" textAnchor="middle" fill={color} fontSize="28" fontWeight="bold" fontFamily="monospace" filter="url(#glow)">{score}</text>
      <text x="90" y="130" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="monospace">RISK SCORE</text>
    </svg>
  );
}

// ─── Signal Badge ──────────────────────────────────────────────────────────
function SignalBadge({ label, active }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 8, padding: "6px 12px",
      background: active ? "rgba(255,32,85,0.12)" : "rgba(255,255,255,0.03)",
      border: `1px solid ${active ? "#ff205544" : "#1e293b"}`,
      borderRadius: 6, fontSize: 11, fontFamily: "monospace",
      color: active ? "#ff8099" : "#475569",
      transition: "all 0.3s",
    }}>
      <span style={{
        width: 7, height: 7, borderRadius: "50%",
        background: active ? "#ff2055" : "#334155",
        boxShadow: active ? "0 0 8px #ff2055" : "none",
        flexShrink: 0,
      }} />
      {label.replace(/_/g, " ").toUpperCase()}
    </div>
  );
}

// ─── Main App ──────────────────────────────────────────────────────────────
export default function SolanaRiskEngine({ onBack }) {
  const [wallet, setWallet] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [graphData, setGraphData] = useState({ nodes: [], links: [] });
  const [scanCount, setScanCount] = useState(0);

  const DEMO_WALLETS = [
    "5xot9PVkphiX2adznghwrAuxGs2zeWisNSxMW6hU6Hkj",
    "vines1vzrYbzLMRdu58ou5XTby4qAqVRLmqo36NKPTg",
  ];

  const scan = useCallback(async (w) => {
    const target = (w || wallet).trim();
    if (!target) { setError("Enter a wallet address"); return; }
    if (target.length < 10) { setError("Invalid wallet address"); return; }
    setError("");
    setLoading(true);
    setData(null);
    await new Promise(r => setTimeout(r, 900 + Math.random() * 600));
    const result = generateMockData(target);
    setData(result);
    setScanCount(c => c + 1);
    const nodeSet = new Set([result.wallet, ...result.edges.map(e => e.dst)]);
    setGraphData({
      nodes: [...nodeSet].map(id => ({ id })),
      links: result.edges.map(e => ({ source: e.src, target: e.dst, type: e.type })),
    });
    setLoading(false);
  }, [wallet]);

  const levelColors = { CRITICAL: "#ff2055", HIGH: "#ff6600", MEDIUM: "#f59e0b", LOW: "#00d4aa" };
  const levelColor = data ? levelColors[data.risk.level] : "#00d4ff";

  return (
    <div style={{
      minHeight: "100vh",
      background: "#030712",
      backgroundImage: `
        radial-gradient(ellipse at 20% 20%, rgba(88,28,220,0.15) 0%, transparent 50%),
        radial-gradient(ellipse at 80% 80%, rgba(0,212,255,0.08) 0%, transparent 50%),
        repeating-linear-gradient(0deg, transparent, transparent 40px, rgba(255,255,255,0.01) 40px, rgba(255,255,255,0.01) 41px),
        repeating-linear-gradient(90deg, transparent, transparent 40px, rgba(255,255,255,0.01) 40px, rgba(255,255,255,0.01) 41px)
      `,
      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
      color: "#e2e8f0",
      padding: "0 0 60px",
    }}>
      {/* Header */}
      <div style={{
        borderBottom: "1px solid rgba(0,212,255,0.1)",
        padding: "20px 32px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "rgba(3,7,18,0.8)",
        backdropFilter: "blur(12px)",
        position: "sticky", top: 0, zIndex: 100,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button 
            onClick={onBack}
            style={{
              background: "transparent", border: "1px solid rgba(0,212,255,0.3)", borderRadius: "4px",
              color: "#00d4ff", padding: "6px 12px", cursor: "pointer", marginRight: "16px",
              fontSize: "12px", fontFamily: "monospace"
            }}
          >
            ⟵ VOLVER
          </button>
          <div style={{
            width: 36, height: 36, borderRadius: 8,
            background: "linear-gradient(135deg, #7c3aed, #00d4ff)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18,
          }}>⬡</div>
          <div>
            <div style={{ fontSize: 16, fontWeight: "bold", letterSpacing: 1, color: "#e2e8f0" }}>
              SOLANA RISK ENGINE
            </div>
            <div style={{ fontSize: 9, color: "#475569", letterSpacing: 3 }}>PRO · BLOCKCHAIN ANALYTICS</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 20, fontSize: 10, color: "#475569" }}>
          <span>SCANS: <span style={{ color: "#00d4ff" }}>{scanCount}</span></span>
          <span>NET: <span style={{ color: "#00d4aa" }}>● MAINNET</span></span>
          <span>MODE: <span style={{ color: "#a855f7" }}>DEMO</span></span>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px 0" }}>
        {/* Search */}
        <div style={{ marginBottom: 40 }}>
          <div style={{ fontSize: 11, color: "#475569", letterSpacing: 2, marginBottom: 12 }}>
            // WALLET ADDRESS SCANNER
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <input
              value={wallet}
              onChange={e => setWallet(e.target.value)}
              onKeyDown={e => e.key === "Enter" && scan()}
              placeholder="Enter Solana wallet address..."
              style={{
                flex: 1, minWidth: 280,
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(0,212,255,0.2)",
                borderRadius: 8, padding: "14px 18px",
                color: "#e2e8f0", fontSize: 13, fontFamily: "monospace",
                outline: "none",
                transition: "border-color 0.2s",
              }}
              onFocus={e => e.target.style.borderColor = "rgba(0,212,255,0.6)"}
              onBlur={e => e.target.style.borderColor = "rgba(0,212,255,0.2)"}
            />
            <button
              onClick={() => scan()}
              disabled={loading}
              style={{
                padding: "14px 28px",
                background: loading ? "rgba(168,85,247,0.2)" : "linear-gradient(135deg, #7c3aed, #4f46e5)",
                border: "1px solid rgba(168,85,247,0.4)",
                borderRadius: 8, color: "#e2e8f0", fontSize: 12,
                fontFamily: "monospace", cursor: loading ? "not-allowed" : "pointer",
                fontWeight: "bold", letterSpacing: 1,
                boxShadow: loading ? "none" : "0 0 20px rgba(124,58,237,0.4)",
                transition: "all 0.2s",
              }}
            >
              {loading ? "SCANNING..." : "SCAN →"}
            </button>
          </div>
          {error && <div style={{ color: "#ff2055", fontSize: 11, marginTop: 8 }}>⚠ {error}</div>}

          {/* Demo wallets */}
          <div style={{ marginTop: 14, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ fontSize: 10, color: "#475569" }}>DEMO:</span>
            {DEMO_WALLETS.map(w => (
              <button key={w} onClick={() => { setWallet(w); scan(w); }} style={{
                background: "transparent", border: "1px solid #1e293b",
                borderRadius: 4, padding: "4px 10px", color: "#64748b",
                fontSize: 10, fontFamily: "monospace", cursor: "pointer",
              }}>
                {w.slice(0, 8)}…{w.slice(-4)}
              </button>
            ))}
          </div>
        </div>

        {/* Loading state */}
        {loading && (
          <div style={{ textAlign: "center", padding: "80px 0", color: "#475569" }}>
            <div style={{ fontSize: 32, marginBottom: 16, animation: "spin 1s linear infinite" }}>⬡</div>
            <div style={{ fontSize: 11, letterSpacing: 3 }}>ANALYZING ON-CHAIN ACTIVITY...</div>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        )}

        {/* Results */}
        {data && !loading && (
          <div style={{ animation: "fadeIn 0.4s ease" }}>
            <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }`}</style>

            {/* Top row */}
            <div style={{ display: "grid", gridTemplateColumns: "200px 1fr", gap: 16, marginBottom: 16 }}>
              {/* Score card */}
              <div style={{
                background: "rgba(255,255,255,0.03)", border: `1px solid ${levelColor}33`,
                borderRadius: 12, padding: "24px 16px", textAlign: "center",
                boxShadow: `0 0 30px ${levelColor}15`,
              }}>
                <RiskGauge score={data.risk.score} />
                <div style={{
                  marginTop: 8, fontSize: 13, fontWeight: "bold",
                  color: levelColor, letterSpacing: 2,
                  textShadow: `0 0 12px ${levelColor}`,
                }}>
                  {data.risk.level}
                </div>
              </div>

              {/* Wallet info */}
              <div style={{
                background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: 12, padding: 24,
              }}>
                <div style={{ fontSize: 10, color: "#475569", letterSpacing: 2, marginBottom: 12 }}>TARGET WALLET</div>
                <div style={{ fontSize: 13, color: "#00d4ff", wordBreak: "break-all", marginBottom: 20, lineHeight: 1.6 }}>
                  {data.wallet}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
                  {[
                    { label: "SCORE", value: data.risk.score + "/100" },
                    { label: "CONNECTIONS", value: data.edges.length },
                    { label: "SIGNALS ACTIVE", value: Object.values(data.signals).filter(Boolean).length },
                  ].map(stat => (
                    <div key={stat.label} style={{ background: "rgba(0,0,0,0.3)", borderRadius: 8, padding: "12px 14px" }}>
                      <div style={{ fontSize: 9, color: "#475569", letterSpacing: 1, marginBottom: 4 }}>{stat.label}</div>
                      <div style={{ fontSize: 20, fontWeight: "bold", color: levelColor }}>{stat.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Graph + Signals row */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 16, marginBottom: 16 }}>
              {/* Graph */}
              <div style={{
                background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: 12, overflow: "hidden",
              }}>
                <div style={{
                  padding: "14px 20px", borderBottom: "1px solid rgba(255,255,255,0.05)",
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                }}>
                  <span style={{ fontSize: 10, color: "#64748b", letterSpacing: 2 }}>TRANSACTION GRAPH</span>
                  <div style={{ display: "flex", gap: 16, fontSize: 9, color: "#475569" }}>
                    <span><span style={{ color: "#ff3366" }}>●</span> MIXER</span>
                    <span><span style={{ color: "#ff6600" }}>●</span> SANCTIONED</span>
                    <span><span style={{ color: "#00d4ff" }}>●</span> NORMAL</span>
                  </div>
                </div>
                <div style={{ height: 320 }}>
                  <ForceGraph nodes={graphData.nodes} links={graphData.links} centerNode={data.wallet} />
                </div>
              </div>

              {/* Signals */}
              <div style={{
                background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: 12, padding: 20,
              }}>
                <div style={{ fontSize: 10, color: "#64748b", letterSpacing: 2, marginBottom: 16 }}>RISK SIGNALS</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {Object.entries(data.signals).map(([key, val]) => (
                    <SignalBadge key={key} label={key} active={val} />
                  ))}
                </div>
              </div>
            </div>

            {/* Edges table */}
            <div style={{
              background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: 12, overflow: "hidden",
            }}>
              <div style={{ padding: "14px 20px", borderBottom: "1px solid rgba(255,255,255,0.05)", fontSize: 10, color: "#64748b", letterSpacing: 2 }}>
                TRANSACTION EDGES
              </div>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
                  <thead>
                    <tr style={{ background: "rgba(0,0,0,0.3)" }}>
                      {["SOURCE", "DESTINATION", "AMOUNT (SOL)", "TYPE"].map(h => (
                        <th key={h} style={{ padding: "10px 16px", textAlign: "left", color: "#475569", fontWeight: "normal", letterSpacing: 1, fontSize: 9 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.edges.map((e, i) => {
                      const typeColor = e.type === "mixer" ? "#ff3366" : e.type === "sanctioned" ? "#ff6600" : "#00d4ff";
                      return (
                        <tr key={`${e.src}-${e.dst}-${e.amount}-${i}`} style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}>
                          <td style={{ padding: "10px 16px", color: "#a855f7", fontFamily: "monospace" }}>{e.src.slice(0, 12)}…</td>
                          <td style={{ padding: "10px 16px", color: "#00d4ff", fontFamily: "monospace" }}>{e.dst}</td>
                          <td style={{ padding: "10px 16px", color: "#e2e8f0" }}>{e.amount}</td>
                          <td style={{ padding: "10px 16px" }}>
                            <span style={{ color: typeColor, background: typeColor + "15", border: `1px solid ${typeColor}33`, borderRadius: 4, padding: "2px 8px", fontSize: 9, letterSpacing: 1 }}>
                              {e.type.toUpperCase()}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Empty state */}
        {!data && !loading && (
          <div style={{ textAlign: "center", padding: "80px 0", color: "#1e293b" }}>
            <div style={{ fontSize: 64, marginBottom: 20, opacity: 0.3 }}>⬡</div>
            <div style={{ fontSize: 12, letterSpacing: 3, color: "#334155" }}>ENTER A WALLET ADDRESS TO BEGIN ANALYSIS</div>
          </div>
        )}
      </div>
    </div>
  );
}
