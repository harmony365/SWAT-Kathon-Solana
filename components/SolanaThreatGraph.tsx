// Descripcion: components/SolanaThreatGraph.tsx - codigo del sistema SWAT Protocol Web3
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
'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

type SolanaThreatGraphProps = {
  onBack: () => void;
};

type ThreatNode = {
  id: string;
  label: string;
  type: 'wallet' | 'pool' | 'bridge' | 'program' | 'token';
  risk: number;
  tags?: string[];
  tvl?: string;
  x: number;
  y: number;
};

type ThreatEdge = {
  from: string;
  to: string;
  type: string;
  active: boolean;
};

type Particle = {
  from: { x: number; y: number };
  to: { x: number; y: number };
  t: number;
  color: string;
  speed: number;
};

type TooltipState = {
  visible: boolean;
  node: ThreatNode | null;
  x: number;
  y: number;
};

type AlertItem = {
  type: string;
  typeClass: string;
  severityClass: string;
  severity: string;
  confidence: string;
  time: string;
  scopeLabel: string;
  scopeValue: string;
  desc: string;
};

const NODES: ThreatNode[] = [
  { id: 'w1', label: '7xKq…m3Pz', type: 'wallet', risk: 91, tags: ['MEV Bot', 'Flagged'], x: 0.35, y: 0.38 },
  { id: 'w2', label: 'BcR4…9kLm', type: 'wallet', risk: 74, tags: ['LP Dominant'], x: 0.5, y: 0.28 },
  { id: 'w3', label: 'Victim', type: 'wallet', risk: 12, tags: ['Normal'], x: 0.35, y: 0.62 },
  { id: 'w4', label: 'K9Zm…xPqR', type: 'wallet', risk: 68, tags: ['Bridge Relay'], x: 0.72, y: 0.45 },
  { id: 'w5', label: 'Hb8T…j2Ks', type: 'wallet', risk: 55, tags: ['Wash Cluster'], x: 0.62, y: 0.72 },
  { id: 'w6', label: 'Mq7L…n4Wv', type: 'wallet', risk: 55, tags: ['Wash Cluster'], x: 0.48, y: 0.78 },
  { id: 'p1', label: 'SOL/USDC\nRaydium', type: 'pool', risk: 78, tvl: '$42M', x: 0.35, y: 0.5 },
  { id: 'p2', label: 'mSOL/USDT\nOrca', type: 'pool', risk: 61, tvl: '$8M', x: 0.55, y: 0.52 },
  { id: 'p3', label: 'BONK/SOL\nJupiter', type: 'pool', risk: 55, tvl: '$3M', x: 0.55, y: 0.65 },
  { id: 'b1', label: 'Wormhole\nBridge', type: 'bridge', risk: 64, x: 0.78, y: 0.32 },
  { id: 'pr1', label: 'Pyth Oracle', type: 'program', risk: 38, x: 0.22, y: 0.32 },
  { id: 'pr2', label: 'Raydium AMM', type: 'program', risk: 20, x: 0.22, y: 0.62 },
  { id: 't1', label: 'RAY', type: 'token', risk: 30, x: 0.78, y: 0.68 },
];

const EDGES: ThreatEdge[] = [
  { from: 'w1', to: 'p1', type: 'sandwich', active: true },
  { from: 'w3', to: 'p1', type: 'swap', active: false },
  { from: 'w2', to: 'p2', type: 'lp_dominant', active: true },
  { from: 'w4', to: 'b1', type: 'bridge', active: true },
  { from: 'w1', to: 'w4', type: 'transfer', active: true },
  { from: 'p1', to: 'pr2', type: 'program_call', active: false },
  { from: 'p1', to: 'pr1', type: 'oracle_query', active: false },
  { from: 'w5', to: 'p3', type: 'wash', active: true },
  { from: 'w6', to: 'p3', type: 'wash', active: true },
  { from: 'w5', to: 'w6', type: 'collude', active: true },
  { from: 'p2', to: 't1', type: 'lp', active: false },
  { from: 'b1', to: 'w4', type: 'bridge_out', active: true },
];

const ALERTS: AlertItem[] = [
  {
    type: 'Sandwich Attack',
    typeClass: 'type-sandwich',
    severityClass: 'sev-critical',
    severity: 'CRITICAL',
    confidence: '94%',
    time: '14s ago',
    scopeLabel: 'Pool',
    scopeValue: 'SOL/USDC · Raydium',
    desc: 'Attacker controls front/back txs. Victim slippage extracted ~$2,840.',
  },
  {
    type: 'LP Concentration',
    typeClass: 'type-lp',
    severityClass: 'sev-high',
    severity: 'HIGH',
    confidence: '81%',
    time: '2m ago',
    scopeLabel: 'Pool',
    scopeValue: 'mSOL/USDT · Orca',
    desc: '1 wallet controls 43% of pool liquidity. Structural rug risk.',
  },
  {
    type: 'Whale Exit',
    typeClass: 'type-whale',
    severityClass: 'sev-high',
    severity: 'HIGH',
    confidence: '76%',
    time: '5m ago',
    scopeLabel: 'Pool',
    scopeValue: 'RAY/SOL · Raydium',
    desc: '$4.2M LP withdrawal in 2 txs. TVL -38% in 3 min.',
  },
  {
    type: 'Bridge Flow',
    typeClass: 'type-bridge',
    severityClass: 'sev-medium',
    severity: 'MEDIUM',
    confidence: '68%',
    time: '11m ago',
    scopeLabel: 'Bridge',
    scopeValue: 'Wormhole → Ethereum',
    desc: '3 wallets bridged $1.8M out within 8 min. Post-extraction pattern.',
  },
  {
    type: 'Wash Trading',
    typeClass: 'type-wash',
    severityClass: 'sev-medium',
    severity: 'MEDIUM',
    confidence: '71%',
    time: '18m ago',
    scopeLabel: 'Pool',
    scopeValue: 'BONK/SOL · Jupiter',
    desc: 'Circular txs between 4 wallets. Volume inflation +320%.',
  },
  {
    type: 'Oracle Manipulation',
    typeClass: 'type-oracle',
    severityClass: 'sev-medium',
    severity: 'HIGH',
    confidence: '58%',
    time: '31m ago',
    scopeLabel: 'Feed',
    scopeValue: 'Pyth SOL/USD',
    desc: 'Price spike +4.2% deviation from Chainlink. Possible oracle attack probe.',
  },
];

const POOLS = [
  { name: 'SOL/USDC', dex: 'Raydium', tvl: '$42M', risk: 78 },
  { name: 'mSOL/USDT', dex: 'Orca', tvl: '$8M', risk: 61 },
  { name: 'BONK/SOL', dex: 'Jupiter', tvl: '$3M', risk: 55 },
  { name: 'RAY/SOL', dex: 'Raydium', tvl: '$6M', risk: 48 },
  { name: 'USDC/USDT', dex: 'Orca', tvl: '$120M', risk: 12 },
];

const NODE_COLORS: Record<ThreatNode['type'], string> = {
  wallet: '#ff3b5c',
  pool: '#00e5ff',
  bridge: '#b47cff',
  program: '#00d68f',
  token: '#ffad1f',
};

const EDGE_COLORS: Record<string, string> = {
  sandwich: '#ff3b5c',
  lp_dominant: '#ffad1f',
  bridge: '#b47cff',
  bridge_out: '#b47cff',
  transfer: '#ff7832',
  wash: '#ff7832',
  collude: '#ff3b5c',
  swap: '#5a6272',
  program_call: '#3a4252',
  oracle_query: '#3a4252',
  lp: '#3a4252',
};

function nodeRadius(node: ThreatNode) {
  if (node.type === 'pool') return 20;
  if (node.type === 'bridge') return 16;
  if (node.id === 'w1') return 18;
  return 13;
}

function nodePos(node: ThreatNode, width: number, height: number) {
  return { x: node.x * width, y: node.y * height };
}

export default function SolanaThreatGraph({ onBack }: SolanaThreatGraphProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameRef = useRef<number | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const hoveredNodeRef = useRef<ThreatNode | null>(null);
  const selectedNodeRef = useRef<ThreatNode | null>(null);
  const widthRef = useRef(0);
  const heightRef = useRef(0);
  const dprRef = useRef(1);
  const slotRef = useRef(312847291);

  const [tooltip, setTooltip] = useState<TooltipState>({ visible: false, node: null, x: 0, y: 0 });
  const [activeTab, setActiveTab] = useState<'alerts' | 'pools'>('alerts');
  const [selectedAlertIndex, setSelectedAlertIndex] = useState(0);
  const [activeFilters, setActiveFilters] = useState<Record<string, boolean>>({
    '1hop': true,
    '2hop': false,
    '3hop': false,
    highrisk: false,
    active: false,
  });
  const [slot, setSlot] = useState(slotRef.current.toLocaleString());
  const [tps, setTps] = useState('2,847');
  const [riskScore, setRiskScore] = useState(78);

  const riskBadge = useMemo(() => {
    if (riskScore > 85) return { label: 'CRITICAL', className: 'badge-critical' };
    if (riskScore > 65) return { label: 'HIGH', className: 'badge-high' };
    if (riskScore > 40) return { label: 'MEDIUM', className: 'badge-medium' };
    return { label: 'LOW', className: 'badge-low' };
  }, [riskScore]);

  useEffect(() => {
    const slotTimer = setInterval(() => {
      slotRef.current += Math.floor(Math.random() * 3) + 1;
      setSlot(slotRef.current.toLocaleString());
      const nextTps = 2400 + Math.floor(Math.random() * 800);
      setTps(nextTps.toLocaleString());
    }, 400);

    return () => clearInterval(slotTimer);
  }, []);

  useEffect(() => {
    const riskTimer = setInterval(() => {
      const target = 65 + Math.floor(Math.random() * 25);
      setRiskScore((prev) => prev + (target - prev) * 0.35);
    }, 1500);
    return () => clearInterval(riskTimer);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      widthRef.current = rect.width;
      heightRef.current = rect.height;
      dprRef.current = dpr;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawEdge = (edge: ThreatEdge) => {
      const from = NODES.find((n) => n.id === edge.from);
      const to = NODES.find((n) => n.id === edge.to);
      if (!from || !to) return;
      const fp = nodePos(from, widthRef.current, heightRef.current);
      const tp = nodePos(to, widthRef.current, heightRef.current);
      const color = EDGE_COLORS[edge.type] || '#3a4252';

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(fp.x, fp.y);
      ctx.lineTo(tp.x, tp.y);
      ctx.strokeStyle = edge.active ? color : '#1e2229';
      ctx.lineWidth = edge.active ? 1.5 : 0.8;
      if (edge.active) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 6;
      }
      ctx.stroke();
      ctx.restore();

      if (edge.active) {
        const angle = Math.atan2(tp.y - fp.y, tp.x - fp.x);
        const r = nodeRadius(to);
        const ax = tp.x - Math.cos(angle) * (r + 4);
        const ay = tp.y - Math.sin(angle) * (r + 4);
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-7, -3.5);
        ctx.lineTo(-7, 3.5);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 4;
        ctx.fill();
        ctx.restore();
      }
    };

    const drawNode = (node: ThreatNode) => {
      const { x, y } = nodePos(node, widthRef.current, heightRef.current);
      const r = nodeRadius(node);
      const color = NODE_COLORS[node.type] || '#5a6272';
      const isHovered = hoveredNodeRef.current?.id === node.id;
      const isSelected = selectedNodeRef.current?.id === node.id;
      const isSuspect = node.id === 'w1';

      ctx.save();

      if (node.risk > 70) {
        ctx.beginPath();
        ctx.arc(x, y, r + 10, 0, Math.PI * 2);
        const g = ctx.createRadialGradient(x, y, r, x, y, r + 10);
        g.addColorStop(0, 'rgba(255,59,92,0.2)');
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.fill();
      }

      if (isSuspect) {
        const t = Date.now() / 1000;
        const pulse = (Math.sin(t * 2) + 1) / 2;
        ctx.beginPath();
        ctx.arc(x, y, r + 8 + pulse * 8, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,59,92,${0.4 + pulse * 0.3})`;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (isHovered || isSelected) {
        ctx.beginPath();
        ctx.arc(x, y, r + 5, 0, Math.PI * 2);
        ctx.strokeStyle = isSelected ? '#fff' : color;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.beginPath();
      if (node.type === 'pool') {
        for (let i = 0; i < 6; i += 1) {
          const a = i * (Math.PI / 3) - Math.PI / 6;
          if (i === 0) ctx.moveTo(x + r * Math.cos(a), y + r * Math.sin(a));
          else ctx.lineTo(x + r * Math.cos(a), y + r * Math.sin(a));
        }
        ctx.closePath();
      } else if (node.type === 'bridge') {
        ctx.moveTo(x, y - r);
        ctx.lineTo(x + r, y);
        ctx.lineTo(x, y + r);
        ctx.lineTo(x - r, y);
        ctx.closePath();
      } else if (node.type === 'program') {
        ctx.rect(x - r, y - r, r * 2, r * 2);
      } else {
        ctx.arc(x, y, r, 0, Math.PI * 2);
      }

      ctx.fillStyle = '#0d0f12';
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = node.risk > 70 ? 2 : 1.5;
      if (isHovered) ctx.lineWidth = 2.5;
      ctx.shadowColor = color;
      ctx.shadowBlur = node.risk > 70 ? 12 : 6;
      ctx.stroke();
      ctx.shadowBlur = 0;

      if (node.risk > 60) {
        ctx.beginPath();
        ctx.arc(x + r - 3, y - r + 3, 4, 0, Math.PI * 2);
        ctx.fillStyle = node.risk > 80 ? '#ff3b5c' : '#ffad1f';
        ctx.fill();
      }

      ctx.restore();
      ctx.save();
      const lines = node.label.split('\n');
      const yOffset = r + 14;
      ctx.font = '10px monospace';
      ctx.textAlign = 'center';
      lines.forEach((line, index) => {
        const ly = y + yOffset + index * 12;
        ctx.shadowColor = 'rgba(0,0,0,0.8)';
        ctx.shadowBlur = 4;
        ctx.fillStyle = isHovered ? '#e8ecf2' : '#5a6272';
        ctx.fillText(line, x, ly);
      });
      ctx.restore();
    };

    const spawnParticles = () => {
      EDGES.filter((e) => e.active).forEach((edge) => {
        if (Math.random() < 0.05) {
          const from = NODES.find((n) => n.id === edge.from);
          const to = NODES.find((n) => n.id === edge.to);
          if (from && to) {
            particlesRef.current.push({
              from: nodePos(from, widthRef.current, heightRef.current),
              to: nodePos(to, widthRef.current, heightRef.current),
              t: 0,
              color: EDGE_COLORS[edge.type] || '#fff',
              speed: 0.005 + Math.random() * 0.01,
            });
          }
        }
      });
      particlesRef.current = particlesRef.current.filter((p) => p.t <= 1);
    };

    const drawParticles = () => {
      particlesRef.current.forEach((p) => {
        p.t += p.speed;
        const x = p.from.x + (p.to.x - p.from.x) * p.t;
        const y = p.from.y + (p.to.y - p.from.y) * p.t;
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;
        ctx.fill();
        ctx.shadowBlur = 0;
      });
    };

    const draw = () => {
      ctx.clearRect(0, 0, widthRef.current, heightRef.current);
      EDGES.forEach(drawEdge);
      drawParticles();
      NODES.forEach(drawNode);
      spawnParticles();
      frameRef.current = window.requestAnimationFrame(draw);
    };

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      hoveredNodeRef.current = null;

      for (const node of NODES) {
        const { x, y } = nodePos(node, widthRef.current, heightRef.current);
        if (Math.hypot(mx - x, my - y) < nodeRadius(node) + 6) {
          hoveredNodeRef.current = node;
          break;
        }
      }

      canvas.style.cursor = hoveredNodeRef.current ? 'pointer' : 'crosshair';
      if (!hoveredNodeRef.current) {
        setTooltip({ visible: false, node: null, x: 0, y: 0 });
        return;
      }

      let tx = mx + 14;
      let ty = my - 10;
      if (tx + 220 > widthRef.current) tx = mx - 230;
      if (ty + 160 > heightRef.current) ty = my - 160;

      setTooltip({
        visible: true,
        node: hoveredNodeRef.current,
        x: tx,
        y: ty,
      });
    };

    const onClick = () => {
      if (hoveredNodeRef.current) {
        selectedNodeRef.current = hoveredNodeRef.current;
      }
    };

    const onLeave = () => {
      hoveredNodeRef.current = null;
      setTooltip({ visible: false, node: null, x: 0, y: 0 });
    };

    resize();
    draw();
    window.addEventListener('resize', resize);
    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('click', onClick);
    canvas.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('click', onClick);
      canvas.removeEventListener('mouseleave', onLeave);
      if (frameRef.current) {
        window.cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);

  const roundedRisk = Math.round(riskScore);
  const tooltipRiskColor = tooltip.node
    ? tooltip.node.risk > 80
      ? 'var(--danger)'
      : tooltip.node.risk > 60
        ? 'var(--warn)'
        : 'var(--ok)'
    : 'var(--text)';

  return (
    <div className="threat-root">
      <div className="scan-line"></div>

      <div id="app">
        <header>
          <div className="logo-wrap">
            <button className="back-btn" onClick={onBack}>
              ⟵ VOLVER
            </button>
            <div className="logo">Forens<span>IQ</span></div>
          </div>

          <div className="header-stats">
            <div className="hstat">
              <div className="hstat-label">Active Pools</div>
              <div className="hstat-val">1,847</div>
            </div>
            <div className="hstat">
              <div className="hstat-label">High Risk</div>
              <div className="hstat-val danger">12</div>
            </div>
            <div className="hstat">
              <div className="hstat-label">Critical Alerts</div>
              <div className="hstat-val danger">3</div>
            </div>
            <div className="hstat">
              <div className="hstat-label">Monitored Wallets</div>
              <div className="hstat-val warn">4,291</div>
            </div>
            <div className="hstat">
              <div className="hstat-label">TPS</div>
              <div className="hstat-val ok">{tps}</div>
            </div>
            <div className="hstat">
              <div className="hstat-label">Slot</div>
              <div className="hstat-val">{slot}</div>
            </div>
          </div>
          <div className="header-right">
            <div className="live-badge"><span className="live-dot"></span>LIVE</div>
            <div className="network-tag">MAINNET-BETA</div>
          </div>
        </header>

        <div className="body">
          <div className="panel">
            <div className="panel-header">
              <div className="panel-title">Risk Radar</div>
              <div className="panel-count">9 SIGNALS</div>
            </div>

            <div className="panel-body">
              <div className="risk-widget">
                <div className="risk-top">
                  <div className="risk-number">{roundedRisk}</div>
                  <div className={`risk-badge ${riskBadge.className}`}>{riskBadge.label}</div>
                </div>
                <div className="risk-trend">
                  <span className="trend-arrow">↑</span>
                  <span>+12 in last 5 min</span>
                </div>
                <div className="risk-bar-track">
                  <div className="risk-bar-fill" style={{ width: `${roundedRisk}%` }}></div>
                </div>
                <div className="risk-signals-label">Top contributing signals</div>
                <div className="risk-signal-row">
                  <span className="signal-name">Sandwich Attack</span>
                  <span className="signal-weight w-danger">+32</span>
                </div>
                <div className="risk-signal-row">
                  <span className="signal-name">LP Concentration</span>
                  <span className="signal-weight w-danger">+24</span>
                </div>
                <div className="risk-signal-row">
                  <span className="signal-name">Whale Exit</span>
                  <span className="signal-weight w-warn">+14</span>
                </div>
              </div>

              <div className="tabs">
                <button className={`tab ${activeTab === 'alerts' ? 'active' : ''}`} onClick={() => setActiveTab('alerts')}>
                  Alerts
                </button>
                <button className={`tab ${activeTab === 'pools' ? 'active' : ''}`} onClick={() => setActiveTab('pools')}>
                  Pools
                </button>
              </div>

              {activeTab === 'alerts' && (
                <div>
                  {ALERTS.map((alert, index) => (
                    <div
                      key={`${alert.type}-${alert.time}`}
                      className={`alert-item ${alert.severityClass} ${selectedAlertIndex === index ? 'active' : ''}`}
                      onClick={() => setSelectedAlertIndex(index)}
                    >
                      <div className="alert-header">
                        <span className={`alert-type ${alert.typeClass}`}>{alert.type}</span>
                        <span className="alert-time">{alert.time}</span>
                      </div>
                      <div className="alert-pool">
                        {alert.scopeLabel}: <span>{alert.scopeValue}</span>
                      </div>
                      <div className="alert-desc">{alert.desc}</div>
                      <div className="alert-conf">
                        <span className="conf-pill conf-sev">{alert.severity}</span>
                        <span className="conf-pill conf-cer">CONF {alert.confidence}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'pools' && (
                <div className="pools-table">
                  <div className="pool-head">
                    <span>Pool</span>
                    <span>TVL</span>
                    <span>Risk</span>
                  </div>
                  {POOLS.map((pool) => {
                    let riskColor = 'var(--ok)';
                    if (pool.risk > 70) riskColor = 'var(--danger)';
                    else if (pool.risk > 55) riskColor = 'var(--warn)';

                    return (
                      <div className="pool-row" key={pool.name}>
                        <div className="pool-col-name">
                          <div>{pool.name}</div>
                          <div>{pool.dex}</div>
                        </div>
                        <div className="pool-col-tvl">{pool.tvl}</div>
                        <div className="pool-col-risk" style={{ color: riskColor }}>
                          {pool.risk}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="graph-panel">
            <div className="graph-toolbar">
              {[
                ['1hop', '1 Hop', false],
                ['2hop', '2 Hops', false],
                ['3hop', '3 Hops', false],
                ['highrisk', 'High Risk Only', true],
                ['active', 'Active Signals', true],
              ].map(([key, label, isDanger]) => (
                <button
                  key={key}
                  className={`filter-btn ${activeFilters[key] ? 'active' : ''} ${isDanger ? 'danger-filter' : ''}`}
                  onClick={() => setActiveFilters((prev) => ({ ...prev, [key]: !prev[key] }))}
                >
                  {label}
                </button>
              ))}
              <div className="toolbar-spacer"></div>
              <div className="graph-legend">
                <span><span className="legend-dot wallet"></span>Wallet</span>
                <span><span className="legend-dot pool"></span>Pool</span>
                <span><span className="legend-dot bridge"></span>Bridge</span>
                <span><span className="legend-dot program"></span>Program</span>
                <span><span className="legend-dot token"></span>Token</span>
              </div>
            </div>
            <canvas ref={canvasRef}></canvas>
            <div className={`tooltip ${tooltip.visible ? 'visible' : ''}`} style={{ left: tooltip.x, top: tooltip.y }}>
              {tooltip.node && (
                <>
                  <div className="tooltip-title">{tooltip.node.label.replace('\n', ' / ')}</div>
                  <div className="tooltip-row"><span>Type</span><span>{tooltip.node.type.toUpperCase()}</span></div>
                  <div className="tooltip-row">
                    <span>Risk Score</span>
                    <span style={{ color: tooltipRiskColor, fontWeight: 700 }}>{tooltip.node.risk}</span>
                  </div>
                  {tooltip.node.tvl && <div className="tooltip-row"><span>TVL</span><span>{tooltip.node.tvl}</span></div>}
                  {tooltip.node.tags && (
                    <div className="tooltip-tags">
                      {tooltip.node.tags.map((tag) => (
                        <span key={tag} className="tooltip-tag">{tag}</span>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <div className="panel-title">Incident View</div>
            </div>

            <div className="timeline-section">
              <div className="timeline-label">Attack Timeline</div>
              <div className="timeline-track">
                <div className="t-event active"><span className="t-time">T+0</span><span className="t-text">Sandwich bot enters mempool</span></div>
                <div className="t-event danger"><span className="t-time">T+2s</span><span className="t-text">Anomalous volume spike SOL/USDC</span></div>
                <div className="t-event danger"><span className="t-time">T+4s</span><span className="t-text">Front-run tx confirmed slot 312,847,241</span></div>
                <div className="t-event danger"><span className="t-time">T+5s</span><span className="t-text">Victim swap executed (+2.4% slippage)</span></div>
                <div className="t-event warn"><span className="t-time">T+6s</span><span className="t-text">Back-run tx. Extraction ~$2,840</span></div>
                <div className="t-event warn"><span className="t-time">T+18s</span><span className="t-text">Funds moved to intermediary wallet</span></div>
                <div className="t-event"><span className="t-time dim">T+2m</span><span className="t-text dim">Bridge transfer pending…</span></div>
              </div>
            </div>

            <div className="panel-body">
              <div className="wallet-section">
                <div className="wallet-section-title">Flagged Wallet</div>
                <div className="wallet-id">7xKq…m3Pz <span>(MEV Bot #14)</span></div>
                <div className="wallet-score-row">
                  <div className="wallet-score-num">91</div>
                  <div>
                    <div className="risk-badge badge-critical wallet-badge">CRITICAL</div>
                    <div className="wallet-tags">
                      <span className="wtag wtag-mev">MEV Bot</span>
                      <span className="wtag wtag-scam">Flagged</span>
                    </div>
                  </div>
                </div>
                <div className="stat-grid">
                  <div className="stat-cell"><div className="stat-cell-label">Vol (24h)</div><div className="stat-cell-val">$1.2M</div></div>
                  <div className="stat-cell"><div className="stat-cell-label">Tx Count</div><div className="stat-cell-val">847</div></div>
                  <div className="stat-cell"><div className="stat-cell-label">First Seen</div><div className="stat-cell-val">3d ago</div></div>
                  <div className="stat-cell"><div className="stat-cell-label">Risk Hops</div><div className="stat-cell-val danger">2 hops</div></div>
                </div>
              </div>

              <div className="wallet-section">
                <div className="wallet-section-title">Attack Vector</div>
                <div className="attack-box">
                  <div className="attack-title">Sandwich / MEV</div>
                  <div className="attack-desc">Front-run + back-run en mismo slot. Extracción por slippage. Vector confirmado por secuencia de firma en slots 312,847,241–243.</div>
                </div>
              </div>

              <div className="action-box">
                <div className="action-box-label">⚠ Recommended Action</div>
                <div className="action-box-text">Do not interact with SOL/USDC pool on Raydium. Reduce max slippage to &lt;0.1%. Wallet 7xKq…m3Pz active in mempool.</div>
              </div>

              <div className="action-buttons">
                <button className="action-btn action-btn-primary">⬡ Block this wallet</button>
                <button className="action-btn action-btn-secondary">↗ Export evidence</button>
                <button className="action-btn action-btn-secondary">⊕ Flag for review</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .threat-root,
        .threat-root * {
          box-sizing: border-box;
        }

        .threat-root {
          --bg: #060709;
          --surface: #0d0f12;
          --surface2: #12151a;
          --border: #1e2229;
          --border2: #252b34;
          --text: #c8cdd6;
          --text-dim: #5a6272;
          --text-bright: #e8ecf2;
          --accent: #00e5ff;
          --accent-dim: rgba(0, 229, 255, 0.12);
          --danger: #ff3b5c;
          --danger-dim: rgba(255, 59, 92, 0.12);
          --warn: #ffad1f;
          --warn-dim: rgba(255, 173, 31, 0.1);
          --ok: #00d68f;
          --ok-dim: rgba(0, 214, 143, 0.1);
          --purple: #b47cff;
          --grid: rgba(255, 255, 255, 0.025);
          min-height: 100vh;
          background: var(--bg);
          color: var(--text);
          font-family: 'JetBrains Mono', monospace;
          font-size: 13px;
          overflow: hidden;
          position: relative;
        }

        .threat-root::before {
          content: '';
          position: fixed;
          inset: 0;
          z-index: 0;
          background-image:
            linear-gradient(var(--grid) 1px, transparent 1px),
            linear-gradient(90deg, var(--grid) 1px, transparent 1px);
          background-size: 40px 40px;
          pointer-events: none;
        }

        #app {
          position: relative;
          z-index: 1;
          display: grid;
          height: 100vh;
          grid-template-rows: 52px 1fr;
          grid-template-columns: 1fr;
        }

        header {
          display: flex;
          align-items: center;
          border-bottom: 1px solid var(--border);
          background: rgba(6, 7, 9, 0.95);
          backdrop-filter: blur(10px);
          padding: 0 20px;
          min-width: 0;
        }

        .logo-wrap {
          display: flex;
          align-items: center;
          flex-shrink: 0;
          gap: 12px;
        }

        .back-btn {
          background: transparent;
          border: 1px solid rgba(0, 229, 255, 0.35);
          color: var(--accent);
          border-radius: 3px;
          font-size: 10px;
          letter-spacing: 0.08em;
          padding: 5px 9px;
          cursor: pointer;
          text-transform: uppercase;
        }

        .logo {
          font-weight: 800;
          font-size: 17px;
          letter-spacing: 0.12em;
          color: var(--text-bright);
          padding-right: 16px;
          border-right: 1px solid var(--border);
          white-space: nowrap;
        }

        .logo span {
          color: var(--accent);
        }

        .header-stats {
          display: flex;
          align-items: center;
          padding-left: 20px;
          flex: 1;
          min-width: 0;
          overflow: hidden;
        }

        .hstat {
          padding: 0 clamp(8px, 1.2vw, 20px);
          border-right: 1px solid var(--border);
          min-width: 0;
        }

        .hstat:last-child {
          border-right: none;
        }

        .hstat-label {
          font-size: 9px;
          letter-spacing: 0.08em;
          color: var(--text-dim);
          text-transform: uppercase;
          margin-bottom: 2px;
          white-space: nowrap;
        }

        .hstat-val {
          font-size: clamp(11px, 1.1vw, 14px);
          font-weight: 700;
          color: var(--text-bright);
          white-space: nowrap;
        }

        .hstat-val.danger {
          color: var(--danger);
        }

        .hstat-val.warn {
          color: var(--warn);
        }

        .hstat-val.ok {
          color: var(--ok);
        }

        .header-right {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-left: auto;
          flex-shrink: 0;
        }

        .live-badge {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 10px;
          letter-spacing: 0.1em;
          color: var(--ok);
          text-transform: uppercase;
        }

        .live-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--ok);
          animation: pulse-green 1.4s ease-in-out infinite;
        }

        .network-tag {
          font-size: 10px;
          letter-spacing: 0.1em;
          color: var(--accent);
          border: 1px solid rgba(0, 229, 255, 0.25);
          padding: 3px 8px;
          border-radius: 2px;
        }

        .body {
          display: grid;
          grid-template-columns: clamp(240px, 26vw, 340px) 1fr clamp(220px, 24vw, 320px);
          height: 100%;
          overflow: hidden;
          min-width: 0;
        }

        .panel {
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          min-width: 0;
        }

        .panel:last-child {
          border-right: none;
          border-left: 1px solid var(--border);
        }

        .panel-header {
          padding: 12px 16px;
          border-bottom: 1px solid var(--border);
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }

        .panel-title {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--text-bright);
        }

        .panel-count {
          margin-left: auto;
          font-size: 10px;
          color: var(--text-dim);
        }

        .panel-body {
          overflow-y: auto;
          flex: 1;
          padding: 8px 0;
        }

        .risk-widget {
          margin: 12px;
          padding: 16px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 4px;
          position: relative;
          overflow: hidden;
        }

        .risk-widget::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 2px;
          background: linear-gradient(90deg, var(--danger), var(--warn));
        }

        .risk-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 12px;
        }

        .risk-number {
          font-size: 56px;
          font-weight: 800;
          line-height: 1;
          color: var(--danger);
          text-shadow: 0 0 30px rgba(255, 59, 92, 0.4);
        }

        .risk-badge {
          padding: 4px 10px;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.12em;
          border-radius: 2px;
          text-transform: uppercase;
        }

        .badge-critical {
          background: var(--danger-dim);
          color: var(--danger);
          border: 1px solid rgba(255, 59, 92, 0.3);
        }

        .badge-high {
          background: rgba(255, 120, 50, 0.12);
          color: #ff7832;
          border: 1px solid rgba(255, 120, 50, 0.3);
        }

        .badge-medium {
          background: var(--warn-dim);
          color: var(--warn);
          border: 1px solid rgba(255, 173, 31, 0.3);
        }

        .badge-low {
          background: var(--ok-dim);
          color: var(--ok);
          border: 1px solid rgba(0, 214, 143, 0.3);
        }

        .risk-trend {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          color: var(--danger);
          margin-bottom: 10px;
        }

        .trend-arrow {
          font-size: 14px;
        }

        .risk-bar-track {
          height: 4px;
          background: var(--border2);
          border-radius: 2px;
          margin-bottom: 12px;
          overflow: hidden;
        }

        .risk-bar-fill {
          height: 100%;
          border-radius: 2px;
          background: linear-gradient(90deg, var(--warn), var(--danger));
          transition: width 0.8s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .risk-signals-label {
          font-size: 9px;
          letter-spacing: 0.12em;
          color: var(--text-dim);
          text-transform: uppercase;
          margin-bottom: 8px;
        }

        .risk-signal-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 5px 0;
          border-bottom: 1px solid var(--border);
          font-size: 11px;
        }

        .risk-signal-row:last-child {
          border-bottom: none;
        }

        .signal-name {
          color: var(--text);
        }

        .signal-weight {
          font-size: 11px;
          font-weight: 700;
        }

        .w-danger {
          color: var(--danger);
        }

        .w-warn {
          color: var(--warn);
        }

        .tabs {
          display: flex;
          border-bottom: 1px solid var(--border);
        }

        .tab {
          flex: 1;
          padding: 10px;
          font-size: 10px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--text-dim);
          cursor: pointer;
          text-align: center;
          border-bottom: 2px solid transparent;
          transition: all 0.15s;
          background: none;
          border-left: none;
          border-right: none;
          border-top: none;
        }

        .tab.active {
          color: var(--accent);
          border-bottom-color: var(--accent);
        }

        .alert-item {
          padding: 10px 16px;
          border-bottom: 1px solid var(--border);
          cursor: pointer;
          transition: background 0.15s;
          position: relative;
        }

        .alert-item:hover {
          background: var(--surface);
        }

        .alert-item.active {
          background: rgba(0, 229, 255, 0.04);
        }

        .alert-item::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 2px;
        }

        .alert-item.sev-critical::before {
          background: var(--danger);
        }

        .alert-item.sev-high::before {
          background: #ff7832;
        }

        .alert-item.sev-medium::before {
          background: var(--warn);
        }

        .alert-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 4px;
        }

        .alert-type {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .type-sandwich {
          color: var(--danger);
        }

        .type-whale {
          color: var(--purple);
        }

        .type-lp {
          color: var(--warn);
        }

        .type-bridge {
          color: var(--accent);
        }

        .type-wash {
          color: #ff7832;
        }

        .type-oracle {
          color: #ff3b5c;
        }

        .alert-time {
          margin-left: auto;
          font-size: 9px;
          color: var(--text-dim);
        }

        .alert-pool {
          font-size: 11px;
          color: var(--text-dim);
          margin-bottom: 4px;
        }

        .alert-pool span {
          color: var(--text);
        }

        .alert-desc {
          font-size: 10px;
          color: var(--text-dim);
          line-height: 1.5;
        }

        .alert-conf {
          display: flex;
          gap: 8px;
          margin-top: 5px;
        }

        .conf-pill {
          font-size: 9px;
          padding: 2px 6px;
          border-radius: 2px;
          letter-spacing: 0.08em;
        }

        .conf-sev {
          background: var(--danger-dim);
          color: var(--danger);
        }

        .conf-cer {
          background: rgba(0, 229, 255, 0.1);
          color: var(--accent);
        }

        .pools-table {
          padding: 8px 12px;
        }

        .pool-head {
          font-size: 10px;
          color: var(--text-dim);
          padding: 8px 0;
          border-bottom: 1px solid var(--border);
          display: flex;
          gap: 8px;
        }

        .pool-head span:first-child {
          flex: 2;
        }

        .pool-head span:nth-child(2),
        .pool-head span:nth-child(3) {
          flex: 1;
          text-align: right;
        }

        .pool-row {
          display: flex;
          gap: 8px;
          padding: 8px 0;
          border-bottom: 1px solid var(--border);
          font-size: 11px;
          align-items: center;
        }

        .pool-col-name {
          flex: 2;
        }

        .pool-col-name div:first-child {
          color: var(--text-bright);
        }

        .pool-col-name div:last-child {
          color: var(--text-dim);
          font-size: 9px;
        }

        .pool-col-tvl {
          flex: 1;
          text-align: right;
          color: var(--text);
        }

        .pool-col-risk {
          flex: 1;
          text-align: right;
          font-weight: 700;
        }

        .graph-panel {
          position: relative;
          display: flex;
          flex-direction: column;
          background: var(--bg);
          min-width: 0;
        }

        .graph-toolbar {
          padding: 8px 12px;
          border-bottom: 1px solid var(--border);
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
          flex-shrink: 0;
          background: rgba(6, 7, 9, 0.9);
        }

        .filter-btn {
          font-size: 10px;
          padding: 4px 10px;
          background: transparent;
          border: 1px solid var(--border2);
          color: var(--text-dim);
          cursor: pointer;
          border-radius: 2px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          transition: all 0.15s;
        }

        .filter-btn:hover,
        .filter-btn.active {
          background: var(--accent-dim);
          border-color: var(--accent);
          color: var(--accent);
        }

        .filter-btn.danger-filter:hover,
        .filter-btn.danger-filter.active {
          background: var(--danger-dim);
          border-color: var(--danger);
          color: var(--danger);
        }

        .toolbar-spacer {
          flex: 1;
        }

        .graph-legend {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          font-size: 9px;
          color: var(--text-dim);
        }

        .legend-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          display: inline-block;
          margin-right: 4px;
        }

        .legend-dot.wallet {
          background: var(--danger);
        }

        .legend-dot.pool {
          background: var(--accent);
        }

        .legend-dot.bridge {
          background: var(--purple);
        }

        .legend-dot.program {
          background: var(--ok);
        }

        .legend-dot.token {
          background: var(--warn);
        }

        canvas {
          flex: 1;
          display: block;
          cursor: crosshair;
        }

        .tooltip {
          position: absolute;
          background: var(--surface);
          border: 1px solid var(--border2);
          border-radius: 4px;
          padding: 10px 12px;
          font-size: 11px;
          pointer-events: none;
          z-index: 100;
          min-width: 200px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.6);
          display: none;
        }

        .tooltip.visible {
          display: block;
        }

        .tooltip-title {
          font-size: 12px;
          font-weight: 700;
          color: var(--text-bright);
          margin-bottom: 6px;
        }

        .tooltip-row {
          display: flex;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 3px;
          color: var(--text-dim);
        }

        .tooltip-row span:last-child {
          color: var(--text);
          text-align: right;
        }

        .tooltip-tags {
          display: flex;
          gap: 4px;
          margin-top: 6px;
          flex-wrap: wrap;
        }

        .tooltip-tag {
          font-size: 9px;
          padding: 2px 6px;
          border-radius: 2px;
          background: var(--surface2);
          color: var(--text-dim);
          border: 1px solid var(--border);
        }

        .timeline-section {
          padding: 4px 12px 12px;
          border-bottom: 1px solid var(--border);
          flex-shrink: 0;
        }

        .timeline-label {
          font-size: 9px;
          letter-spacing: 0.12em;
          color: var(--text-dim);
          text-transform: uppercase;
          margin-bottom: 8px;
          padding-top: 8px;
        }

        .timeline-track {
          position: relative;
          padding-left: 12px;
        }

        .timeline-track::before {
          content: '';
          position: absolute;
          left: 4px;
          top: 0;
          bottom: 0;
          width: 1px;
          background: var(--border2);
        }

        .t-event {
          position: relative;
          padding-left: 12px;
          padding-bottom: 10px;
          font-size: 10px;
        }

        .t-event::before {
          content: '';
          position: absolute;
          left: -8px;
          top: 4px;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          border: 1px solid var(--border2);
          background: var(--bg);
        }

        .t-event.active::before {
          background: var(--accent);
          border-color: var(--accent);
          box-shadow: 0 0 6px var(--accent);
        }

        .t-event.danger::before {
          background: var(--danger);
          border-color: var(--danger);
        }

        .t-event.warn::before {
          background: var(--warn);
          border-color: var(--warn);
        }

        .t-time {
          color: var(--text-dim);
          margin-right: 6px;
        }

        .t-text {
          color: var(--text);
        }

        .dim {
          color: var(--text-dim);
        }

        .wallet-section {
          padding: 12px;
          border-bottom: 1px solid var(--border);
        }

        .wallet-section-title {
          font-size: 9px;
          letter-spacing: 0.12em;
          color: var(--text-dim);
          text-transform: uppercase;
          margin-bottom: 8px;
        }

        .wallet-id {
          font-size: 10px;
          color: var(--text-dim);
          margin-bottom: 8px;
          word-break: break-all;
        }

        .wallet-id span {
          color: var(--text-dim);
        }

        .wallet-score-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 10px;
        }

        .wallet-score-num {
          font-size: 32px;
          font-weight: 800;
          color: var(--danger);
          line-height: 1;
        }

        .wallet-badge {
          margin-bottom: 6px;
        }

        .wallet-tags {
          display: flex;
          gap: 4px;
          flex-wrap: wrap;
        }

        .wtag {
          font-size: 9px;
          padding: 2px 6px;
          border-radius: 2px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }

        .wtag-mev {
          background: rgba(255, 59, 92, 0.12);
          color: var(--danger);
          border: 1px solid rgba(255, 59, 92, 0.25);
        }

        .wtag-scam {
          background: var(--danger-dim);
          color: var(--danger);
          border: 1px solid rgba(255, 59, 92, 0.25);
        }

        .stat-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 6px;
        }

        .stat-cell {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 3px;
          padding: 8px 10px;
        }

        .stat-cell-label {
          font-size: 9px;
          color: var(--text-dim);
          letter-spacing: 0.08em;
          text-transform: uppercase;
          margin-bottom: 3px;
        }

        .stat-cell-val {
          font-size: 13px;
          font-weight: 700;
          color: var(--text-bright);
        }

        .stat-cell-val.danger {
          color: var(--danger);
        }

        .attack-box {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 3px;
          padding: 10px;
          font-size: 11px;
          line-height: 1.7;
        }

        .attack-title {
          color: var(--danger);
          font-weight: 700;
          margin-bottom: 4px;
        }

        .attack-desc {
          color: var(--text-dim);
        }

        .action-box {
          margin: 12px;
          padding: 12px;
          background: var(--danger-dim);
          border: 1px solid rgba(255, 59, 92, 0.3);
          border-radius: 4px;
        }

        .action-box-label {
          font-size: 9px;
          letter-spacing: 0.12em;
          color: var(--danger);
          text-transform: uppercase;
          margin-bottom: 6px;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .action-box-text {
          font-size: 11px;
          color: var(--text);
          line-height: 1.6;
        }

        .action-buttons {
          display: flex;
          flex-direction: column;
          gap: 6px;
          padding: 0 12px 12px;
        }

        .action-btn {
          padding: 8px 12px;
          border-radius: 3px;
          font-size: 10px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          cursor: pointer;
          border: 1px solid;
          text-align: left;
          transition: all 0.15s;
          background: transparent;
        }

        .action-btn-primary {
          background: var(--danger-dim);
          border-color: rgba(255, 59, 92, 0.4);
          color: var(--danger);
        }

        .action-btn-secondary {
          border-color: var(--border2);
          color: var(--text-dim);
        }

        .action-btn:hover {
          opacity: 0.8;
          transform: translateX(2px);
        }

        .scan-line {
          position: fixed;
          left: 0;
          right: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent, var(--accent), transparent);
          animation: scan 4s linear infinite;
          pointer-events: none;
          z-index: 999;
          opacity: 0;
        }

        @keyframes pulse-green {
          0%,
          100% {
            opacity: 1;
            box-shadow: 0 0 0 0 var(--ok);
          }
          50% {
            opacity: 0.7;
            box-shadow: 0 0 0 4px transparent;
          }
        }

        @keyframes scan {
          0% {
            transform: translateY(-100%);
            opacity: 0.6;
          }
          100% {
            transform: translateY(100vh);
            opacity: 0;
          }
        }

        @media (max-width: 1100px) {
          .body {
            grid-template-columns: clamp(200px, 22vw, 280px) 1fr clamp(180px, 20vw, 260px);
          }
          .hstat {
            padding: 0 8px;
          }
          .hstat-label {
            font-size: 8px;
            letter-spacing: 0.06em;
          }
          .graph-legend {
            display: none;
          }
        }

        @media (max-width: 820px) {
          .body {
            grid-template-columns: 1fr;
            grid-template-rows: 1fr;
          }
          .panel {
            display: none;
          }
          .graph-panel {
            grid-column: 1;
          }
          .header-stats .hstat:nth-child(n + 4) {
            display: none;
          }
        }

        @media (max-width: 600px) {
          header {
            padding: 0 10px;
            gap: 8px;
          }
          .logo {
            font-size: 14px;
          }
          .network-tag {
            display: none;
          }
          .filter-btn {
            font-size: 9px;
            padding: 3px 6px;
          }
          .back-btn {
            padding: 4px 8px;
            font-size: 9px;
          }
        }
      `}</style>
    </div>
  );
}
