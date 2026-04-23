// Descripcion: components/SolanaValidatorGlobe.tsx - codigo del sistema SWAT Protocol Web3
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
import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

interface Location {
  lat: number;
  lon: number;
  country: string;
  city: string;
}

interface Validator {
  pubkey: string;
  fullPubkey: string;
  stake: number;
  riskScore: number;
  inflationRewardSol: number | null;
  inflationPostBalanceSol: number | null;
  isActive: boolean;
  location: Location;
  cluster: string;
  commission: number;
  epochCredits: number;
}

interface Stats {
  totalValidators: number;
  activeValidators: number;
  totalStake: number;
  loading: boolean;
  error: string | null;
  lastUpdate: string | null;
}

interface SolanaVoteAccount {
  nodePubkey: string;
  activatedStake: string;
  votingPower?: number;
  commission?: number;
  epochCredits?: unknown;
}

interface VoteAccountsPayload {
  error?: string;
  current?: SolanaVoteAccount[];
  delinquent?: SolanaVoteAccount[];
}

interface PricePayload {
  error?: string;
  solUsd?: number;
}

interface ValidatorSignalsPayload {
  error?: string;
  signals?: Record<
    string,
    {
      inflationRewardSol: number | null;
      inflationPostBalanceSol: number | null;
    }
  >;
}

interface ObjectDetailPayload {
  requestedPubkey: string;
  epoch: number;
  rewardEpoch: number;
  balanceSol: number;
  account: {
    lamports: number;
    owner: string | null;
    executable: boolean;
    rentEpoch: number | null;
  };
  validator: {
    votePubkey: string;
    nodePubkey: string;
    activatedStakeSol: number;
    commission: number;
    epochCredits: number;
    inflationRewardSol: number | null;
    inflationPostBalanceSol: number | null;
  } | null;
  clusterNodeInfo: {
    gossip: string | null;
    tpu: string | null;
    rpc: string | null;
    version: string | null;
    featureSet: number | null;
  } | null;
  recentSignatures: Array<{ signature: string; slot: number; blockTime: number | null; err: unknown }>;
  relatedObjects: Array<{ type: string; label: string; pubkey: string; description: string }>;
  peers: Array<{ votePubkey: string; nodePubkey: string; activatedStakeSol: number; commission: number }>;
}

interface DetailWindow {
  id: string;
  pubkey: string;
  title: string;
  loading: boolean;
  error: string | null;
  data: ObjectDetailPayload | null;
  relatedLimit: number;
  signaturesLimit: number;
  x: number;
  y: number;
}

interface RpcResult<T = unknown> {
  result?: T;
  error?: { message?: string };
}

const SOLANA_RPC_URL = process.env.NEXT_PUBLIC_SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com';
const SOLANA_API_BASE = (process.env.NEXT_PUBLIC_SOLANA_API_BASE || '').replace(/\/$/, '');
const GLOBE_MOCK_MODE = process.env.NEXT_PUBLIC_SOLANA_GLOBE_MOCK === '1';
const GLOBE_ENABLE_PROD_MOCK_BY_DEFAULT = process.env.NEXT_PUBLIC_SOLANA_GLOBE_MOCK_IN_PROD !== '0';
const SHOULD_USE_MOCK_DATA =
  GLOBE_MOCK_MODE || (process.env.NODE_ENV === 'production' && GLOBE_ENABLE_PROD_MOCK_BY_DEFAULT);
const EARTH_TEXTURE_URL = 'https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg';
const MOCK_SNAPSHOT_DATE = '2026-04-22';
const MOCK_SOL_USD_TODAY = 84.69;
const MOCK_TOTAL_STAKED_SOL = 424_674_043.7;

interface SolanaValidatorGlobeProps {
  onBack?: () => void;
}

const SolanaValidatorGlobe: React.FC<SolanaValidatorGlobeProps> = ({ onBack }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const globeRef = useRef<THREE.Mesh | null>(null);
  const globeTextureRef = useRef<THREE.CanvasTexture | null>(null);
  const validatorGroupRef = useRef<THREE.Group | null>(null);
  const validatorMeshesRef = useRef<THREE.Mesh[]>([]);
  const auraMeshesRef = useRef<THREE.Mesh[]>([]);
  const lineMeshesByClusterRef = useRef<Record<string, THREE.Line[]>>({});
  const animationIdRef = useRef<number | null>(null);
  const validatorsRef = useRef<Validator[]>([]);
  const detailPayloadCacheRef = useRef<Record<string, ObjectDetailPayload>>({});
  const clustersRef = useRef<Record<string, Validator[]>>({});
  const raycasterRef = useRef(new THREE.Raycaster());
  const mouseRef = useRef(new THREE.Vector2());
  const selectedPubkeyRef = useRef<string | null>(null);
  const selectedPeerSetRef = useRef<Set<string>>(new Set());
  const hoveredClusterRef = useRef<string | null>(null);
  const selectedClusterRef = useRef<string | null>(null);
  const dragWindowRef = useRef<{ id: string; offsetX: number; offsetY: number } | null>(null);

  const [stats, setStats] = useState<Stats>({
    totalValidators: 0,
    activeValidators: 0,
    totalStake: 0,
    loading: true,
    error: null,
    lastUpdate: null
  });
  const [hoveredValidator, setHoveredValidator] = useState<Validator | null>(null);
  const [selectedValidator, setSelectedValidator] = useState<Validator | null>(null);
  const [selectedPeers, setSelectedPeers] = useState<Validator[]>([]);
  const [solPriceUsd, setSolPriceUsd] = useState<number | null>(null);
  const [detailWindows, setDetailWindows] = useState<DetailWindow[]>([]);

  const numberFormat = useMemo(
    () => new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    []
  );

  const formatSOL = (value: number): string => `${numberFormat.format(Number(value || 0))} SOL`;
  const formatUSDT = (value: number): string => `${numberFormat.format(Number(value || 0))} USDT`;
  const toUsdt = (solAmount: number): number => (solPriceUsd || 0) * (solAmount || 0);
  const riskFormat = useMemo(
    () => new Intl.NumberFormat('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
    []
  );
  const formatRisk = (value: number): string => `${riskFormat.format(Math.max(0, Math.min(100, value)))} / 100`;

  const getRiskColor = (riskScore: number): number => {
    if (riskScore >= 80) return 0xff2d55;
    if (riskScore >= 60) return 0xff6b35;
    if (riskScore >= 40) return 0xffbf00;
    if (riskScore >= 20) return 0x7ad83e;
    return 0x00ff88;
  };

  const getRiskLabel = (riskScore: number): string => {
    if (riskScore >= 80) return 'Critical';
    if (riskScore >= 60) return 'High';
    if (riskScore >= 40) return 'Medium';
    if (riskScore >= 20) return 'Low';
    return 'Minimal';
  };

  const toSafeNumber = (value: unknown, fallback: number = 0): number => {
    const numeric = Number(value);
    return Number.isFinite(numeric) ? numeric : fallback;
  };

  const parseEpochCredits = (epochCredits: unknown): number => {
    if (Array.isArray(epochCredits) && epochCredits.length > 0) {
      const latest = epochCredits[epochCredits.length - 1];
      if (Array.isArray(latest) && latest.length >= 2) {
        return toSafeNumber(latest[1], 0);
      }
    }
    return toSafeNumber(epochCredits, 0);
  };

  const hashString = (value: string): number =>
    value.split('').reduce((acc, char, index) => (acc * 31 + char.charCodeAt(0) * (index + 1)) >>> 0, 7);

  const makeMockPubkey = (prefix: string, index: number): string => {
    const seed = `${prefix}${index.toString(16).padStart(4, '0')}`;
    const alphabet = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
    let out = seed;
    let state = hashString(seed);
    while (out.length < 44) {
      state = (state * 1664525 + 1013904223) >>> 0;
      out += alphabet[state % alphabet.length];
    }
    return out.slice(0, 44);
  };

  const createMockVoteAccounts = (): VoteAccountsPayload => {
    const current: SolanaVoteAccount[] = [];
    const delinquent: SolanaVoteAccount[] = [];
    const targetAverageStakeSol = 210_000;
    const totalValidators = Math.max(400, Math.round(MOCK_TOTAL_STAKED_SOL / targetAverageStakeSol));
    const activeRatio = 0.92;
    const activeValidators = Math.max(250, Math.min(totalValidators - 1, Math.round(totalValidators * activeRatio)));
    const delinquentValidators = totalValidators - activeValidators;
    const alpha = 0.55;
    const weights = Array.from({ length: totalValidators }, (_, index) =>
      1 / Math.pow(index + 8, alpha)
    );
    const weightSum = weights.reduce((sum, w) => sum + w, 0);
    const totalLamports = Math.round(MOCK_TOTAL_STAKED_SOL * 1e9);
    const stakesLamports = weights.map((w) => Math.max(1, Math.round((w / weightSum) * totalLamports)));
    const delta = totalLamports - stakesLamports.reduce((sum, value) => sum + value, 0);
    if (stakesLamports.length > 0 && delta !== 0) {
      stakesLamports[0] = Math.max(1, stakesLamports[0] + delta);
    }

    for (let i = 0; i < activeValidators; i++) {
      const pubkey = makeMockPubkey('VAL', i);
      const commission = (i * 3 + 1) % 13;
      const credits = 220_000 - (i % 31) * 2500;
      current.push({
        nodePubkey: pubkey,
        activatedStake: String(stakesLamports[i]),
        votingPower: 1,
        commission,
        epochCredits: [[0, Math.max(0, credits), 0]]
      });
    }

    for (let i = 0; i < delinquentValidators; i++) {
      const idx = activeValidators + i;
      const pubkey = makeMockPubkey('DQN', idx);
      const credits = 30_000 - (i % 11) * 2800;
      delinquent.push({
        nodePubkey: pubkey,
        activatedStake: String(stakesLamports[idx]),
        votingPower: 0,
        commission: (i * 5 + 2) % 20,
        epochCredits: [[0, Math.max(0, credits), 0]]
      });
    }

    return { current, delinquent };
  };

  const createMockPrice = (): PricePayload => ({ solUsd: MOCK_SOL_USD_TODAY });

  const createMockValidatorSignals = (
    votePubkeys: string[]
  ): { epoch: number; signals: Record<string, { inflationRewardSol: number | null; inflationPostBalanceSol: number | null }> } => {
    const epoch = 999;
    const signals = votePubkeys.reduce<Record<string, { inflationRewardSol: number | null; inflationPostBalanceSol: number | null }>>(
      (acc, pubkey, index) => {
        const base = (hashString(pubkey) + index) % 1000;
        const inflationRewardSol = Number((0.2 + (base % 45) / 10).toFixed(3));
        const inflationPostBalanceSol = Number((1200 + (base % 500)).toFixed(3));
        acc[pubkey] = { inflationRewardSol, inflationPostBalanceSol };
        return acc;
      },
      {}
    );
    return { epoch, signals };
  };

  const createMockObjectDetails = (pubkey: string): ObjectDetailPayload => {
    const base = hashString(pubkey);
    const epoch = 1000 + (base % 50);
    const votePubkey = pubkey;
    const nodePubkey = makeMockPubkey('NODE', base % 200);
    const activatedStakeSol = 10_000 + (base % 5000);
    const commission = base % 15;
    const epochCredits = 10_000 + (base % 200_000);
    const inflationRewardSol = Number((0.25 + (base % 40) / 8).toFixed(3));

    const relatedObjects = [
      {
        type: 'node-identity',
        label: 'Node Identity',
        pubkey: nodePubkey,
        description: 'Mock identity account linked to this vote account.'
      },
      {
        type: 'owner-program',
        label: 'Owner Program',
        pubkey: 'Vote111111111111111111111111111111111111111',
        description: 'Mock owner program.'
      },
      {
        type: 'authorized-withdrawer',
        label: 'Authorized Withdrawer',
        pubkey: makeMockPubkey('AUTH', base % 500),
        description: 'Mock withdraw authority.'
      }
    ];

    const peers = Array.from({ length: 6 }).map((_, index) => ({
      votePubkey: makeMockPubkey('PEER', (base + index) % 600),
      nodePubkey: makeMockPubkey('PNOD', (base + index) % 600),
      activatedStakeSol: Number((activatedStakeSol * (0.7 + index * 0.05)).toFixed(2)),
      commission: (commission + index) % 15
    }));

    peers.forEach((peer) =>
      relatedObjects.push({
        type: 'validator-peer',
        label: 'Cluster Peer',
        pubkey: peer.votePubkey,
        description: `Mock peer validator (${peer.commission}% commission).`
      })
    );

    return {
      requestedPubkey: pubkey,
      epoch,
      rewardEpoch: epoch - 1,
      balanceSol: Number((100 + (base % 2000) / 10).toFixed(3)),
      account: {
        lamports: Math.round((100 + (base % 2000) / 10) * 1e9),
        owner: 'Vote111111111111111111111111111111111111111',
        executable: false,
        rentEpoch: 0
      },
      validator: {
        votePubkey,
        nodePubkey,
        activatedStakeSol: Number(activatedStakeSol.toFixed(2)),
        commission,
        epochCredits,
        inflationRewardSol,
        inflationPostBalanceSol: Number((activatedStakeSol + inflationRewardSol).toFixed(3))
      },
      clusterNodeInfo: {
        gossip: `mock-gossip-${base % 9999}.solana.local:8001`,
        tpu: `mock-tpu-${base % 9999}.solana.local:8003`,
        rpc: `mock-rpc-${base % 9999}.solana.local:8899`,
        version: 'mock-1.18.0',
        featureSet: 123456 + (base % 5000)
      },
      recentSignatures: Array.from({ length: 10 }).map((_, index) => ({
        signature: makeMockPubkey('SIG', base + index),
        slot: 300_000_000 + index * 5 + (base % 1000),
        blockTime: 1_700_000_000 + index * 12,
        err: null
      })),
      relatedObjects,
      peers
    };
  };

  const apiUrl = (path: string): string => {
    if (!SOLANA_API_BASE) return path;
    return `${SOLANA_API_BASE}${path}`;
  };

  const rpcCallClient = async <T,>(method: string, params: unknown[] = []): Promise<RpcResult<T>> => {
    try {
      const response = await fetch(SOLANA_RPC_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
        cache: 'no-store'
      });
      if (!response.ok) {
        return { error: { message: `RPC ${method} failed (${response.status})` } };
      }
      const payload = (await response.json().catch(() => null)) as RpcResult<T> | null;
      return payload || { error: { message: `Invalid payload for ${method}` } };
    } catch (error) {
      return { error: { message: error instanceof Error ? error.message : 'RPC network error' } };
    }
  };

  const fetchVoteAccountsDirect = async (): Promise<VoteAccountsPayload> => {
    const rpc = await rpcCallClient<{ current: SolanaVoteAccount[]; delinquent: SolanaVoteAccount[] }>('getVoteAccounts');
    if (rpc.error || !rpc.result) {
      throw new Error(rpc.error?.message || 'getVoteAccounts failed');
    }
    return {
      current: rpc.result.current || [],
      delinquent: rpc.result.delinquent || []
    };
  };

  const fetchPriceDirect = async (): Promise<PricePayload> => {
    const response = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd',
      { method: 'GET', cache: 'no-store' }
    );
    const payload = (await response.json().catch(() => ({}))) as { solana?: { usd?: number } };
    const solUsd = toSafeNumber(payload?.solana?.usd, NaN);
    if (!response.ok || !Number.isFinite(solUsd)) {
      throw new Error('Price source unavailable');
    }
    return { solUsd };
  };

  const fetchValidatorSignalsDirect = async (
    votePubkeys: string[]
  ): Promise<{ epoch: number; signals: Record<string, { inflationRewardSol: number | null; inflationPostBalanceSol: number | null }> }> => {
    const epochResp = await rpcCallClient<{ epoch: number }>('getEpochInfo');
    const currentEpoch = toSafeNumber(epochResp.result?.epoch, 0);
    const rewardEpoch = currentEpoch > 0 ? currentEpoch - 1 : 0;

    const inflationResp = await rpcCallClient<Array<{ amount: number | null; postBalance: number | null }>>(
      'getInflationReward',
      [votePubkeys.slice(0, 200), { epoch: rewardEpoch }]
    );

    const rewards = Array.isArray(inflationResp.result) ? inflationResp.result : [];
    const signals = votePubkeys.slice(0, 200).reduce<Record<string, { inflationRewardSol: number | null; inflationPostBalanceSol: number | null }>>(
      (acc, pubkey, index) => {
        const reward = rewards[index];
        acc[pubkey] = {
          inflationRewardSol: typeof reward?.amount === 'number' ? reward.amount / 1e9 : null,
          inflationPostBalanceSol: typeof reward?.postBalance === 'number' ? reward.postBalance / 1e9 : null
        };
        return acc;
      },
      {}
    );

    return { epoch: rewardEpoch, signals };
  };

  const fetchObjectDetailsDirect = async (pubkey: string): Promise<ObjectDetailPayload> => {
    const [voteAccountsResp, accountInfoResp, balanceResp, signaturesResp, epochInfoResp, clusterNodesResp] = await Promise.all([
      rpcCallClient<{ current: Array<{ votePubkey: string; nodePubkey: string; activatedStake: string; commission: number; epochCredits?: unknown }>; delinquent: Array<{ votePubkey: string; nodePubkey: string; activatedStake: string; commission: number; epochCredits?: unknown }> }>('getVoteAccounts'),
      rpcCallClient<{ value?: { lamports?: number; owner?: string; executable?: boolean; rentEpoch?: number; data?: unknown } }>('getAccountInfo', [pubkey, { encoding: 'jsonParsed' }]),
      rpcCallClient<{ value: number }>('getBalance', [pubkey]),
      rpcCallClient<Array<{ signature: string; slot: number; blockTime: number | null; err: unknown }>>('getSignaturesForAddress', [pubkey, { limit: 10 }]),
      rpcCallClient<{ epoch: number }>('getEpochInfo'),
      rpcCallClient<Array<{ pubkey: string; gossip?: string; tpu?: string; rpc?: string; version?: string; featureSet?: number }>>('getClusterNodes')
    ]);

    const current = voteAccountsResp.result?.current || [];
    const delinquent = voteAccountsResp.result?.delinquent || [];
    const allVoteAccounts = [...current, ...delinquent];
    const voteMatchByVote = allVoteAccounts.find((entry) => entry.votePubkey === pubkey);
    const voteMatchByNode = allVoteAccounts.find((entry) => entry.nodePubkey === pubkey);
    const voteMatch = voteMatchByVote || voteMatchByNode || null;

    const epoch = toSafeNumber(epochInfoResp.result?.epoch, 0);
    const rewardEpoch = epoch > 0 ? epoch - 1 : 0;

    let inflationRewardSol: number | null = null;
    let inflationPostBalanceSol: number | null = null;
    if (voteMatch?.votePubkey) {
      const inflationResp = await rpcCallClient<Array<{ amount: number | null; postBalance: number | null }>>('getInflationReward', [
        [voteMatch.votePubkey],
        { epoch: rewardEpoch }
      ]);
      const reward = inflationResp.result?.[0];
      inflationRewardSol = typeof reward?.amount === 'number' ? reward.amount / 1e9 : null;
      inflationPostBalanceSol = typeof reward?.postBalance === 'number' ? reward.postBalance / 1e9 : null;
    }

    const accountInfo = accountInfoResp.result?.value;
    const accountParsedInfo =
      accountInfo && typeof accountInfo.data === 'object' && accountInfo.data !== null
        ? ((accountInfo.data as { parsed?: { info?: Record<string, unknown> } }).parsed?.info || null)
        : null;
    const authorizedWithdrawer =
      accountParsedInfo && typeof accountParsedInfo.authorizedWithdrawer === 'string' ? accountParsedInfo.authorizedWithdrawer : null;

    const relatedObjects: Array<{ type: string; label: string; pubkey: string; description: string }> = [];
    if (voteMatch?.nodePubkey) {
      relatedObjects.push({
        type: 'node-identity',
        label: 'Node Identity',
        pubkey: voteMatch.nodePubkey,
        description: 'Identity account linked to this validator vote account.'
      });
    }
    if (authorizedWithdrawer) {
      relatedObjects.push({
        type: 'authorized-withdrawer',
        label: 'Authorized Withdrawer',
        pubkey: authorizedWithdrawer,
        description: 'Address with withdraw authority over vote account.'
      });
    }
    if (typeof accountInfo?.owner === 'string') {
      relatedObjects.push({
        type: 'owner-program',
        label: 'Owner Program',
        pubkey: accountInfo.owner,
        description: 'Program that owns this account.'
      });
    }

    const peers: Array<{ votePubkey: string; nodePubkey: string; activatedStakeSol: number; commission: number }> = [];
    if (voteMatch?.votePubkey) {
      const peerCandidates = allVoteAccounts
        .filter((entry) => entry.votePubkey !== voteMatch.votePubkey)
        .filter((entry) => Math.abs(toSafeNumber(entry.commission, 0) - toSafeNumber(voteMatch.commission, 0)) <= 2)
        .sort((a, b) => toSafeNumber(b.activatedStake, 0) - toSafeNumber(a.activatedStake, 0))
        .slice(0, 8);

      peerCandidates.forEach((peer) => {
        const activatedStakeSol = toSafeNumber(peer.activatedStake, 0) / 1e9;
        peers.push({
          votePubkey: peer.votePubkey,
          nodePubkey: peer.nodePubkey,
          activatedStakeSol,
          commission: toSafeNumber(peer.commission, 0)
        });
        relatedObjects.push({
          type: 'validator-peer',
          label: 'Cluster Peer',
          pubkey: peer.votePubkey,
          description: `Peer validator with similar commission (${toSafeNumber(peer.commission, 0)}%).`
        });
      });
    }

    const clusterNodeInfo =
      voteMatch?.nodePubkey && Array.isArray(clusterNodesResp.result)
        ? clusterNodesResp.result.find((node) => node.pubkey === voteMatch.nodePubkey) || null
        : null;

    return {
      requestedPubkey: pubkey,
      epoch,
      rewardEpoch,
      balanceSol: toSafeNumber(balanceResp.result?.value, 0) / 1e9,
      account: {
        lamports: toSafeNumber(accountInfo?.lamports, 0),
        owner: accountInfo?.owner || null,
        executable: Boolean(accountInfo?.executable),
        rentEpoch: typeof accountInfo?.rentEpoch === 'number' ? accountInfo.rentEpoch : null
      },
      validator: voteMatch
        ? {
            votePubkey: voteMatch.votePubkey,
            nodePubkey: voteMatch.nodePubkey,
            activatedStakeSol: toSafeNumber(voteMatch.activatedStake, 0) / 1e9,
            commission: toSafeNumber(voteMatch.commission, 0),
            epochCredits: parseEpochCredits(voteMatch.epochCredits),
            inflationRewardSol,
            inflationPostBalanceSol
          }
        : null,
      clusterNodeInfo: clusterNodeInfo
        ? {
            gossip: clusterNodeInfo.gossip || null,
            tpu: clusterNodeInfo.tpu || null,
            rpc: clusterNodeInfo.rpc || null,
            version: clusterNodeInfo.version || null,
            featureSet: typeof clusterNodeInfo.featureSet === 'number' ? clusterNodeInfo.featureSet : null
          }
        : null,
      recentSignatures: signaturesResp.result || [],
      relatedObjects,
      peers
    };
  };

  const distributedLocation = (base: Location, occurrence: number, seed: string): Location => {
    if (occurrence <= 0) return base;

    const seedHash =
      seed.split('').reduce((acc, ch, index) => acc + ch.charCodeAt(0) * (index + 1), 0) % 360;
    const goldenAngle = 137.508;
    const angleDeg = (occurrence * goldenAngle + seedHash) % 360;
    const angleRad = (angleDeg * Math.PI) / 180;
    const radiusDeg = Math.min(8, 0.35 + Math.sqrt(occurrence) * 0.35);

    const cosLat = Math.max(0.25, Math.cos((base.lat * Math.PI) / 180));
    const lat = Math.max(-84, Math.min(84, base.lat + Math.sin(angleRad) * radiusDeg));
    const lonRaw = base.lon + (Math.cos(angleRad) * radiusDeg) / cosLat;
    const lon = ((lonRaw + 540) % 360) - 180;

    return {
      ...base,
      lat,
      lon
    };
  };

  const MOCK_WORLD_ANCHORS: Location[] = [
    { lat: 40.7128, lon: -74.006, country: 'US', city: 'New York' },
    { lat: 34.0522, lon: -118.2437, country: 'US', city: 'Los Angeles' },
    { lat: 19.4326, lon: -99.1332, country: 'MX', city: 'Mexico City' },
    { lat: -23.5505, lon: -46.6333, country: 'BR', city: 'Sao Paulo' },
    { lat: -34.6037, lon: -58.3816, country: 'AR', city: 'Buenos Aires' },
    { lat: 51.5074, lon: -0.1278, country: 'UK', city: 'London' },
    { lat: 48.8566, lon: 2.3522, country: 'FR', city: 'Paris' },
    { lat: 52.52, lon: 13.405, country: 'DE', city: 'Berlin' },
    { lat: 41.9028, lon: 12.4964, country: 'IT', city: 'Rome' },
    { lat: 40.4168, lon: -3.7038, country: 'ES', city: 'Madrid' },
    { lat: 59.3293, lon: 18.0686, country: 'SE', city: 'Stockholm' },
    { lat: 55.7558, lon: 37.6173, country: 'RU', city: 'Moscow' },
    { lat: 30.0444, lon: 31.2357, country: 'EG', city: 'Cairo' },
    { lat: 6.5244, lon: 3.3792, country: 'NG', city: 'Lagos' },
    { lat: -1.2921, lon: 36.8219, country: 'KE', city: 'Nairobi' },
    { lat: 25.2048, lon: 55.2708, country: 'AE', city: 'Dubai' },
    { lat: 19.076, lon: 72.8777, country: 'IN', city: 'Mumbai' },
    { lat: 28.6139, lon: 77.209, country: 'IN', city: 'New Delhi' },
    { lat: 13.7563, lon: 100.5018, country: 'TH', city: 'Bangkok' },
    { lat: 1.3521, lon: 103.8198, country: 'SG', city: 'Singapore' },
    { lat: 39.9042, lon: 116.4074, country: 'CN', city: 'Beijing' },
    { lat: 31.2304, lon: 121.4737, country: 'CN', city: 'Shanghai' },
    { lat: 35.6762, lon: 139.6503, country: 'JP', city: 'Tokyo' },
    { lat: 37.5665, lon: 126.978, country: 'KR', city: 'Seoul' },
    { lat: -33.8688, lon: 151.2093, country: 'AU', city: 'Sydney' },
    { lat: -37.8136, lon: 144.9631, country: 'AU', city: 'Melbourne' }
  ];

  const createGlobalMockLocation = (index: number, total: number, seed: string): Location => {
    const anchorCount = MOCK_WORLD_ANCHORS.length;
    const seedHash = hashString(seed);
    const anchorIndex = (index + (seedHash % anchorCount)) % anchorCount;
    const anchor = MOCK_WORLD_ANCHORS[anchorIndex];

    // Place points around each city with a compact spiral to avoid overlap
    // while keeping nodes on land and away from poles.
    const ring = Math.floor(index / anchorCount);
    const goldenAngle = 137.508;
    const angleDeg = (ring * goldenAngle + (seedHash % 360)) % 360;
    const angleRad = (angleDeg * Math.PI) / 180;
    const maxRadius = total > 2200 ? 2.6 : 2.2;
    const radiusDeg = Math.min(maxRadius, 0.12 + Math.sqrt(ring) * 0.08);
    const cosLat = Math.max(0.35, Math.cos((anchor.lat * Math.PI) / 180));
    const latJitter = Math.sin(angleRad) * radiusDeg;
    const lonJitter = (Math.cos(angleRad) * radiusDeg) / cosLat;

    const lat = Math.max(-68, Math.min(68, anchor.lat + latJitter));
    const lon = ((anchor.lon + lonJitter + 540) % 360) - 180;

    return {
      lat,
      lon,
      city: anchor.city,
      country: anchor.country
    };
  };

  const computeRiskScore = (input: {
    commission?: number;
    epochCredits?: number;
    stake: number;
    isActive: boolean;
    inflationRewardSol?: number | null;
  }): number => {
    const commission = Math.max(0, Number(input.commission || 0));
    const epochCredits = Math.max(0, Number(input.epochCredits || 0));
    const stake = Math.max(0, input.stake);

    let score = 0;
    if (!input.isActive) score += 35;

    score += Math.min(30, (commission / 15) * 30);

    const creditsRisk = epochCredits <= 0 ? 18 : Math.min(18, 18 / Math.log10(epochCredits + 10));
    score += creditsRisk;

    const normalizedStake = Math.min(1, Math.log10(stake + 1) / 8);
    score += (1 - normalizedStake) * 17;

    const inflationReward = input.inflationRewardSol;
    if (inflationReward == null) {
      score += 12;
    } else if (inflationReward < 0.1) {
      score += 10;
    } else if (inflationReward < 1) {
      score += 6;
    } else if (inflationReward > 5) {
      score -= 3;
    }

    return Math.max(0, Math.min(100, score));
  };

  const assignMockRiskDistribution = (validators: Validator[]): void => {
    if (!validators.length) return;

    const sorted = [...validators].sort(
      (a, b) => hashString(a.fullPubkey) - hashString(b.fullPubkey)
    );
    const total = sorted.length;
    const mediumCount = Math.round(total * 0.1);
    const highCount = Math.round(total * 0.07);
    const criticalCount = Math.round(total * 0.03);

    const mediumEnd = mediumCount;
    const highEnd = mediumEnd + highCount;
    const criticalEnd = highEnd + criticalCount;

    for (let i = 0; i < sorted.length; i++) {
      const validator = sorted[i];
      const seed = hashString(`${validator.fullPubkey}-${i}`);
      if (i < mediumEnd) {
        validator.riskScore = 40 + (seed % 20); // 40-59
      } else if (i < highEnd) {
        validator.riskScore = 60 + (seed % 20); // 60-79
      } else if (i < criticalEnd) {
        validator.riskScore = 80 + (seed % 21); // 80-100
      } else {
        validator.riskScore = seed % 40; // 0-39 (low/minimal)
      }
    }
  };

  const createEarthTexture = (): THREE.CanvasTexture => {
    const width = 2048;
    const height = 1024;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      return new THREE.CanvasTexture(canvas);
    }

    const lonLatToXY = (lon: number, lat: number): [number, number] => {
      const x = ((lon + 180) / 360) * width;
      const y = ((90 - lat) / 180) * height;
      return [x, y];
    };

    ctx.fillStyle = '#17345a';
    ctx.fillRect(0, 0, width, height);

    const drawPolyline = (
      points: Array<[number, number]>,
      strokeStyle: string,
      lineWidth: number,
      alpha: number
    ) => {
      if (points.length < 2) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      points.forEach(([lon, lat], index) => {
        const [x, y] = lonLatToXY(lon, lat);
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.restore();
    };

    const drawPolygon = (points: Array<[number, number]>, fill: string, stroke: string) => {
      if (points.length < 3) return;
      ctx.beginPath();
      points.forEach(([lon, lat], index) => {
        const [x, y] = lonLatToXY(lon, lat);
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    };

    for (let lat = -60; lat <= 60; lat += 30) {
      drawPolyline(
        Array.from({ length: 73 }, (_, i) => [-180 + i * 5, lat] as [number, number]),
        '#2c5a86',
        0.7,
        0.35
      );
    }
    for (let lon = -150; lon <= 180; lon += 30) {
      drawPolyline(
        Array.from({ length: 37 }, (_, i) => [lon, -90 + i * 5] as [number, number]),
        '#2c5a86',
        0.7,
        0.3
      );
    }

    const continents: Array<Array<[number, number]>> = [
      [[-168, 72], [-150, 58], [-130, 52], [-124, 35], [-110, 24], [-95, 16], [-86, 22], [-84, 32], [-95, 49], [-120, 60], [-145, 68]],
      [[-82, 12], [-74, 5], [-70, -7], [-66, -20], [-63, -35], [-60, -52], [-49, -50], [-46, -35], [-52, -10], [-58, 0], [-70, 9]],
      [[-10, 72], [6, 71], [20, 66], [35, 60], [55, 52], [72, 55], [92, 62], [118, 52], [135, 44], [148, 35], [140, 24], [120, 20], [102, 8], [85, 20], [63, 28], [40, 34], [20, 45], [8, 52], [-4, 54], [-10, 46], [-2, 38], [15, 36], [30, 30], [34, 18], [27, 7], [18, 0], [8, -8], [12, -22], [22, -34], [31, -34], [38, -20], [45, -8], [54, 4], [45, 18], [30, 24], [14, 24], [0, 33], [-12, 36], [-20, 32], [-17, 48], [-24, 58]],
      [[112, -10], [124, -15], [136, -22], [148, -28], [153, -38], [146, -44], [130, -41], [120, -32], [114, -22]],
      [[-52, 82], [-35, 80], [-20, 74], [-24, 66], [-42, 63], [-56, 70]]
    ];

    continents.forEach((polygon) => drawPolygon(polygon, '#2f7357', '#95d6b9'));

    const countryLines: Array<Array<[number, number]>> = [
      [[-125, 49], [-95, 49], [-67, 45]],
      [[-103, 31], [-97, 25], [-90, 20]],
      [[-9, 43], [2, 44], [13, 45], [23, 45]],
      [[-2, 51], [4, 50], [8, 48], [14, 47], [20, 48]],
      [[31, 33], [42, 33], [52, 31]],
      [[67, 25], [79, 28], [89, 25]],
      [[72, 36], [84, 41], [94, 45]],
      [[93, 22], [101, 18], [106, 15], [111, 12]],
      [[118, 33], [128, 38], [138, 36]],
      [[24, -17], [30, -25], [36, -30]]
    ];
    countryLines.forEach((line) => drawPolyline(line, '#b6ead1', 0.9, 0.75));

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  };

  useEffect(() => {
    selectedPubkeyRef.current = selectedValidator?.fullPubkey || null;
    selectedPeerSetRef.current = new Set(selectedPeers.map((peer) => peer.fullPubkey));
    selectedClusterRef.current = selectedValidator?.cluster || null;
  }, [selectedValidator, selectedPeers]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const cacheRaw = window.localStorage.getItem('solana-globe-detail-cache');
      if (cacheRaw) {
        const cacheParsed = JSON.parse(cacheRaw) as Record<string, ObjectDetailPayload>;
        if (cacheParsed && typeof cacheParsed === 'object') {
          detailPayloadCacheRef.current = cacheParsed;
        }
      }

      const raw = window.localStorage.getItem('solana-globe-detail-windows');
      if (!raw) return;
      const parsed = JSON.parse(raw) as Array<{
        pubkey: string;
        title: string;
        relatedLimit?: number;
        signaturesLimit?: number;
        x?: number;
        y?: number;
      }>;
      if (!Array.isArray(parsed)) return;

      parsed.slice(0, 4).forEach((entry) => {
        if (entry?.pubkey && typeof entry.pubkey === 'string') {
          void openDetailWindow(entry.pubkey, entry.title || undefined, {
            relatedLimit: entry.relatedLimit,
            signaturesLimit: entry.signaturesLimit,
            x: entry.x,
            y: entry.y
          });
        }
      });
    } catch {
      // Ignore malformed local storage.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const persisted = detailWindows
      .filter((window) => !window.loading && !window.error)
      .slice(-4)
      .map((window) => ({
        pubkey: window.pubkey,
        title: window.title,
        relatedLimit: window.relatedLimit,
        signaturesLimit: window.signaturesLimit,
        x: window.x,
        y: window.y
      }));
    window.localStorage.setItem('solana-globe-detail-windows', JSON.stringify(persisted));
    const trimmedCache = Object.entries(detailPayloadCacheRef.current)
      .slice(-30)
      .reduce<Record<string, ObjectDetailPayload>>((acc, [key, value]) => {
        acc[key] = value;
        return acc;
      }, {});
    window.localStorage.setItem('solana-globe-detail-cache', JSON.stringify(trimmedCache));
  }, [detailWindows]);

  useEffect(() => {
    const onPointerMove = (event: MouseEvent) => {
      const drag = dragWindowRef.current;
      if (!drag) return;
      moveWindow(drag.id, event.clientX - drag.offsetX, event.clientY - drag.offsetY);
    };

    const onPointerUp = () => {
      dragWindowRef.current = null;
    };

    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);
    return () => {
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
    };
  }, []);

  const latLonToVector3 = (lat: number, lon: number, radius: number = 100): THREE.Vector3 => {
    const phi = ((90 - lat) * Math.PI) / 180;
    const theta = ((lon + 180) * Math.PI) / 180;
    return new THREE.Vector3(
      radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.cos(phi),
      radius * Math.sin(phi) * Math.sin(theta)
    );
  };

  const disposeMaterial = (material?: THREE.Material | THREE.Material[]): void => {
    if (!material) return;
    if (Array.isArray(material)) {
      material.forEach((m) => m.dispose());
      return;
    }
    material.dispose();
  };

  const clearGroup = (group: THREE.Group): void => {
    while (group.children.length > 0) {
      const child = group.children.pop();
      if (!child) continue;
      group.remove(child);
      const renderable = child as THREE.Object3D & {
        geometry?: THREE.BufferGeometry;
        material?: THREE.Material | THREE.Material[];
      };
      renderable.geometry?.dispose();
      disposeMaterial(renderable.material);
    }
  };

  const applyMeshHighlights = (hoveredMesh?: THREE.Mesh): void => {
    const selectedPubkey = selectedPubkeyRef.current;
    const peerSet = selectedPeerSetRef.current;

    validatorMeshesRef.current.forEach((mesh) => {
      const material = mesh.material as THREE.MeshPhongMaterial;
      const validator = mesh.userData.validator as Validator;
      mesh.scale.set(1, 1, 1);
      material.emissiveIntensity = 0.45;

      if (selectedPubkey && validator.fullPubkey === selectedPubkey) {
        mesh.scale.set(1.45, 1.45, 1.45);
        material.emissiveIntensity = 1.25;
      } else if (peerSet.has(validator.fullPubkey)) {
        mesh.scale.set(1.2, 1.2, 1.2);
        material.emissiveIntensity = 0.95;
      }
    });

    if (hoveredMesh) {
      const material = hoveredMesh.material as THREE.MeshPhongMaterial;
      material.emissiveIntensity = 1.1;
      hoveredMesh.scale.set(1.32, 1.32, 1.32);
    }
  };

  const updateClusterLinesVisibility = (): void => {
    const selectedCluster = selectedClusterRef.current;
    const hoveredCluster = hoveredClusterRef.current;
    const activeCluster = selectedCluster || hoveredCluster;

    Object.entries(lineMeshesByClusterRef.current).forEach(([clusterName, lines]) => {
      const isSelected = !!selectedCluster && clusterName === selectedCluster;
      const isHovered = !selectedCluster && !!hoveredCluster && clusterName === hoveredCluster;
      const visible = !!activeCluster && clusterName === activeCluster;

      lines.forEach((line) => {
        line.visible = visible;
        const material = line.material as THREE.LineBasicMaterial;
        material.opacity = isSelected ? 0.95 : isHovered ? 0.72 : 0;
      });
    });
  };

  const closeDetailWindow = (id: string): void => {
    setDetailWindows((prev) => prev.filter((window) => window.id !== id));
  };

  const bringWindowToFront = (id: string): void => {
    setDetailWindows((prev) => {
      const target = prev.find((window) => window.id === id);
      if (!target) return prev;
      return [...prev.filter((window) => window.id !== id), target];
    });
  };

  const expandRelated = (id: string): void => {
    setDetailWindows((prev) =>
      prev.map((window) =>
        window.id === id ? { ...window, relatedLimit: Math.min((window.relatedLimit || 8) + 8, 100) } : window
      )
    );
  };

  const expandSignatures = (id: string): void => {
    setDetailWindows((prev) =>
      prev.map((window) =>
        window.id === id ? { ...window, signaturesLimit: Math.min((window.signaturesLimit || 5) + 5, 50) } : window
      )
    );
  };

  const startWindowDrag = (id: string, event: React.MouseEvent<HTMLDivElement>): void => {
    const target = detailWindows.find((window) => window.id === id);
    if (!target) return;
    dragWindowRef.current = {
      id,
      offsetX: event.clientX - target.x,
      offsetY: event.clientY - target.y
    };
    bringWindowToFront(id);
    event.preventDefault();
  };

  const moveWindow = (id: string, x: number, y: number): void => {
    const maxWidth = typeof window !== 'undefined' ? window.innerWidth : 1400;
    const maxHeight = typeof window !== 'undefined' ? window.innerHeight : 900;
    setDetailWindows((prev) =>
      prev.map((detailWindow) =>
        detailWindow.id === id
          ? {
              ...detailWindow,
              x: Math.max(8, Math.min(x, maxWidth - 380)),
              y: Math.max(100, Math.min(y, maxHeight - 380))
            }
          : detailWindow
      )
    );
  };

  const openDetailWindow = async (
    pubkey: string,
    title?: string,
    options?: { x?: number; y?: number; relatedLimit?: number; signaturesLimit?: number }
  ): Promise<void> => {
    const existing = detailWindows.find((window) => window.pubkey === pubkey && !window.error);
    if (existing) {
      bringWindowToFront(existing.id);
      return;
    }

    const id = `${pubkey}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const displayTitle = title || `Object ${pubkey.slice(0, 8)}...${pubkey.slice(-6)}`;

    const cachedPayload = detailPayloadCacheRef.current[pubkey];

    setDetailWindows((prev) => [
      ...prev.slice(-5),
      {
        id,
        pubkey,
        title: displayTitle,
        loading: !cachedPayload,
        error: null,
        data: cachedPayload || null,
        relatedLimit: options?.relatedLimit || 8,
        signaturesLimit: options?.signaturesLimit || 5,
        x: options?.x ?? 24 + prev.length * 16,
        y: options?.y ?? 120 + prev.length * 18
      }
    ]);

    if (cachedPayload) return;

    try {
      if (SHOULD_USE_MOCK_DATA) {
        const mockPayload = createMockObjectDetails(pubkey);
        detailPayloadCacheRef.current[pubkey] = mockPayload;
        setDetailWindows((prev) =>
          prev.map((window) =>
            window.id === id ? { ...window, loading: false, error: null, data: mockPayload } : window
          )
        );
        return;
      }

      const response = await fetch(apiUrl('/api/solana/object-details'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pubkey }),
        cache: 'no-store'
      });

      let payload = (await response.json().catch(() => ({}))) as ObjectDetailPayload & { error?: string };
      if (!response.ok && response.status === 404) {
        payload = await fetchObjectDetailsDirect(pubkey);
      } else if (!response.ok) {
        throw new Error(payload.error || 'Unable to load object details');
      }
      detailPayloadCacheRef.current[pubkey] = payload;

      setDetailWindows((prev) =>
        prev.map((window) =>
          window.id === id ? { ...window, loading: false, error: null, data: payload } : window
        )
      );
    } catch (error) {
      if (SHOULD_USE_MOCK_DATA) {
        const mockPayload = createMockObjectDetails(pubkey);
        detailPayloadCacheRef.current[pubkey] = mockPayload;
        setDetailWindows((prev) =>
          prev.map((window) =>
            window.id === id ? { ...window, loading: false, error: null, data: mockPayload } : window
          )
        );
        return;
      }

      try {
        const fallbackPayload = createMockObjectDetails(pubkey);
        detailPayloadCacheRef.current[pubkey] = fallbackPayload;
        setDetailWindows((prev) =>
          prev.map((window) =>
            window.id === id ? { ...window, loading: false, error: null, data: fallbackPayload } : window
          )
        );
        return;
      } catch {
        // Continue to error branch
      }

      const message = error instanceof Error ? error.message : 'Unknown error';
      setDetailWindows((prev) =>
        prev.map((window) =>
          window.id === id ? { ...window, loading: false, error: message, data: null } : window
        )
      );
    }
  };

  const syncValidatorVisuals = (): void => {
    const validatorGroup = validatorGroupRef.current;
    if (!validatorGroup) return;

    clearGroup(validatorGroup);
    validatorMeshesRef.current = [];
    auraMeshesRef.current = [];
    lineMeshesByClusterRef.current = {};

    validatorsRef.current.forEach((validator) => {
      const pos = latLonToVector3(validator.location.lat, validator.location.lon, 104);
      const size = Math.max(1.5, Math.min(4, validator.stake / 100000));
      const riskColor = getRiskColor(validator.riskScore);

      const geometry = new THREE.IcosahedronGeometry(size, 16);
      const material = new THREE.MeshPhongMaterial({
        color: riskColor,
        emissive: riskColor,
        shininess: 100
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.copy(pos);
      mesh.userData = { validator };
      mesh.renderOrder = 10;
      validatorGroup.add(mesh);
      validatorMeshesRef.current.push(mesh);

      const auraGeometry = new THREE.TorusGeometry(size * 1.8, 0.25, 24, 32);
      const auraMaterial = new THREE.MeshPhongMaterial({
        color: riskColor,
        emissive: riskColor,
        transparent: true,
        opacity: 0.28,
        depthTest: false
      });
      const aura = new THREE.Mesh(auraGeometry, auraMaterial);
      aura.position.copy(pos);
      aura.renderOrder = 9;
      validatorGroup.add(aura);
      auraMeshesRef.current.push(aura);
    });

    Object.entries(clustersRef.current).forEach(([clusterName, validators]) => {
      if (!validators || validators.length < 2) return;
      lineMeshesByClusterRef.current[clusterName] = [];

      for (let i = 0; i < validators.length - 1; i++) {
        const v1 = validators[i];
        const v2 = validators[i + 1];

        const p1 = latLonToVector3(v1.location.lat, v1.location.lon, 104);
        const p2 = latLonToVector3(v2.location.lat, v2.location.lon, 104);
        const mid = p1.clone().add(p2).multiplyScalar(0.5).normalize().multiplyScalar(128);
        const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
        const points = curve.getPoints(24);

        const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
        const lineMaterial = new THREE.LineBasicMaterial({
          color: 0x4a9eff,
          transparent: true,
          opacity: 0.6,
          depthTest: false,
          depthWrite: false
        });
        const line = new THREE.Line(lineGeometry, lineMaterial);
        line.renderOrder = 8;
        line.visible = false;
        validatorGroup.add(line);
        lineMeshesByClusterRef.current[clusterName].push(line);
      }
    });

    applyMeshHighlights();
    updateClusterLinesVisibility();
  };

  const fetchSolPrice = async (): Promise<void> => {
    try {
      if (SHOULD_USE_MOCK_DATA) {
        const payload = createMockPrice();
        if (typeof payload.solUsd === 'number') setSolPriceUsd(payload.solUsd);
        return;
      }

      const response = await fetch(apiUrl('/api/solana/price'), { method: 'GET', cache: 'no-store' });
      let payload: PricePayload = await response.json().catch(() => ({}));
      if (!response.ok && response.status === 404) {
        payload = await fetchPriceDirect();
      } else if (!response.ok) {
        return;
      }
      if (typeof payload.solUsd !== 'number') return;
      setSolPriceUsd(payload.solUsd);
    } catch {
      try {
        const direct = await fetchPriceDirect();
        if (typeof direct.solUsd === 'number') {
          setSolPriceUsd(direct.solUsd);
        }
      } catch {
        const mock = createMockPrice();
        if (typeof mock.solUsd === 'number') {
          setSolPriceUsd(mock.solUsd);
        }
      }
    }
  };

  const fetchValidators = async (): Promise<void> => {
    try {
      setStats((prev) => ({ ...prev, loading: true, error: null }));

      let payload: VoteAccountsPayload;
      if (SHOULD_USE_MOCK_DATA) {
        payload = createMockVoteAccounts();
      } else {
        const response = await fetch(apiUrl('/api/solana/vote-accounts'), { method: 'GET', cache: 'no-store' });
        payload = await response.json().catch(() => ({}));

        if (!response.ok && response.status === 404) {
          payload = await fetchVoteAccountsDirect();
        } else if (!response.ok) {
          throw new Error(payload.error || 'RPC request failed');
        }
      }

      const current = payload.current || [];
      const delinquent = payload.delinquent || [];
      const allValidators = [...current, ...delinquent];

      const processed: Validator[] = [];
      const clusters: Record<string, Validator[]> = {};
      const locationCounts: Record<string, number> = {};
      const locations: Location[] = [
        { lat: 40.7128, lon: -74.006, country: 'US', city: 'New York' },
        { lat: 51.5074, lon: -0.1278, country: 'UK', city: 'London' },
        { lat: 35.6762, lon: 139.6503, country: 'JP', city: 'Tokyo' },
        { lat: 52.52, lon: 13.405, country: 'DE', city: 'Berlin' },
        { lat: 48.8566, lon: 2.3522, country: 'FR', city: 'Paris' },
        { lat: 37.7749, lon: -122.4194, country: 'US', city: 'San Francisco' },
        { lat: -33.8688, lon: 151.2093, country: 'AU', city: 'Sydney' },
        { lat: 1.3521, lon: 103.8198, country: 'SG', city: 'Singapore' },
        { lat: 55.7558, lon: 37.6173, country: 'RU', city: 'Moscow' },
        { lat: 39.9042, lon: 116.4074, country: 'CN', city: 'Beijing' }
      ];
      const visibleCount = Math.min(allValidators.length, 200);

      for (let i = 0; i < visibleCount; i++) {
        const validator = allValidators[i];
        const nodePubkey = validator.nodePubkey;
        const stake = toSafeNumber(validator.activatedStake, 0) / 1e9;
        const epochCredits = parseEpochCredits(validator.epochCredits);
        const commission = toSafeNumber(validator.commission, 0);
        const isActive = i < current.length;
        const riskScore = computeRiskScore({
          commission,
          epochCredits,
          stake,
          isActive,
          inflationRewardSol: null
        });
        const location = SHOULD_USE_MOCK_DATA
          ? createGlobalMockLocation(i, visibleCount, nodePubkey)
          : (() => {
              const hashCode = nodePubkey.charCodeAt(0) + nodePubkey.charCodeAt(1);
              const baseLocation = locations[hashCode % locations.length];
              const locationKey = `${baseLocation.city}-${baseLocation.country}`;
              const occurrence = locationCounts[locationKey] || 0;
              locationCounts[locationKey] = occurrence + 1;
              return distributedLocation(baseLocation, occurrence, nodePubkey);
            })();

        const validatorObj: Validator = {
          pubkey: `${nodePubkey.slice(0, 8)}...${nodePubkey.slice(-8)}`,
          fullPubkey: nodePubkey,
          stake,
          isActive,
          riskScore,
          inflationRewardSol: null,
          inflationPostBalanceSol: null,
          location,
          cluster: validator.votingPower ? `Cluster-${(hashString(nodePubkey) % 16) + 1}` : 'Independent',
          commission,
          epochCredits
        };

        processed.push(validatorObj);
        if (!clusters[validatorObj.cluster]) clusters[validatorObj.cluster] = [];
        clusters[validatorObj.cluster].push(validatorObj);
      }

      let signalsPayload: ValidatorSignalsPayload = {};
      try {
        if (SHOULD_USE_MOCK_DATA) {
          signalsPayload = createMockValidatorSignals(processed.map((v) => v.fullPubkey));
        } else {
          const signalsResponse = await fetch(apiUrl('/api/solana/validator-signals'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ votePubkeys: processed.map((v) => v.fullPubkey) }),
            cache: 'no-store'
          });

          signalsPayload = await signalsResponse.json().catch(() => ({}));
          if (!signalsResponse.ok && signalsResponse.status === 404) {
            signalsPayload = await fetchValidatorSignalsDirect(processed.map((v) => v.fullPubkey));
          }
        }
      } catch {
        signalsPayload = createMockValidatorSignals(processed.map((v) => v.fullPubkey));
      }

      if (signalsPayload.signals) {
        processed.forEach((validator) => {
          const signal = signalsPayload.signals?.[validator.fullPubkey];
          const inflationRewardSol = signal?.inflationRewardSol ?? null;
          const inflationPostBalanceSol = signal?.inflationPostBalanceSol ?? null;
          validator.inflationRewardSol = inflationRewardSol;
          validator.inflationPostBalanceSol = inflationPostBalanceSol;
          validator.riskScore = computeRiskScore({
            commission: validator.commission,
            epochCredits: validator.epochCredits,
            stake: validator.stake,
            isActive: validator.isActive,
            inflationRewardSol
          });
        });
      }

      if (SHOULD_USE_MOCK_DATA) {
        assignMockRiskDistribution(processed);
      }

      validatorsRef.current = processed;
      clustersRef.current = clusters;
      syncValidatorVisuals();

      if (selectedPubkeyRef.current) {
        const updatedSelected = processed.find((v) => v.fullPubkey === selectedPubkeyRef.current) || null;
        setSelectedValidator(updatedSelected);
        if (updatedSelected) {
          setSelectedPeers(
            (clusters[updatedSelected.cluster] || [])
              .filter((v) => v.fullPubkey !== updatedSelected.fullPubkey)
              .slice(0, 8)
          );
        } else {
          setSelectedPeers([]);
        }
      }

      const totalStake = allValidators.reduce(
        (sum, validator) => sum + toSafeNumber(validator.activatedStake, 0) / 1e9,
        0
      );
      setStats({
        totalValidators: allValidators.length,
        activeValidators: current.length,
        totalStake,
        loading: false,
        error: null,
        lastUpdate: SHOULD_USE_MOCK_DATA
          ? `Mock snapshot ${MOCK_SNAPSHOT_DATE}`
          : new Date().toLocaleTimeString()
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setStats((prev) => ({ ...prev, loading: false, error: errorMessage }));
    }
  };

  const renderGlobe = (): (() => void) | void => {
    if (!containerRef.current || rendererRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0a);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 10000);
    camera.position.set(0, 0, 220);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.domElement.style.cursor = 'grab';
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const globeGeometry = new THREE.SphereGeometry(100, 80, 80);
    const globeTexture = createEarthTexture();
    globeTextureRef.current = globeTexture;
    const globeMaterial = new THREE.MeshPhongMaterial({
      map: globeTexture,
      color: 0xffffff,
      emissive: 0x0b1220,
      emissiveIntensity: 0.2,
      shininess: 18,
      transparent: true,
      opacity: 0.99
    });
    const globe = new THREE.Mesh(globeGeometry, globeMaterial);
    scene.add(globe);
    globeRef.current = globe;

    // Try a real Earth texture first; keep procedural map as fallback.
    const textureLoader = new THREE.TextureLoader();
    textureLoader.load(
      EARTH_TEXTURE_URL,
      (loadedTexture) => {
        loadedTexture.colorSpace = THREE.SRGBColorSpace;
        globeMaterial.map = loadedTexture;
        globeMaterial.needsUpdate = true;
        globeTextureRef.current?.dispose();
        globeTextureRef.current = loadedTexture;
      },
      undefined,
      () => {
        // Keep fallback texture if remote image fails.
      }
    );

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const pointLight = new THREE.PointLight(0xffffff, 0.8);
    pointLight.position.set(100, 100, 100);
    scene.add(pointLight);

    const validatorGroup = new THREE.Group();
    scene.add(validatorGroup);
    validatorGroupRef.current = validatorGroup;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.85;
    controls.zoomSpeed = 1.0;
    controls.enablePan = false;
    controls.minDistance = 120;
    controls.maxDistance = 560;
    controls.addEventListener('start', () => {
      renderer.domElement.style.cursor = 'grabbing';
    });
    controls.addEventListener('end', () => {
      renderer.domElement.style.cursor = 'grab';
    });
    controlsRef.current = controls;

    const onMouseMove = (event: MouseEvent): void => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouseRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycasterRef.current.setFromCamera(mouseRef.current, camera);
      const intersects = raycasterRef.current.intersectObjects(validatorMeshesRef.current);

      if (intersects.length > 0) {
        const hovered = intersects[0].object as THREE.Mesh;
        const hoveredValidatorData = (hovered.userData as { validator: Validator }).validator;
        hoveredClusterRef.current = hoveredValidatorData.cluster;
        setHoveredValidator(hoveredValidatorData);
        applyMeshHighlights(hovered);
        updateClusterLinesVisibility();
      } else {
        hoveredClusterRef.current = null;
        setHoveredValidator(null);
        applyMeshHighlights();
        updateClusterLinesVisibility();
      }
    };

    const onClick = (event: MouseEvent): void => {
      const rect = renderer.domElement.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      const mouse = new THREE.Vector2(x, y);

      raycasterRef.current.setFromCamera(mouse, camera);
      const intersects = raycasterRef.current.intersectObjects(validatorMeshesRef.current);
      const globeIntersects = globeRef.current
        ? raycasterRef.current.intersectObject(globeRef.current)
        : [];

      if (intersects.length === 0) {
        // Click fuera del globo: limpia selección persistente y líneas.
        if (globeIntersects.length === 0) {
          setSelectedValidator(null);
          setSelectedPeers([]);
          setDetailWindows([]);
          selectedPubkeyRef.current = null;
          selectedPeerSetRef.current = new Set();
          selectedClusterRef.current = null;
        }
        applyMeshHighlights();
        updateClusterLinesVisibility();
        return;
      }

      const selected = (intersects[0].object as THREE.Mesh).userData.validator as Validator;
      const peers = (clustersRef.current[selected.cluster] || [])
        .filter((v) => v.fullPubkey !== selected.fullPubkey)
        .slice(0, 8);

      setSelectedValidator(selected);
      setSelectedPeers(peers);
      selectedClusterRef.current = selected.cluster;
      applyMeshHighlights(intersects[0].object as THREE.Mesh);
      updateClusterLinesVisibility();
      void openDetailWindow(selected.fullPubkey, `Validator ${selected.pubkey}`);
    };

    renderer.domElement.addEventListener('mousemove', onMouseMove);
    renderer.domElement.addEventListener('click', onClick);

    const animate = (): void => {
      animationIdRef.current = requestAnimationFrame(animate);

      if (globeRef.current) globeRef.current.rotation.y += 0.00065;
      if (validatorGroupRef.current) validatorGroupRef.current.rotation.y += 0.00065;

      const time = Date.now() * 0.001;
      auraMeshesRef.current.forEach((aura, i) => {
        (aura.material as THREE.MeshPhongMaterial).opacity = 0.2 + Math.sin(time * 2 + i) * 0.15;
        aura.rotation.z += 0.008;
      });

      controls.update();
      renderer.render(scene, camera);
    };

    animate();
    syncValidatorVisuals();

    const handleResize = (): void => {
      if (!containerRef.current || !rendererRef.current || !cameraRef.current) return;
      const newWidth = containerRef.current.clientWidth;
      const newHeight = containerRef.current.clientHeight;
      cameraRef.current.aspect = newWidth / newHeight;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(newWidth, newHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('mousemove', onMouseMove);
      renderer.domElement.removeEventListener('click', onClick);
      if (animationIdRef.current) cancelAnimationFrame(animationIdRef.current);
      controls.dispose();
      clearGroup(validatorGroup);
      globeGeometry.dispose();
      globeMaterial.dispose();
      globeTextureRef.current?.dispose();
      globeTextureRef.current = null;
      renderer.dispose();
      if (containerRef.current && renderer.domElement.parentNode === containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
      rendererRef.current = null;
      sceneRef.current = null;
      globeRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
      validatorGroupRef.current = null;
      validatorMeshesRef.current = [];
      auraMeshesRef.current = [];
      lineMeshesByClusterRef.current = {};
      hoveredClusterRef.current = null;
      selectedClusterRef.current = null;
    };
  };

  useEffect(() => {
    fetchValidators();
    fetchSolPrice();
    const validatorsInterval = setInterval(fetchValidators, 30000);
    const priceInterval = setInterval(fetchSolPrice, 60000);
    return () => {
      clearInterval(validatorsInterval);
      clearInterval(priceInterval);
    };
  }, []);

  useEffect(() => {
    const cleanup = renderGlobe();
    return cleanup;
  }, []);

  const inspectorValidator = selectedValidator || hoveredValidator;
  const averageRisk =
    validatorsRef.current.length > 0
      ? validatorsRef.current.reduce((sum, validator) => sum + validator.riskScore, 0) / validatorsRef.current.length
      : 0;

  return (
    <div style={{ width: '100%', height: '100vh', display: 'flex', flexDirection: 'column', fontFamily: 'Space Mono, monospace', backgroundColor: '#0a0a0a', color: '#00ff88', cursor: 'default' }}>
      <div
        style={{
          padding: '20px',
          borderBottom: '1px solid #2a2a4a',
          backgroundColor: '#0f0f1e',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          zIndex: 10
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              style={{
                border: '1px solid rgba(0,255,176,.6)',
                background: 'rgba(9,13,20,.92)',
                color: '#00FFB0',
                padding: '0.52rem 0.9rem',
                fontFamily: 'DM Mono, monospace',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                fontSize: '0.7rem',
                cursor: 'pointer',
                backdropFilter: 'blur(6px)',
                boxShadow: '0 6px 20px rgba(0,0,0,.28)',
                whiteSpace: 'nowrap',
                flexShrink: 0
              }}
            >
              Volver al inicio
            </button>
          )}
          <div style={{ minWidth: 0 }}>
            <h1 style={{ margin: '0 0 8px 0', fontSize: '24px', fontWeight: 'bold' }}>⚛️ SOLANA VALIDATOR GLOBE</h1>
            <p style={{ margin: 0, fontSize: '12px', color: '#00aa44', opacity: 0.8 }}>
              Real-time network topology visualization
            </p>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ margin: '0 0 4px 0', fontSize: '14px' }}>{stats.loading ? 'Loading...' : `✓ Last updated: ${stats.lastUpdate}`}</p>
          {solPriceUsd && <p style={{ margin: 0, fontSize: '12px', color: '#8ed7ff' }}>SOL/USD: ${numberFormat.format(solPriceUsd)}</p>}
          {stats.error && <p style={{ margin: 0, fontSize: '12px', color: '#ff6600' }}>⚠️ {stats.error}</p>}
        </div>
      </div>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <div ref={containerRef} style={{ flex: 1, position: 'relative', background: 'linear-gradient(135deg, #0a0a0a 0%, #0f0f1e 100%)' }}>
          {selectedValidator && (
            <div
              style={{
                position: 'absolute',
                top: 14,
                left: 14,
                maxWidth: 320,
                border: '1px solid rgba(0,255,176,.45)',
                background: 'rgba(9,13,20,.82)',
                backdropFilter: 'blur(8px)',
                padding: '12px',
                fontSize: '11px',
                lineHeight: 1.5,
                pointerEvents: 'none',
                zIndex: 12
              }}
            >
              <div style={{ color: '#8ed7ff', marginBottom: 6, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Selected Validator</div>
              <div>{selectedValidator.pubkey}</div>
              <div>{selectedValidator.location.city}, {selectedValidator.location.country}</div>
              <div>{formatSOL(selectedValidator.stake)}</div>
              <div style={{ color: '#a5ffde' }}>{solPriceUsd ? formatUSDT(toUsdt(selectedValidator.stake)) : 'USDT: --'}</div>
              <div style={{ color: '#ffd37b' }}>
                Risk: {formatRisk(selectedValidator.riskScore)} ({getRiskLabel(selectedValidator.riskScore)})
              </div>
              <div style={{ color: '#9ecbff' }}>
                Inflation Reward (epoch): {selectedValidator.inflationRewardSol == null ? '--' : formatSOL(selectedValidator.inflationRewardSol)}
              </div>
            </div>
          )}
          {selectedPeers.length > 0 && (
            <div
              style={{
                position: 'absolute',
                top: 14,
                right: 14,
                width: 320,
                border: '1px solid rgba(74,158,255,.45)',
                background: 'rgba(9,13,20,.82)',
                backdropFilter: 'blur(8px)',
                padding: '12px',
                fontSize: '11px',
                lineHeight: 1.45,
                pointerEvents: 'none',
                zIndex: 12
              }}
            >
              <div style={{ color: '#8ed7ff', marginBottom: 6, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Cluster Peers</div>
              {selectedPeers.map((peer) => (
                <div key={peer.fullPubkey} style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                  <span style={{ color: '#b8f9e6' }}>{peer.pubkey}</span>
                  <span style={{ color: '#9ecbff' }}>{formatSOL(peer.stake)}</span>
                  <span style={{ color: '#ffd37b' }}>{formatRisk(peer.riskScore)}</span>
                </div>
              ))}
            </div>
          )}
          {detailWindows.map((window, index) => (
            <div
              key={window.id}
              style={{
                position: 'absolute',
                top: window.y,
                left: window.x,
                width: 360,
                maxHeight: 360,
                overflowY: 'auto',
                border: '1px solid rgba(120,170,255,.55)',
                background: 'rgba(8,13,24,.92)',
                backdropFilter: 'blur(8px)',
                padding: '10px',
                fontSize: '11px',
                lineHeight: 1.45,
                zIndex: 20 + index,
                pointerEvents: 'auto',
                boxShadow: '0 8px 24px rgba(0,0,0,.45)'
              }}
            >
              <div
                onMouseDown={(event) => startWindowDrag(window.id, event)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 8,
                  cursor: 'move',
                  userSelect: 'none'
                }}
              >
                <div style={{ color: '#9ecbff', letterSpacing: '0.05em', textTransform: 'uppercase' }}>{window.title}</div>
                <button
                  type="button"
                  onMouseDown={(event) => event.stopPropagation()}
                  onClick={() => closeDetailWindow(window.id)}
                  style={{
                    border: '1px solid rgba(255,255,255,.25)',
                    background: 'rgba(255,255,255,.06)',
                    color: '#d8e9ff',
                    padding: '2px 6px',
                    cursor: 'pointer',
                    fontSize: 10
                  }}
                >
                  Close
                </button>
              </div>

              {window.loading && <div style={{ color: '#c3dbff' }}>Extrayendo información on-chain...</div>}
              {!window.loading && window.error && <div style={{ color: '#ff9a8b' }}>{window.error}</div>}
              {!window.loading && !window.error && window.data && (
                <div style={{ display: 'grid', gap: 8 }}>
                  <div style={{ color: '#b9e0ff' }}>Pubkey: {window.data.requestedPubkey}</div>
                  <div style={{ color: '#7ef0c9' }}>Balance: {formatSOL(window.data.balanceSol)}</div>
                  {solPriceUsd && <div style={{ color: '#8ed7ff' }}>Equivalent: {formatUSDT(toUsdt(window.data.balanceSol))}</div>}
                  <div style={{ color: '#9ca7bc' }}>Owner: {window.data.account.owner || '--'}</div>
                  <div style={{ color: '#9ca7bc' }}>Executable: {window.data.account.executable ? 'Yes' : 'No'}</div>

                  {window.data.validator && (
                    <div style={{ borderTop: '1px solid rgba(255,255,255,.12)', paddingTop: 8, display: 'grid', gap: 4 }}>
                      <div style={{ color: '#ffd37b' }}>Vote Pubkey: {window.data.validator.votePubkey}</div>
                      <div style={{ color: '#ffd37b' }}>Node Pubkey: {window.data.validator.nodePubkey}</div>
                      <div style={{ color: '#ffd37b' }}>Activated Stake: {formatSOL(window.data.validator.activatedStakeSol)}</div>
                      <div style={{ color: '#ffd37b' }}>Commission: {window.data.validator.commission}%</div>
                      <div style={{ color: '#ffd37b' }}>Epoch Credits: {window.data.validator.epochCredits}</div>
                      <div style={{ color: '#ffd37b' }}>
                        Inflation Reward (epoch {window.data.rewardEpoch}):{' '}
                        {window.data.validator.inflationRewardSol == null ? '--' : formatSOL(window.data.validator.inflationRewardSol)}
                      </div>
                    </div>
                  )}

                  {window.data.clusterNodeInfo && (
                    <div style={{ borderTop: '1px solid rgba(255,255,255,.12)', paddingTop: 8, display: 'grid', gap: 4 }}>
                      <div style={{ color: '#b7d6ff' }}>Gossip: {window.data.clusterNodeInfo.gossip || '--'}</div>
                      <div style={{ color: '#b7d6ff' }}>TPU: {window.data.clusterNodeInfo.tpu || '--'}</div>
                      <div style={{ color: '#b7d6ff' }}>RPC: {window.data.clusterNodeInfo.rpc || '--'}</div>
                      <div style={{ color: '#b7d6ff' }}>Version: {window.data.clusterNodeInfo.version || '--'}</div>
                    </div>
                  )}

                  {window.data.relatedObjects.length > 0 && (
                    <div style={{ borderTop: '1px solid rgba(255,255,255,.12)', paddingTop: 8, display: 'grid', gap: 6 }}>
                      <div style={{ color: '#9ecbff', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Related Objects</div>
                      {window.data.relatedObjects.slice(0, window.relatedLimit || 8).map((obj, objIndex) => (
                        <button
                          key={`${window.id}-${obj.pubkey}-${objIndex}`}
                          type="button"
                          onClick={() => void openDetailWindow(obj.pubkey, `${obj.label} ${obj.pubkey.slice(0, 6)}...`)}
                          style={{
                            border: '1px solid rgba(158,203,255,.35)',
                            background: 'rgba(158,203,255,.08)',
                            color: '#d6e9ff',
                            padding: '6px',
                            textAlign: 'left',
                            cursor: 'pointer',
                            fontSize: 10
                          }}
                        >
                          <div>{obj.label}</div>
                          <div style={{ color: '#9bb2ce' }}>{obj.pubkey}</div>
                          <div style={{ color: '#87a4c8' }}>{obj.description}</div>
                        </button>
                      ))}
                      {window.data.relatedObjects.length > (window.relatedLimit || 8) && (
                        <button
                          type="button"
                          onClick={() => expandRelated(window.id)}
                          style={{
                            border: '1px solid rgba(255,255,255,.2)',
                            background: 'rgba(255,255,255,.05)',
                            color: '#cfe3ff',
                            padding: '6px',
                            cursor: 'pointer',
                            fontSize: 10
                          }}
                        >
                          Show more related objects
                        </button>
                      )}
                    </div>
                  )}

                  {window.data.recentSignatures.length > 0 && (
                    <div style={{ borderTop: '1px solid rgba(255,255,255,.12)', paddingTop: 8, display: 'grid', gap: 4 }}>
                      <div style={{ color: '#9ecbff', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Recent Signatures</div>
                      {window.data.recentSignatures.slice(0, window.signaturesLimit || 5).map((sig, sigIndex) => (
                        <div key={`${window.id}-sig-${sigIndex}`} style={{ color: '#9bb2ce' }}>
                          {sig.signature.slice(0, 14)}... slot {sig.slot}
                        </div>
                      ))}
                      {window.data.recentSignatures.length > (window.signaturesLimit || 5) && (
                        <button
                          type="button"
                          onClick={() => expandSignatures(window.id)}
                          style={{
                            border: '1px solid rgba(255,255,255,.2)',
                            background: 'rgba(255,255,255,.05)',
                            color: '#cfe3ff',
                            padding: '6px',
                            cursor: 'pointer',
                            fontSize: 10
                          }}
                        >
                          Show more signatures
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        <div
          style={{
            width: '360px',
            padding: '20px',
            borderLeft: '1px solid #2a2a4a',
            backgroundColor: '#0f0f1e',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
          }}
        >
          <div style={{ borderBottom: '1px solid #2a2a4a', paddingBottom: '20px' }}>
            <h3 style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#00ff88', textTransform: 'uppercase', letterSpacing: '1px' }}>Network Stats</h3>
            <div style={{ display: 'grid', gap: '8px', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#aaa' }}>Total Validators:</span>
                <span style={{ color: '#00ff88', fontWeight: 'bold' }}>{stats.totalValidators.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#aaa' }}>Active:</span>
                <span style={{ color: '#00ff88', fontWeight: 'bold' }}>{stats.activeValidators.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#aaa' }}>Total Stake:</span>
                <span style={{ color: '#00ff88', fontWeight: 'bold' }}>{formatSOL(stats.totalStake)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#aaa' }}>Equivalent:</span>
                <span style={{ color: '#8ed7ff', fontWeight: 'bold' }}>{solPriceUsd ? formatUSDT(toUsdt(stats.totalStake)) : 'USDT: --'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#aaa' }}>Displayed:</span>
                <span style={{ color: '#00ff88', fontWeight: 'bold' }}>{validatorsRef.current.length}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#aaa' }}>Avg Risk:</span>
                <span style={{ color: '#ffd37b', fontWeight: 'bold' }}>{formatRisk(averageRisk)}</span>
              </div>
            </div>
          </div>

          {inspectorValidator && (
            <div style={{ borderBottom: '1px solid #2a2a4a', paddingBottom: '20px' }}>
              <h3 style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#4a9eff', textTransform: 'uppercase', letterSpacing: '1px' }}>
                {selectedValidator ? 'Selected Validator' : 'Hovered Validator'}
              </h3>
              <div style={{ display: 'grid', gap: '8px', fontSize: '12px', fontFamily: 'monospace', wordBreak: 'break-all' }}>
                <div>
                  <span style={{ color: '#aaa', display: 'block', marginBottom: '2px' }}>Pubkey:</span>
                  <span style={{ color: '#00ff88' }}>{inspectorValidator.pubkey}</span>
                </div>
                <div>
                  <span style={{ color: '#aaa', display: 'block', marginBottom: '2px' }}>Location:</span>
                  <span style={{ color: '#00ff88' }}>🗺️ {inspectorValidator.location.city}, {inspectorValidator.location.country}</span>
                </div>
                <div>
                  <span style={{ color: '#aaa', display: 'block', marginBottom: '2px' }}>Stake:</span>
                  <span style={{ color: '#00ff88' }}>{formatSOL(inspectorValidator.stake)}</span>
                </div>
                <div>
                  <span style={{ color: '#aaa', display: 'block', marginBottom: '2px' }}>Equivalent:</span>
                  <span style={{ color: '#8ed7ff' }}>{solPriceUsd ? formatUSDT(toUsdt(inspectorValidator.stake)) : 'USDT: --'}</span>
                </div>
                <div>
                  <span style={{ color: '#aaa', display: 'block', marginBottom: '2px' }}>Status:</span>
                  <span style={{ color: inspectorValidator.isActive ? '#00ff88' : '#ff6600' }}>{inspectorValidator.isActive ? '🟢 Active' : '🟠 Delinquent'}</span>
                </div>
                <div>
                  <span style={{ color: '#aaa', display: 'block', marginBottom: '2px' }}>Risk Score:</span>
                  <span style={{ color: '#ffd37b' }}>{formatRisk(inspectorValidator.riskScore)}</span>
                </div>
                <div>
                  <span style={{ color: '#aaa', display: 'block', marginBottom: '2px' }}>Risk Level:</span>
                  <span style={{ color: '#ffd37b' }}>{getRiskLabel(inspectorValidator.riskScore)}</span>
                </div>
                <div>
                  <span style={{ color: '#aaa', display: 'block', marginBottom: '2px' }}>Inflation Reward (epoch):</span>
                  <span style={{ color: '#9ecbff' }}>
                    {inspectorValidator.inflationRewardSol == null ? '--' : formatSOL(inspectorValidator.inflationRewardSol)}
                  </span>
                </div>
                <div>
                  <span style={{ color: '#aaa', display: 'block', marginBottom: '2px' }}>Cluster:</span>
                  <span style={{ color: '#4a9eff' }}>{inspectorValidator.cluster}</span>
                </div>
                <div>
                  <span style={{ color: '#aaa', display: 'block', marginBottom: '2px' }}>Commission:</span>
                  <span style={{ color: '#00ff88' }}>{inspectorValidator.commission}%</span>
                </div>
              </div>
            </div>
          )}

          <div style={{ fontSize: '12px', color: '#666', lineHeight: '1.6' }}>
            <p style={{ margin: '0 0 8px 0' }}>🟢 Low · 🟡 Medium · 🟠 High · 🔴 Critical risk</p>
            <p style={{ margin: '0 0 8px 0' }}>🖱️ Hover muestra líneas de cluster · Click las fija hasta elegir otro nodo</p>
            <p style={{ margin: '0 0 8px 0' }}>🎯 Drag para rotar · wheel para zoom</p>
            <p style={{ margin: '0 0 8px 0' }}>🪟 Click en objetos relacionados abre nuevas ventanas de detalle (drilldown)</p>
            <p style={{ margin: 0 }}>↻ Validators cada 30s · Precio SOL cada 60s · Señales on-chain externas por epoch</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SolanaValidatorGlobe;
