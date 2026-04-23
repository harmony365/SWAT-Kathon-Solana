// Descripcion: components/SentinelClusterDrilldown.tsx - codigo del sistema SWAT Protocol Web3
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
// @ts-nocheck

import { useEffect, useMemo, useRef, useState } from 'react';

const HIERARCHY = {
  clusters: [
    {
      id: 'c1',
      name: 'MEV Cluster Alpha',
      score: 91,
      sev: 'critical',
      type: 'MEV / Sandwich',
      wallets: 14,
      pools: 3,
      volume: '$4.2M',
      tags: ['mev', 'lp'],
      color: '#ff3b5c',
      desc: 'Coordinated sandwich attack ring. 14 wallets operating as unified MEV bot network on Raydium.',
      subclusters: [
        {
          id: 'c1s1',
          name: 'Front-runners (7)',
          score: 88,
          sev: 'critical',
          type: 'Sandwich',
          wallets: 7,
          volume: '$2.8M',
          color: '#ff3b5c',
          desc: 'Wallets responsible for front-run transactions.',
          walletList: [
            { id: 'w1', addr: '7xKq...m3Pz', score: 94, role: 'Lead executor', txs: 847, vol: '$1.2M', firstSeen: '3d', hops: 0, executor: true },
            { id: 'w2', addr: 'Bm3R...9kLm', score: 81, role: 'Front-runner B', txs: 412, vol: '$680K', firstSeen: '3d', hops: 1 },
            { id: 'w3', addr: 'Nt7P...x2Qs', score: 79, role: 'Front-runner C', txs: 338, vol: '$540K', firstSeen: '4d', hops: 1 },
          ],
        },
        {
          id: 'c1s2',
          name: 'Back-runners (7)',
          score: 76,
          sev: 'high',
          type: 'Sandwich',
          wallets: 7,
          volume: '$1.4M',
          color: '#ff7832',
          desc: 'Wallets responsible for back-run extraction.',
          walletList: [
            { id: 'w4', addr: 'Kp9Z...vR4M', score: 77, role: 'Back-runner A', txs: 290, vol: '$420K', firstSeen: '3d', hops: 1 },
            { id: 'w5', addr: 'Hb8T...j2Ks', score: 71, role: 'Back-runner B', txs: 188, vol: '$310K', firstSeen: '5d', hops: 2 },
          ],
        },
      ],
    },
    {
      id: 'c2',
      name: 'LP Rug Cluster',
      score: 82,
      sev: 'critical',
      type: 'Liquidity Rug',
      wallets: 6,
      pools: 2,
      volume: '$8.1M',
      tags: ['lp'],
      color: '#ffad1f',
      desc: 'Coordinated LP concentration followed by mass withdrawal. mSOL/USDT pool at risk.',
      subclusters: [
        {
          id: 'c2s1',
          name: 'LP Controllers (3)',
          score: 85,
          sev: 'critical',
          type: 'LP Dominant',
          wallets: 3,
          volume: '$6.2M',
          color: '#ffad1f',
          desc: 'Wallets holding dominant LP positions.',
          walletList: [
            { id: 'w6', addr: 'BcR4...9kLm', score: 88, role: 'LP Controller', txs: 44, vol: '$4.1M', firstSeen: '7d', hops: 0, executor: true },
            { id: 'w7', addr: 'Qm2X...8nPt', score: 72, role: 'LP Controller B', txs: 22, vol: '$2.1M', firstSeen: '7d', hops: 1 },
          ],
        },
        {
          id: 'c2s2',
          name: 'Exit Relay (3)',
          score: 68,
          sev: 'high',
          type: 'Bridge Relay',
          wallets: 3,
          volume: '$1.9M',
          color: '#b47cff',
          desc: 'Wallets receiving and bridging extracted funds.',
          walletList: [
            { id: 'w8', addr: 'K9Zm...xPqR', score: 71, role: 'Bridge Relay', txs: 18, vol: '$1.2M', firstSeen: '2d', hops: 1 },
            { id: 'w9', addr: 'Rt5L...m7Bv', score: 61, role: 'Relay B', txs: 9, vol: '$700K', firstSeen: '2d', hops: 2 },
          ],
        },
      ],
    },
    {
      id: 'c3',
      name: 'Wash Trading Ring',
      score: 64,
      sev: 'high',
      type: 'Wash Trading',
      wallets: 8,
      pools: 1,
      volume: '$2.3M',
      tags: ['wash'],
      color: '#ff7832',
      desc: 'Circular transaction loop inflating BONK/SOL volume by 320%.',
      subclusters: [
        {
          id: 'c3s1',
          name: 'Core Ring (4)',
          score: 71,
          sev: 'high',
          type: 'Wash',
          wallets: 4,
          volume: '$1.8M',
          color: '#ff7832',
          desc: 'Primary circular transaction wallets.',
          walletList: [
            { id: 'w10', addr: 'Hb8T...j2Ks', score: 68, role: 'Ring leader', txs: 621, vol: '$920K', firstSeen: '12d', hops: 0, executor: true },
            { id: 'w11', addr: 'Mq7L...n4Wv', score: 65, role: 'Ring node', txs: 590, vol: '$880K', firstSeen: '12d', hops: 1 },
            { id: 'w12', addr: 'Pz3K...h8Xr', score: 62, role: 'Ring node', txs: 441, vol: '$590K', firstSeen: '12d', hops: 1 },
          ],
        },
      ],
    },
    {
      id: 'c4',
      name: 'Oracle Probe Cluster',
      score: 58,
      sev: 'medium',
      type: 'Oracle Manipulation',
      wallets: 3,
      pools: 2,
      volume: '$890K',
      tags: ['oracle'],
      color: '#b47cff',
      desc: 'Probing Pyth price feeds. Possible oracle manipulation setup.',
      subclusters: [
        {
          id: 'c4s1',
          name: 'Oracle Probers (3)',
          score: 62,
          sev: 'medium',
          type: 'Oracle',
          wallets: 3,
          volume: '$890K',
          color: '#b47cff',
          desc: 'Wallets testing oracle price deviation boundaries.',
          walletList: [
            { id: 'w13', addr: 'Xv4N...q1Tz', score: 64, role: 'Oracle prober', txs: 87, vol: '$420K', firstSeen: '1d', hops: 0, executor: true },
            { id: 'w14', addr: 'Jb6M...r3Wy', score: 58, role: 'Prober B', txs: 43, vol: '$310K', firstSeen: '1d', hops: 1 },
          ],
        },
      ],
    },
  ],
};

function scoreClass(score) {
  if (score > 80) return 'score-critical';
  if (score > 65) return 'score-high';
  if (score > 45) return 'score-medium';
  return 'score-low';
}

function scoreColor(score) {
  if (score > 80) return 'var(--danger)';
  if (score > 65) return '#ff7832';
  if (score > 45) return 'var(--warn)';
  return 'var(--ok)';
}

type SentinelClusterDrilldownProps = {
  onBack: () => void;
};

export default function SentinelClusterDrilldown({ onBack }: SentinelClusterDrilldownProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameRef = useRef<number | null>(null);
  const nodesRef = useRef<any[]>([]);
  const edgesRef = useRef<any[]>([]);
  const particlesRef = useRef<any[]>([]);
  const hoveredNodeRef = useRef<any>(null);
  const dprRef = useRef(1);
  const widthRef = useRef(0);
  const heightRef = useRef(0);

  const [depth, setDepth] = useState(0);
  const [currentCluster, setCurrentCluster] = useState<any>(null);
  const [currentSubcluster, setCurrentSubcluster] = useState<any>(null);
  const [executorWallet, setExecutorWallet] = useState<any>(null);
  const [navStack, setNavStack] = useState<any[]>([]);
  const [toolbarFilter, setToolbarFilter] = useState('All');
  const [refreshTick, setRefreshTick] = useState(0);
  const [tooltip, setTooltip] = useState({ visible: false, x: 0, y: 0, node: null as any });

  const buildClusterNodes = () => {
    const cls = HIERARCHY.clusters;
    const cx = widthRef.current / 2;
    const cy = heightRef.current / 2;
    const r = Math.min(widthRef.current, heightRef.current) * 0.28;
    const nodes = cls.map((c, i) => {
      const a = (i / cls.length) * Math.PI * 2 - Math.PI / 2;
      return {
        id: c.id,
        label: c.name.length > 18 ? `${c.name.substring(0, 16)}...` : c.name,
        score: c.score,
        type: 'cluster',
        color: c.color,
        sev: c.sev,
        meta: { wallets: c.wallets, pools: c.pools, volume: c.volume, type: c.type, tags: c.tags, desc: c.desc, data: c },
        x: cx + Math.cos(a) * r,
        y: cy + Math.sin(a) * r,
        tx: cx + Math.cos(a) * r,
        ty: cy + Math.sin(a) * r,
        vx: 0,
        vy: 0,
        radius: 30,
        drillable: true,
      };
    });
    nodes.push({
      id: 'hub',
      label: 'ForensIQ',
      score: 0,
      type: 'hub',
      color: '#00e5ff',
      x: cx,
      y: cy,
      tx: cx,
      ty: cy,
      vx: 0,
      vy: 0,
      radius: 24,
      drillable: false,
    });

    const edges = cls.map((c) => ({ from: 'hub', to: c.id, type: 'hub-link', active: false, color: '#1e2229' }));
    nodesRef.current = nodes;
    edgesRef.current = edges;
    particlesRef.current = [];
    setRefreshTick((v) => v + 1);
  };

  const buildSubclusterNodes = (cluster) => {
    const sc = cluster.subclusters;
    const cx = widthRef.current / 2;
    const cy = heightRef.current / 2;
    const r = Math.min(widthRef.current, heightRef.current) * 0.26;
    const nodes = sc.map((s, i) => {
      const a = (i / sc.length) * Math.PI * 2 - Math.PI / 2;
      return {
        id: s.id,
        label: s.name,
        score: s.score,
        type: 'subcluster',
        color: s.color,
        sev: s.sev,
        meta: { wallets: s.wallets, volume: s.volume, type: s.type, desc: s.desc, data: s },
        x: cx + Math.cos(a) * r,
        y: cy + Math.sin(a) * r,
        tx: cx + Math.cos(a) * r,
        ty: cy + Math.sin(a) * r,
        vx: 0,
        vy: 0,
        radius: 26,
        drillable: true,
      };
    });
    nodes.push({
      id: 'parent',
      label: cluster.name.split(' ').slice(0, 2).join(' '),
      score: cluster.score,
      type: 'cluster',
      color: cluster.color,
      x: cx,
      y: cy,
      tx: cx,
      ty: cy,
      vx: 0,
      vy: 0,
      radius: 22,
      drillable: false,
    });
    const edges = sc.map((s) => ({ from: 'parent', to: s.id, type: 'sub-link', active: true, color: s.color }));
    nodesRef.current = nodes;
    edgesRef.current = edges;
    particlesRef.current = [];
    setRefreshTick((v) => v + 1);
  };

  const buildWalletNodes = (subcluster) => {
    const wl = subcluster.walletList;
    const cx = widthRef.current / 2;
    const cy = heightRef.current / 2;
    const spread = Math.min(widthRef.current, heightRef.current) * 0.24;
    const nodes = wl.map((w, i) => {
      const a = (i / wl.length) * Math.PI * 2 - Math.PI / 2;
      const dist = w.executor ? spread * 0.5 : spread;
      return {
        id: w.id,
        label: w.addr,
        score: w.score,
        type: 'wallet',
        color: w.executor ? '#ff3b5c' : w.score > 75 ? '#ff7832' : '#ffad1f',
        sev: w.score > 80 ? 'critical' : w.score > 65 ? 'high' : 'medium',
        meta: { ...w, desc: w.executor ? 'PRIMARY EXECUTOR' : `${w.hops} hops from executor` },
        x: cx + Math.cos(a) * dist,
        y: cy + Math.sin(a) * dist,
        tx: cx + Math.cos(a) * dist,
        ty: cy + Math.sin(a) * dist,
        vx: 0,
        vy: 0,
        radius: w.executor ? 22 : 16,
        executor: w.executor,
        drillable: !!w.executor,
      };
    });
    nodes.push({
      id: 'pool',
      label: 'Target Pool',
      score: 70,
      type: 'pool',
      color: '#00e5ff',
      x: cx,
      y: cy,
      tx: cx,
      ty: cy,
      vx: 0,
      vy: 0,
      radius: 20,
      drillable: false,
    });

    const edges = wl.map((w) => ({ from: w.id, to: 'pool', type: w.executor ? 'attack' : 'relay', active: true, color: w.executor ? '#ff3b5c' : '#5a6272' }));
    for (let i = 0; i < wl.length - 1; i += 1) {
      edges.push({ from: wl[i].id, to: wl[i + 1].id, type: 'collude', active: true, color: '#252b34' });
    }

    nodesRef.current = nodes;
    edgesRef.current = edges;
    particlesRef.current = [];
    setRefreshTick((v) => v + 1);
  };

  const drillIntoCluster = (cluster) => {
    setNavStack((prev) => [...prev, { depth }]);
    setCurrentCluster(cluster);
    setCurrentSubcluster(null);
    setExecutorWallet(null);
    setDepth(1);
    buildSubclusterNodes(cluster);
  };

  const drillIntoSubcluster = (subcluster) => {
    setNavStack((prev) => [...prev, { depth }]);
    setCurrentSubcluster(subcluster);
    setExecutorWallet(null);
    setDepth(2);
    buildWalletNodes(subcluster);
  };

  const drillIntoExecutor = (wallet) => {
    setNavStack((prev) => [...prev, { depth }]);
    setExecutorWallet(wallet);
    setDepth(3);
    const n = nodesRef.current.find((item) => item.id === wallet.id);
    if (n) {
      n.radius = 32;
      setTimeout(() => {
        n.radius = 22;
      }, 500);
    }
  };

  const goBackLocal = () => {
    if (!navStack.length) return;
    const prev = navStack[navStack.length - 1];
    const nextStack = navStack.slice(0, -1);
    setNavStack(nextStack);
    setDepth(prev.depth);
    setExecutorWallet(null);

    if (prev.depth === 0) {
      setCurrentCluster(null);
      setCurrentSubcluster(null);
      buildClusterNodes();
      return;
    }
    if (prev.depth === 1) {
      setCurrentSubcluster(null);
      if (currentCluster) buildSubclusterNodes(currentCluster);
      return;
    }
    if (prev.depth === 2) {
      if (currentSubcluster) buildWalletNodes(currentSubcluster);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      dprRef.current = dpr;
      widthRef.current = rect.width;
      heightRef.current = rect.height;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!nodesRef.current.length) return;
      nodesRef.current.forEach((n) => {
        if (!Number.isFinite(n.x) || !Number.isFinite(n.y)) return;
        n.tx = Math.max(30, Math.min(widthRef.current - 30, n.tx));
        n.ty = Math.max(30, Math.min(heightRef.current - 30, n.ty));
      });
    };

    const drawEdge = (e) => {
      const from = nodesRef.current.find((n) => n.id === e.from);
      const to = nodesRef.current.find((n) => n.id === e.to);
      if (!from || !to) return;
      const col = e.color || '#1e2229';

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.strokeStyle = e.active ? col : '#1a1e24';
      ctx.lineWidth = e.active ? 1.5 : 0.8;
      if (e.active && e.type !== 'collude') {
        ctx.shadowColor = col;
        ctx.shadowBlur = 5;
      }
      ctx.stroke();

      if (e.active && e.type !== 'collude' && e.type !== 'hub-link') {
        const ang = Math.atan2(to.y - from.y, to.x - from.x);
        const ax = to.x - Math.cos(ang) * (to.radius + 4);
        const ay = to.y - Math.sin(ang) * (to.radius + 4);
        ctx.restore();
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-8, -3.5);
        ctx.lineTo(-8, 3.5);
        ctx.closePath();
        ctx.fillStyle = col;
        ctx.shadowColor = col;
        ctx.shadowBlur = 4;
        ctx.fill();
      }
      ctx.restore();
    };

    const drawNode = (n) => {
      const x = n.x;
      const y = n.y;
      const r = n.radius;
      const col = n.color || '#5a6272';
      const isHovered = hoveredNodeRef.current?.id === n.id;

      ctx.save();
      if (n.score > 70 || n.executor) {
        ctx.beginPath();
        ctx.arc(x, y, r + 14, 0, Math.PI * 2);
        const g = ctx.createRadialGradient(x, y, r, x, y, r + 14);
        g.addColorStop(0, `${col}30`);
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.fill();
      }

      if (n.executor) {
        const t = Date.now() / 1000;
        const p = (Math.sin(t * 3) + 1) / 2;
        ctx.beginPath();
        ctx.arc(x, y, r + 8 + p * 10, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,59,92,${0.3 + p * 0.4})`;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (isHovered) {
        ctx.beginPath();
        ctx.arc(x, y, r + 6, 0, Math.PI * 2);
        ctx.strokeStyle = col;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.beginPath();
      if (n.type === 'pool' || n.type === 'hub') {
        for (let i = 0; i < 6; i += 1) {
          const a = (i * Math.PI) / 3 - Math.PI / 6;
          if (i === 0) ctx.moveTo(x + r * Math.cos(a), y + r * Math.sin(a));
          else ctx.lineTo(x + r * Math.cos(a), y + r * Math.sin(a));
        }
        ctx.closePath();
      } else if (n.type === 'cluster' || n.type === 'subcluster') {
        const s = r * 1.3;
        const rr = 5;
        ctx.moveTo(x - s + rr, y - r);
        ctx.lineTo(x + s - rr, y - r);
        ctx.quadraticCurveTo(x + s, y - r, x + s, y - r + rr);
        ctx.lineTo(x + s, y + r - rr);
        ctx.quadraticCurveTo(x + s, y + r, x + s - rr, y + r);
        ctx.lineTo(x - s + rr, y + r);
        ctx.quadraticCurveTo(x - s, y + r, x - s, y + r - rr);
        ctx.lineTo(x - s, y - r + rr);
        ctx.quadraticCurveTo(x - s, y - r, x - s + rr, y - r);
        ctx.closePath();
      } else {
        ctx.arc(x, y, r, 0, Math.PI * 2);
      }

      ctx.fillStyle = '#0d0f12';
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = n.executor || n.score > 80 ? 2.5 : isHovered ? 2 : 1.5;
      ctx.shadowColor = col;
      ctx.shadowBlur = isHovered ? 14 : 6;
      ctx.stroke();
      ctx.shadowBlur = 0;

      if (n.score > 0 && n.type !== 'hub') {
        ctx.font = `700 ${n.type === 'cluster' ? 12 : 10}px monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = col;
        ctx.shadowColor = col;
        ctx.shadowBlur = 8;
        ctx.fillText(n.score, x, y);
        ctx.shadowBlur = 0;
      } else if (n.type === 'hub') {
        ctx.font = '700 11px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#00e5ff';
        ctx.fillText('HUB', x, y);
      }
      ctx.restore();

      ctx.save();
      const lines = String(n.label).split('\n');
      const yOff = r + 14;
      ctx.font = `${n.type === 'cluster' ? '700 10px' : '400 10px'} monospace`;
      ctx.textAlign = 'center';
      lines.forEach((line, i) => {
        ctx.shadowColor = 'rgba(0,0,0,.9)';
        ctx.shadowBlur = 6;
        ctx.fillStyle = isHovered ? '#e8ecf2' : '#8a909e';
        ctx.fillText(line, x, y + yOff + i * 12);
      });
      if (n.drillable && isHovered && !n.executor) {
        ctx.font = '9px monospace';
        ctx.fillStyle = 'rgba(0,229,255,.8)';
        ctx.fillText('CLICK TO DRILL ▸', x, y + yOff + lines.length * 12 + 12);
      }
      if (n.executor && isHovered) {
        ctx.font = '700 9px monospace';
        ctx.fillStyle = 'rgba(255,59,92,.9)';
        ctx.fillText('EXECUTOR — CLICK', x, y + yOff + lines.length * 12 + 12);
      }
      ctx.restore();
    };

    const updatePhysics = () => {
      nodesRef.current.forEach((n) => {
        const dx = n.tx - n.x;
        const dy = n.ty - n.y;
        n.vx = (n.vx + dx * 0.08) * 0.85;
        n.vy = (n.vy + dy * 0.08) * 0.85;
        n.x += n.vx;
        n.y += n.vy;
      });
    };

    const spawnParticles = () => {
      edgesRef.current
        .filter((e) => e.active && e.type !== 'collude')
        .forEach((e) => {
          if (Math.random() < 0.04) {
            const from = nodesRef.current.find((n) => n.id === e.from);
            const to = nodesRef.current.find((n) => n.id === e.to);
            if (from && to) {
              particlesRef.current.push({
                fp: { x: from.x, y: from.y },
                tp: { x: to.x, y: to.y },
                t: 0,
                color: e.color || '#00e5ff',
                speed: 0.006 + Math.random() * 0.012,
              });
            }
          }
        });
      particlesRef.current = particlesRef.current.filter((p) => p.t <= 1);
    };

    const drawParticles = () => {
      particlesRef.current.forEach((p) => {
        p.t += p.speed;
        const x = p.fp.x + (p.tp.x - p.fp.x) * p.t;
        const y = p.fp.y + (p.tp.y - p.fp.y) * p.t;
        ctx.beginPath();
        ctx.arc(x, y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      });
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, widthRef.current, heightRef.current);
      updatePhysics();
      edgesRef.current.forEach(drawEdge);
      drawParticles();
      nodesRef.current.forEach(drawNode);
      spawnParticles();
      frameRef.current = window.requestAnimationFrame(drawFrame);
    };

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      hoveredNodeRef.current = null;
      for (const n of nodesRef.current) {
        const hit = n.type === 'cluster' || n.type === 'subcluster' ? n.radius * 1.4 : n.radius + 6;
        if (Math.hypot(mx - n.x, my - n.y) < hit) {
          hoveredNodeRef.current = n;
          break;
        }
      }
      canvas.style.cursor = hoveredNodeRef.current && hoveredNodeRef.current.drillable ? 'pointer' : 'crosshair';

      if (!hoveredNodeRef.current) {
        setTooltip({ visible: false, x: 0, y: 0, node: null });
        return;
      }
      let tx = mx + 14;
      let ty = my - 10;
      if (tx + 230 > widthRef.current) tx = mx - 240;
      if (ty + 200 > heightRef.current) ty = my - 200;
      setTooltip({ visible: true, x: tx, y: ty, node: hoveredNodeRef.current });
    };

    const onClick = () => {
      const n = hoveredNodeRef.current;
      if (!n || !n.drillable) return;
      if (n.type === 'cluster') {
        drillIntoCluster(n.meta.data);
        return;
      }
      if (n.type === 'subcluster') {
        drillIntoSubcluster(n.meta.data);
        return;
      }
      if (n.executor) {
        drillIntoExecutor(n.meta);
      }
    };

    const onLeave = () => {
      hoveredNodeRef.current = null;
      setTooltip({ visible: false, x: 0, y: 0, node: null });
    };

    resize();
    if (!nodesRef.current.length) buildClusterNodes();
    drawFrame();
    window.addEventListener('resize', resize);
    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('click', onClick);
    canvas.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('click', onClick);
      canvas.removeEventListener('mouseleave', onLeave);
      if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
    };
  }, []);

  const breadcrumbItems = useMemo(() => {
    const items: any[] = [{ label: 'All Clusters', badge: '12' }];
    if (currentCluster) items.push({ label: currentCluster.name });
    if (currentSubcluster) items.push({ label: currentSubcluster.name });
    if (executorWallet) items.push({ label: 'Executor Found' });
    return items;
  }, [currentCluster, currentSubcluster, executorWallet]);

  const rightMode = executorWallet ? 'executor' : currentSubcluster ? 'wallets' : currentCluster ? 'subcluster' : 'clusters';

  return (
    <div className="drill-root">
      <div id="app">
        <header>
          <div className="left-brand">
            <button className="main-back-btn" onClick={onBack}>⟵ VOLVER</button>
            <div className="logo">Forens<span>IQ</span></div>
            <div className="mode-label">Cluster Investigator</div>
          </div>
          <div className="header-right">
            <div className="live"><div className="live-dot"></div><span className="live-txt">LIVE</span></div>
            <div className="net-tag">MAINNET-BETA</div>
          </div>
        </header>

        <div className="main">
          <div className="graph-area">
            <div className="breadcrumb">
              {breadcrumbItems.map((item, i) => (
                <div key={item.label} className="bc-wrap">
                  <div className={`bc-item ${i === breadcrumbItems.length - 1 ? 'active' : ''}`}>
                    <span>{item.label}</span>
                    {item.badge && <span className="bc-badge">{item.badge}</span>}
                  </div>
                  {i < breadcrumbItems.length - 1 && <span className="bc-sep">›</span>}
                </div>
              ))}
            </div>

            <div className="toolbar">
              <button className={`back-btn ${depth > 0 ? 'visible' : ''}`} onClick={goBackLocal}>
                ← Back
              </button>
              {['All', 'High Risk', 'MEV', 'Bridge', 'Wash'].map((f) => (
                <button
                  key={f}
                  className={`tbtn ${toolbarFilter === f ? 'on' : ''} ${f === 'High Risk' ? 'red' : ''}`}
                  onClick={() => setToolbarFilter(f)}
                >
                  {f}
                </button>
              ))}
              <div className="depth-indicator">
                <span>Depth</span>
                <div className="depth-dots">
                  {[0, 1, 2, 3].map((d) => (
                    <div
                      key={d}
                      className={`depth-dot ${d < depth ? 'done' : ''} ${d === depth ? (d === 3 ? 'locked' : 'current') : ''}`}
                    ></div>
                  ))}
                </div>
              </div>
            </div>

            <canvas ref={canvasRef}></canvas>
            <div className={`tooltip ${tooltip.visible ? 'vis' : ''}`} style={{ left: tooltip.x, top: tooltip.y }}>
              {tooltip.node && (
                <>
                  <div className="tt-title">{String(tooltip.node.label).replace('\n', ' ')}</div>
                  <div className="tt-row"><span>Type</span><span>{String(tooltip.node.type).toUpperCase()}</span></div>
                  {tooltip.node.score > 0 && <div className="tt-row"><span>Risk</span><span style={{ color: scoreColor(tooltip.node.score), fontWeight: 700 }}>{tooltip.node.score}</span></div>}
                  {tooltip.node.meta?.wallets && <div className="tt-row"><span>Wallets</span><span>{tooltip.node.meta.wallets}</span></div>}
                  {tooltip.node.meta?.volume && <div className="tt-row"><span>Volume</span><span>{tooltip.node.meta.volume}</span></div>}
                  {tooltip.node.meta?.desc && <div className="tt-desc">{tooltip.node.meta.desc}</div>}
                  {tooltip.node.drillable && (
                    <div className="tt-drill">{tooltip.node.executor ? 'Click to confirm executor' : 'Click to drill into this cluster'}</div>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="right-panel">
            <div className="rp-header">
              {rightMode === 'clusters' && (
                <>
                  <div className="rp-title">Threat Clusters</div>
                  <div className="rp-sub">12 active clusters — click to drill down</div>
                </>
              )}
              {rightMode === 'subcluster' && (
                <>
                  <div className="rp-title">{currentCluster?.name}</div>
                  <div className="rp-sub">{currentCluster?.subclusters?.length || 0} sub-clusters — click to investigate</div>
                </>
              )}
              {rightMode === 'wallets' && (
                <>
                  <div className="rp-title">{currentSubcluster?.name}</div>
                  <div className="rp-sub">{currentSubcluster?.walletList?.length || 0} wallets — locate executor</div>
                </>
              )}
              {rightMode === 'executor' && (
                <>
                  <div className="rp-title">Executor Identified</div>
                  <div className="rp-sub">Primary attack wallet confirmed</div>
                </>
              )}
            </div>

            <div className="search-bar">
              <input className="search-input" placeholder="Search wallet / pool / cluster…" />
              <button className="search-btn">Search</button>
            </div>

            <div className="rp-body" key={refreshTick}>
              {rightMode === 'clusters' && HIERARCHY.clusters.map((c) => (
                <div key={c.id} className={`cluster-card sev-${c.sev}`} onClick={() => drillIntoCluster(c)}>
                  <div className="cc-top">
                    <div><div className="cc-name">{c.name}</div><div className="cc-meta">{c.type}</div></div>
                    <div className={`cc-score ${scoreClass(c.score)}`}>{c.score}</div>
                  </div>
                  <div className="cc-stats">
                    <div className="cc-stat"><span className="cc-stat-label">Wallets</span><span className="cc-stat-val">{c.wallets}</span></div>
                    <div className="cc-stat"><span className="cc-stat-label">Volume</span><span className="cc-stat-val">{c.volume}</span></div>
                    <div className="cc-stat"><span className="cc-stat-label">Pools</span><span className="cc-stat-val">{c.pools}</span></div>
                  </div>
                  <div className="cc-tags">
                    {c.tags.map((t) => <span key={t} className={`ctag ctag-${t}`}>{t}</span>)}
                  </div>
                </div>
              ))}

              {rightMode === 'subcluster' && (
                <>
                  <div className="path-trail">
                    <div className="pt-label">Investigation Path</div>
                    <div className="pt-step">
                      <div className="pt-step-line"><div className="pt-dot a"></div><div className="pt-connector"></div></div>
                      <div><div className="pt-name">{currentCluster?.name}</div><div className="pt-detail">{currentCluster?.wallets} wallets · {currentCluster?.volume}</div></div>
                    </div>
                    <div className="pt-step">
                      <div className="pt-step-line"><div className="pt-dot b"></div></div>
                      <div><div className="pt-name dim">Sub-cluster ›</div><div className="pt-detail dim">Select below</div></div>
                    </div>
                  </div>
                  {currentCluster?.subclusters?.map((s) => (
                    <div key={s.id} className={`cluster-card sev-${s.sev}`} onClick={() => drillIntoSubcluster(s)}>
                      <div className="cc-top">
                        <div><div className="cc-name">{s.name}</div><div className="cc-meta">{s.type}</div></div>
                        <div className={`cc-score ${scoreClass(s.score)}`}>{s.score}</div>
                      </div>
                      <div className="cc-stats">
                        <div className="cc-stat"><span className="cc-stat-label">Wallets</span><span className="cc-stat-val">{s.wallets}</span></div>
                        <div className="cc-stat"><span className="cc-stat-label">Volume</span><span className="cc-stat-val">{s.volume}</span></div>
                      </div>
                      <div className="cc-desc">{s.desc}</div>
                    </div>
                  ))}
                </>
              )}

              {rightMode === 'wallets' && (
                <>
                  <div className="path-trail">
                    <div className="pt-label">Drill Path</div>
                    <div className="pt-step"><div className="pt-step-line"><div className="pt-dot ok"></div><div className="pt-connector"></div></div><div><div className="pt-name">{currentCluster?.name}</div></div></div>
                    <div className="pt-step"><div className="pt-step-line"><div className="pt-dot a"></div><div className="pt-connector"></div></div><div><div className="pt-name">{currentSubcluster?.name}</div><div className="pt-detail">{currentSubcluster?.wallets} wallets</div></div></div>
                    <div className="pt-step"><div className="pt-step-line"><div className="pt-dot b"></div></div><div><div className="pt-name dim">Executor ›</div><div className="pt-detail danger">Locate below</div></div></div>
                  </div>
                  {currentSubcluster?.walletList?.map((w) => (
                    <div key={w.id} className={`cluster-card sev-${w.executor ? 'critical' : 'high'}`} onClick={() => w.executor && drillIntoExecutor(w)}>
                      <div className="cc-top">
                        <div><div className="cc-name small">{w.addr}</div><div className="cc-meta">{w.role}{w.executor ? ' ⚡' : ''}</div></div>
                        <div className={`cc-score ${scoreClass(w.score)}`}>{w.score}</div>
                      </div>
                      <div className="cc-stats">
                        <div className="cc-stat"><span className="cc-stat-label">Txs</span><span className="cc-stat-val">{w.txs}</span></div>
                        <div className="cc-stat"><span className="cc-stat-label">Vol</span><span className="cc-stat-val">{w.vol}</span></div>
                        <div className="cc-stat"><span className="cc-stat-label">Hops</span><span className="cc-stat-val" style={{ color: w.hops === 0 ? 'var(--danger)' : 'var(--warn)' }}>{w.hops === 0 ? 'DIRECT' : w.hops}</span></div>
                      </div>
                      {w.executor && <div className="executor-pill">⚡ PRIMARY EXECUTOR — Click to confirm</div>}
                    </div>
                  ))}
                </>
              )}

              {rightMode === 'executor' && executorWallet && (
                <>
                  <div className="executor-card">
                    <div className="exec-label">⚠ Executor Confirmed</div>
                    <div className="exec-addr">{executorWallet.addr}</div>
                    <div className="exec-grid">
                      <div className="exec-cell"><div className="exec-cell-label">Risk Score</div><div className="exec-cell-val danger">{executorWallet.score}</div></div>
                      <div className="exec-cell"><div className="exec-cell-label">Role</div><div className="exec-cell-val small">{executorWallet.role}</div></div>
                      <div className="exec-cell"><div className="exec-cell-label">Txs (24h)</div><div className="exec-cell-val">{executorWallet.txs}</div></div>
                      <div className="exec-cell"><div className="exec-cell-label">Volume</div><div className="exec-cell-val">{executorWallet.vol}</div></div>
                      <div className="exec-cell"><div className="exec-cell-label">First Seen</div><div className="exec-cell-val">{executorWallet.firstSeen}</div></div>
                      <div className="exec-cell"><div className="exec-cell-label">Cluster</div><div className="exec-cell-val tiny">{currentCluster?.name?.split(' ').slice(0, 2).join(' ')}</div></div>
                    </div>
                    <div className="exec-actions">
                      <button className="exec-btn exec-btn-primary">Block wallet on-chain</button>
                      <button className="exec-btn exec-btn-secondary">Export forensic report</button>
                      <button className="exec-btn exec-btn-secondary">Add to watchlist</button>
                      <button className="exec-btn exec-btn-secondary">Trace fund flow</button>
                    </div>
                  </div>
                  <div className="path-trail">
                    <div className="pt-label">Full Investigation Path</div>
                    <div className="pt-step"><div className="pt-step-line"><div className="pt-dot ok"></div><div className="pt-connector"></div></div><div><div className="pt-name">All Clusters</div><div className="pt-detail">12 active</div></div></div>
                    <div className="pt-step"><div className="pt-step-line"><div className="pt-dot w"></div><div className="pt-connector"></div></div><div><div className="pt-name">{currentCluster?.name}</div><div className="pt-detail">Score {currentCluster?.score}</div></div></div>
                    <div className="pt-step"><div className="pt-step-line"><div className="pt-dot a"></div><div className="pt-connector"></div></div><div><div className="pt-name">{currentSubcluster?.name}</div><div className="pt-detail">{currentSubcluster?.wallets} wallets</div></div></div>
                    <div className="pt-step"><div className="pt-step-line"><div className="pt-dot d"></div></div><div><div className="pt-name danger">{executorWallet.addr}</div><div className="pt-detail danger">EXECUTOR</div></div></div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .drill-root,
        .drill-root * { box-sizing: border-box; }
        .drill-root {
          --bg:#060709;--surface:#0d0f12;--surface2:#12151a;
          --border:#1e2229;--border2:#252b34;
          --text:#c8cdd6;--dim:#5a6272;--bright:#e8ecf2;
          --accent:#00e5ff;--accent-dim:rgba(0,229,255,.1);
          --danger:#ff3b5c;--danger-dim:rgba(255,59,92,.1);
          --warn:#ffad1f;--ok:#00d68f;--purple:#b47cff;
          min-height:100vh;background:var(--bg);color:var(--text);font-family:'JetBrains Mono',monospace;font-size:13px;overflow:hidden;position:relative;
        }
        .drill-root::before{content:'';position:fixed;inset:0;z-index:0;background-image:linear-gradient(rgba(255,255,255,.018) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.018) 1px,transparent 1px);background-size:48px 48px;pointer-events:none}
        #app{position:relative;z-index:1;display:grid;height:100vh;grid-template-rows:52px 1fr}
        header{display:flex;align-items:center;padding:0 16px;gap:14px;overflow:hidden;border-bottom:1px solid var(--border);background:rgba(6,7,9,.97)}
        .left-brand{display:flex;align-items:center;gap:12px;min-width:0}
        .main-back-btn{padding:6px 10px;background:transparent;border:1px solid rgba(0,229,255,.35);color:var(--accent);font-size:10px;border-radius:3px;cursor:pointer;letter-spacing:.08em}
        .logo{font-size:17px;font-weight:800;letter-spacing:.12em;color:var(--bright);white-space:nowrap}
        .logo span{color:var(--accent)}
        .mode-label{font-size:10px;letter-spacing:.1em;color:var(--dim);text-transform:uppercase;padding:3px 10px;border:1px solid var(--border2);border-radius:2px;white-space:nowrap}
        .header-right{margin-left:auto;display:flex;align-items:center;gap:8px}
        .live{display:flex;align-items:center;gap:6px}
        .live-dot{width:6px;height:6px;border-radius:50%;background:var(--ok);animation:pulse 1.4s ease-in-out infinite}
        .live-txt{font-size:10px;letter-spacing:.1em;color:var(--ok)}
        .net-tag{font-size:10px;color:var(--accent);border:1px solid rgba(0,229,255,.25);padding:3px 8px;border-radius:2px}
        .main{display:grid;grid-template-columns:1fr clamp(260px,28vw,360px);height:100%;overflow:hidden;min-width:0}
        .graph-area{display:flex;flex-direction:column;position:relative;min-width:0}
        .breadcrumb{padding:8px 14px;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:0;flex-shrink:0;background:rgba(6,7,9,.9);overflow-x:auto;min-width:0}
        .bc-wrap{display:flex;align-items:center}
        .bc-item{display:flex;align-items:center;gap:6px;font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:var(--dim);white-space:nowrap;padding:4px 10px;border-radius:2px}
        .bc-item.active{color:var(--accent);background:var(--accent-dim)}
        .bc-sep{color:var(--border2);font-size:12px;margin:0 2px}
        .bc-badge{font-size:9px;padding:1px 5px;border-radius:10px;background:var(--danger-dim);color:var(--danger);border:1px solid rgba(255,59,92,.25)}
        .toolbar{padding:8px 12px;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:6px;flex-wrap:wrap;flex-shrink:0;min-width:0}
        .tbtn{font-size:10px;padding:4px 10px;background:transparent;border:1px solid var(--border2);color:var(--dim);cursor:pointer;border-radius:2px;letter-spacing:.08em;text-transform:uppercase;transition:all .15s}
        .tbtn:hover,.tbtn.on{background:var(--accent-dim);border-color:var(--accent);color:var(--accent)}
        .tbtn.red:hover,.tbtn.red.on{background:var(--danger-dim);border-color:var(--danger);color:var(--danger)}
        .depth-indicator{margin-left:auto;display:flex;align-items:center;gap:6px;font-size:10px;color:var(--dim)}
        .depth-dots{display:flex;gap:4px}
        .depth-dot{width:8px;height:8px;border-radius:50%;background:var(--border2);border:1px solid var(--border2);transition:all .3s}
        .depth-dot.done{background:var(--ok);border-color:var(--ok)}
        .depth-dot.current{background:var(--accent);border-color:var(--accent);box-shadow:0 0 6px var(--accent)}
        .depth-dot.locked{background:var(--danger);border-color:var(--danger)}
        .back-btn{display:none;padding:6px 12px;background:transparent;border:1px solid var(--border2);color:var(--dim);font-size:10px;border-radius:2px;cursor:pointer;letter-spacing:.08em;text-transform:uppercase}
        .back-btn.visible{display:block}
        canvas{flex:1;display:block;cursor:crosshair}
        .tooltip{position:absolute;background:var(--surface);border:1px solid var(--border2);border-radius:4px;padding:10px 12px;font-size:11px;pointer-events:none;z-index:100;min-width:210px;box-shadow:0 8px 32px rgba(0,0,0,.7);display:none}
        .tooltip.vis{display:block}
        .tt-title{font-size:13px;font-weight:700;color:var(--bright);margin-bottom:8px}
        .tt-row{display:flex;justify-content:space-between;gap:16px;margin-bottom:4px;font-size:10px}
        .tt-row span:first-child{color:var(--dim)}
        .tt-row span:last-child{color:var(--text);text-align:right;font-weight:700}
        .tt-desc{font-size:10px;color:var(--dim);margin-top:6px;line-height:1.5}
        .tt-drill{margin-top:10px;padding:6px 10px;background:var(--accent-dim);border:1px solid rgba(0,229,255,.2);border-radius:3px;font-size:10px;color:var(--accent);letter-spacing:.08em;text-align:center}
        .right-panel{border-left:1px solid var(--border);display:flex;flex-direction:column;overflow:hidden}
        .rp-header{padding:12px 16px;border-bottom:1px solid var(--border);flex-shrink:0}
        .rp-title{font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--bright)}
        .rp-sub{font-size:10px;color:var(--dim);margin-top:2px}
        .search-bar{display:flex;align-items:center;gap:8px;padding:8px 14px;border-bottom:1px solid var(--border);flex-shrink:0}
        .search-input{flex:1;background:var(--surface);border:1px solid var(--border2);border-radius:3px;padding:6px 10px;font-size:11px;color:var(--text);outline:none}
        .search-btn{padding:6px 12px;background:var(--accent-dim);border:1px solid rgba(0,229,255,.3);color:var(--accent);font-size:10px;border-radius:3px;cursor:pointer}
        .rp-body{flex:1;overflow-y:auto;padding:0}
        .cluster-card{padding:12px 14px;border-bottom:1px solid var(--border);cursor:pointer;transition:background .15s;position:relative}
        .cluster-card:hover{background:var(--surface)}
        .cluster-card::before{content:'';position:absolute;left:0;top:0;bottom:0;width:2px}
        .cluster-card.sev-critical::before{background:var(--danger)}
        .cluster-card.sev-high::before{background:#ff7832}
        .cluster-card.sev-medium::before{background:var(--warn)}
        .cc-top{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:6px}
        .cc-name{font-size:12px;font-weight:700;color:var(--bright)}
        .cc-name.small{font-size:11px}
        .cc-score{font-size:20px;font-weight:800;line-height:1}
        .score-critical{color:var(--danger)} .score-high{color:#ff7832} .score-medium{color:var(--warn)} .score-low{color:var(--ok)}
        .cc-meta{font-size:10px;color:var(--dim);margin-bottom:8px}
        .cc-stats{display:flex;gap:8px;flex-wrap:wrap}
        .cc-stat{font-size:10px}
        .cc-stat-label{color:var(--dim);margin-right:4px}
        .cc-stat-val{color:var(--text);font-weight:700}
        .cc-tags{display:flex;gap:4px;margin-top:8px;flex-wrap:wrap}
        .ctag{font-size:9px;padding:2px 6px;border-radius:2px;letter-spacing:.06em;text-transform:uppercase}
        .ctag-mev{background:rgba(255,59,92,.1);color:var(--danger);border:1px solid rgba(255,59,92,.2)}
        .ctag-wash{background:rgba(255,120,50,.1);color:#ff7832;border:1px solid rgba(255,120,50,.2)}
        .ctag-bridge{background:rgba(180,124,255,.1);color:var(--purple);border:1px solid rgba(180,124,255,.2)}
        .ctag-lp{background:rgba(255,173,31,.1);color:var(--warn);border:1px solid rgba(255,173,31,.2)}
        .ctag-oracle{background:rgba(255,59,92,.1);color:var(--danger);border:1px solid rgba(255,59,92,.2)}
        .cc-desc{font-size:10px;color:var(--dim);margin-top:6px}
        .path-trail{padding:12px 14px;border-bottom:1px solid var(--border);font-size:10px}
        .pt-label{font-size:9px;letter-spacing:.12em;text-transform:uppercase;color:var(--dim);margin-bottom:8px}
        .pt-step{display:flex;align-items:flex-start;gap:8px;padding:5px 0}
        .pt-step-line{display:flex;flex-direction:column;align-items:center;flex-shrink:0}
        .pt-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0;margin-top:2px;background:var(--border2)}
        .pt-dot.a{background:var(--accent)} .pt-dot.b{background:var(--border2)} .pt-dot.ok{background:var(--ok)} .pt-dot.w{background:var(--warn)} .pt-dot.d{background:var(--danger)}
        .pt-connector{width:1px;height:16px;background:var(--border2);margin-top:2px}
        .pt-name{color:var(--text);font-size:11px}
        .pt-name.dim{color:var(--dim)} .pt-name.danger{color:var(--danger)}
        .pt-detail{color:var(--dim);font-size:9px;margin-top:2px}
        .pt-detail.dim{color:var(--dim)} .pt-detail.danger{color:var(--danger)}
        .executor-pill{margin-top:8px;font-size:10px;padding:4px 8px;background:var(--danger-dim);border:1px solid rgba(255,59,92,.2);border-radius:2px;color:var(--danger)}
        .executor-card{margin:12px;padding:14px;background:var(--surface);border:1px solid rgba(255,59,92,.3);border-radius:4px;position:relative;overflow:hidden}
        .executor-card::before{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,var(--danger),var(--warn))}
        .exec-label{font-size:9px;letter-spacing:.14em;text-transform:uppercase;color:var(--danger);margin-bottom:8px}
        .exec-addr{font-size:11px;color:var(--bright);word-break:break-all;margin-bottom:10px;padding:6px 8px;background:rgba(255,59,92,.06);border-radius:2px;border:1px solid rgba(255,59,92,.15)}
        .exec-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px}
        .exec-cell{background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:2px;padding:8px}
        .exec-cell-label{font-size:9px;color:var(--dim);text-transform:uppercase;letter-spacing:.08em;margin-bottom:3px}
        .exec-cell-val{font-size:13px;font-weight:700;color:var(--bright)}
        .exec-cell-val.danger{color:var(--danger)} .exec-cell-val.small{font-size:11px} .exec-cell-val.tiny{font-size:10px}
        .exec-actions{display:flex;flex-direction:column;gap:6px}
        .exec-btn{padding:8px 12px;border-radius:3px;font-size:10px;letter-spacing:.1em;text-transform:uppercase;cursor:pointer;text-align:left;transition:all .15s;border:1px solid;background:transparent}
        .exec-btn-primary{background:var(--danger-dim);border-color:rgba(255,59,92,.4);color:var(--danger)}
        .exec-btn-secondary{border-color:var(--border2);color:var(--dim)}
        .exec-btn:hover{opacity:.8;transform:translateX(2px)}
        @keyframes pulse{0%,100%{box-shadow:0 0 0 0 rgba(0,214,143,.6)}50%{box-shadow:0 0 0 5px transparent}}
        @media (max-width:1100px){.main{grid-template-columns:1fr clamp(220px,25vw,300px)}.tbtn{font-size:9px;padding:3px 7px}.depth-indicator span:first-child{display:none}}
        @media (max-width:820px){.main{grid-template-columns:1fr}.right-panel{display:none}.graph-area{min-height:0;flex:1}}
        @media (max-width:600px){header{padding:0 10px;gap:8px}.logo{font-size:14px}.net-tag{display:none}.mode-label{display:none}.breadcrumb{padding:6px 10px}.bc-item{font-size:9px;padding:3px 6px}.main-back-btn{padding:4px 8px;font-size:9px}}
      `}</style>
    </div>
  );
}
