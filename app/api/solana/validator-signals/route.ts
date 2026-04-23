// Descripcion: app/api/solana/validator-signals/route.ts - codigo del sistema SWAT Protocol Web3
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
const SIGNALS_TTL_MS = 120_000;

interface InflationRewardEntry {
  amount: number | null;
  postBalance: number | null;
}

export async function POST(request: Request) {
  const rpcUrl = process.env.SOLANA_RPC_URL || DEFAULT_SOLANA_RPC;

  try {
    const body = await request.json().catch(() => ({}));
    const inputPubkeys = Array.isArray(body?.votePubkeys) ? body.votePubkeys : [];
    const votePubkeys = inputPubkeys.filter((value: unknown): value is string => typeof value === 'string').slice(0, 200);

    if (votePubkeys.length === 0) {
      return NextResponse.json({ signals: {} }, { status: 200 });
    }

    const sortedPubkeys = [...votePubkeys].sort();
    const cacheKey = stableJsonKey('validator-signals', { rpcUrl, votePubkeys: sortedPubkeys });
    const cached = getCached<{ epoch: number; signals: Record<string, { inflationRewardSol: number | null; inflationPostBalanceSol: number | null }> }>(
      cacheKey
    );
    if (cached) {
      return NextResponse.json(cached, {
        status: 200,
        headers: { 'Cache-Control': 'no-store, max-age=0', 'X-Cache': 'HIT' }
      });
    }

    const epochInfoResponse = await fetch(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'getEpochInfo'
      }),
      cache: 'no-store'
    });

    const epochInfoPayload = await epochInfoResponse.json().catch(() => null);
    const currentEpoch = Number(epochInfoPayload?.result?.epoch || 0);
    const rewardEpoch = currentEpoch > 0 ? currentEpoch - 1 : 0;

    const inflationResponse = await fetch(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 2,
        method: 'getInflationReward',
        params: [votePubkeys, { epoch: rewardEpoch }]
      }),
      cache: 'no-store'
    });

    const inflationPayload = await inflationResponse.json().catch(() => null);
    const rewards = Array.isArray(inflationPayload?.result) ? (inflationPayload.result as InflationRewardEntry[]) : [];

    const signals = votePubkeys.reduce<Record<string, { inflationRewardSol: number | null; inflationPostBalanceSol: number | null }>>(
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

    const result = { epoch: rewardEpoch, signals };
    setCached(cacheKey, result, SIGNALS_TTL_MS);
    return NextResponse.json(result, {
      status: 200,
      headers: { 'Cache-Control': 'no-store, max-age=0', 'X-Cache': 'MISS' }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
