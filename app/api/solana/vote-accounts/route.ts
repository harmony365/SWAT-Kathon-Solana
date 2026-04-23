// Descripcion: app/api/solana/vote-accounts/route.ts - codigo del sistema SWAT Protocol Web3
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
import { getCached, setCached } from '../_lib/cache';

const DEFAULT_SOLANA_RPC = 'https://api.mainnet-beta.solana.com';
const VOTE_ACCOUNTS_TTL_MS = 20_000;

export async function GET() {
  const rpcUrl = process.env.SOLANA_RPC_URL || DEFAULT_SOLANA_RPC;
  const cacheKey = `vote-accounts:${rpcUrl}`;
  const cached = getCached<{ current: unknown[]; delinquent: unknown[] }>(cacheKey);
  if (cached) {
    return NextResponse.json(cached, {
      status: 200,
      headers: { 'Cache-Control': 'no-store, max-age=0', 'X-Cache': 'HIT' }
    });
  }

  try {
    const rpcResponse = await fetch(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'getVoteAccounts'
      }),
      cache: 'no-store'
    });

    const rpcJson = await rpcResponse.json().catch(() => null);

    if (!rpcResponse.ok) {
      return NextResponse.json(
        {
          error: rpcJson?.error?.message || `RPC error ${rpcResponse.status}`,
          status: rpcResponse.status
        },
        { status: 502 }
      );
    }

    if (!rpcJson?.result) {
      return NextResponse.json({ error: 'Invalid RPC payload' }, { status: 502 });
    }

    const result = {
      current: rpcJson.result.current || [],
      delinquent: rpcJson.result.delinquent || []
    };
    setCached(cacheKey, result, VOTE_ACCOUNTS_TTL_MS);

    return NextResponse.json(result, {
      status: 200,
      headers: {
        'Cache-Control': 'no-store, max-age=0',
        'X-Cache': 'MISS'
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
