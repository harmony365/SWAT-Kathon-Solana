// Descripcion: app/api/solana/object-details/route.ts - codigo del sistema SWAT Protocol Web3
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
import { NextResponse } from 'next/server';
import { getCached, setCached, stableJsonKey } from '../_lib/cache';

const DEFAULT_SOLANA_RPC = 'https://api.mainnet-beta.solana.com';
const OBJECT_DETAILS_TTL_MS = 180_000;

interface RpcResponse<T = unknown> {
  result?: T;
  error?: { message?: string };
}

interface VoteAccountEntry {
  votePubkey: string;
  nodePubkey: string;
  activatedStake: string;
  commission: number;
  epochCredits?: unknown;
}

function toSafeNumber(value: unknown, fallback: number = 0): number {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
}

function parseEpochCredits(epochCredits: unknown): number {
  if (Array.isArray(epochCredits) && epochCredits.length > 0) {
    const latest = epochCredits[epochCredits.length - 1];
    if (Array.isArray(latest) && latest.length >= 2) {
      return toSafeNumber(latest[1], 0);
    }
  }
  return toSafeNumber(epochCredits, 0);
}

async function rpcCall<T = unknown>(rpcUrl: string, method: string, params: unknown[] = []): Promise<RpcResponse<T>> {
  const response = await fetch(rpcUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    cache: 'no-store'
  });

  if (!response.ok) {
    return { error: { message: `RPC ${method} failed (${response.status})` } };
  }

  const payload = (await response.json().catch(() => null)) as RpcResponse<T> | null;
  return payload || { error: { message: `Invalid RPC payload for ${method}` } };
}

export async function POST(request: Request) {
  const rpcUrl = process.env.SOLANA_RPC_URL || DEFAULT_SOLANA_RPC;

  try {
    const body = await request.json().catch(() => ({}));
    const pubkey = typeof body?.pubkey === 'string' ? body.pubkey.trim() : '';

    if (!pubkey) {
      return NextResponse.json({ error: 'pubkey is required' }, { status: 400 });
    }

    const cacheKey = stableJsonKey('object-details', { rpcUrl, pubkey });
    const cached = getCached<unknown>(cacheKey);
    if (cached) {
      return NextResponse.json(cached, {
        status: 200,
        headers: { 'Cache-Control': 'no-store, max-age=0', 'X-Cache': 'HIT' }
      });
    }

    const [voteAccountsResp, accountInfoResp, balanceResp, signaturesResp, epochInfoResp, clusterNodesResp] = await Promise.all([
      rpcCall<{ current: VoteAccountEntry[]; delinquent: VoteAccountEntry[] }>(rpcUrl, 'getVoteAccounts'),
      rpcCall(rpcUrl, 'getAccountInfo', [pubkey, { encoding: 'jsonParsed' }]),
      rpcCall<{ value: number }>(rpcUrl, 'getBalance', [pubkey]),
      rpcCall<Array<{ signature: string; slot: number; blockTime: number | null; err: unknown }>>(rpcUrl, 'getSignaturesForAddress', [pubkey, { limit: 10 }]),
      rpcCall<{ epoch: number }>(rpcUrl, 'getEpochInfo'),
      rpcCall<Array<{ pubkey: string; gossip?: string; tpu?: string; rpc?: string; version?: string; featureSet?: number }>>(rpcUrl, 'getClusterNodes')
    ]);

    if (voteAccountsResp.error) {
      return NextResponse.json({ error: voteAccountsResp.error.message || 'Failed to get vote accounts' }, { status: 502 });
    }

    const current = voteAccountsResp.result?.current || [];
    const delinquent = voteAccountsResp.result?.delinquent || [];
    const allVoteAccounts = [...current, ...delinquent];

    const voteMatchByVote = allVoteAccounts.find((entry) => entry.votePubkey === pubkey);
    const voteMatchByNode = allVoteAccounts.find((entry) => entry.nodePubkey === pubkey);
    const voteMatch = voteMatchByVote || voteMatchByNode || null;

    const epoch = Number(epochInfoResp.result?.epoch || 0);
    const rewardEpoch = epoch > 0 ? epoch - 1 : 0;
    let inflationRewardSol: number | null = null;
    let inflationPostBalanceSol: number | null = null;

    if (voteMatch?.votePubkey) {
      const inflationResp = await rpcCall<Array<{ amount: number | null; postBalance: number | null }>>(rpcUrl, 'getInflationReward', [
        [voteMatch.votePubkey],
        { epoch: rewardEpoch }
      ]);
      const reward = inflationResp.result?.[0];
      inflationRewardSol = typeof reward?.amount === 'number' ? reward.amount / 1e9 : null;
      inflationPostBalanceSol = typeof reward?.postBalance === 'number' ? reward.postBalance / 1e9 : null;
    }

    const accountInfo = (accountInfoResp.result as { value?: { lamports?: number; owner?: string; executable?: boolean; rentEpoch?: number; data?: unknown } } | undefined)
      ?.value;
    const accountParsedInfo =
      accountInfo && typeof accountInfo.data === 'object' && accountInfo.data !== null
        ? (accountInfo.data as { parsed?: { info?: Record<string, unknown> } }).parsed?.info || null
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
        .filter((entry) => Math.abs(Number(entry.commission || 0) - Number(voteMatch.commission || 0)) <= 2)
        .sort((a, b) => Number(b.activatedStake || 0) - Number(a.activatedStake || 0))
        .slice(0, 8);

      peerCandidates.forEach((peer) => {
        const activatedStakeSol = Number(peer.activatedStake || 0) / 1e9;
        peers.push({
          votePubkey: peer.votePubkey,
          nodePubkey: peer.nodePubkey,
          activatedStakeSol,
          commission: Number(peer.commission || 0)
        });
        relatedObjects.push({
          type: 'validator-peer',
          label: 'Cluster Peer',
          pubkey: peer.votePubkey,
          description: `Peer validator with similar commission (${peer.commission}%).`
        });
      });
    }

    const clusterNodeInfo =
      voteMatch?.nodePubkey && Array.isArray(clusterNodesResp.result)
        ? clusterNodesResp.result.find((node) => node.pubkey === voteMatch.nodePubkey) || null
        : null;

    const payload = {
      requestedPubkey: pubkey,
      epoch,
      rewardEpoch,
      balanceSol: Number(balanceResp.result?.value || 0) / 1e9,
      account: {
        lamports: Number(accountInfo?.lamports || 0),
        owner: accountInfo?.owner || null,
        executable: Boolean(accountInfo?.executable),
        rentEpoch: accountInfo?.rentEpoch ?? null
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
            featureSet: clusterNodeInfo.featureSet || null
          }
        : null,
      recentSignatures: signaturesResp.result || [],
      relatedObjects,
      peers
    };

    setCached(cacheKey, payload, OBJECT_DETAILS_TTL_MS);
    return NextResponse.json(payload, {
      status: 200,
      headers: { 'Cache-Control': 'no-store, max-age=0', 'X-Cache': 'MISS' }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
