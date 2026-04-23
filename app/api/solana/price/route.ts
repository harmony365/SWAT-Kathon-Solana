// Descripcion: app/api/solana/price/route.ts - codigo del sistema SWAT Protocol Web3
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

const PRICE_TTL_MS = 60_000;

export async function GET() {
  const cacheKey = 'price:sol-usd';
  const cached = getCached<{ solUsd: number }>(cacheKey);
  if (cached) {
    return NextResponse.json(cached, {
      status: 200,
      headers: { 'Cache-Control': 'no-store, max-age=0', 'X-Cache': 'HIT' }
    });
  }

  try {
    const response = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd',
      { method: 'GET', cache: 'no-store' }
    );

    const payload = await response.json().catch(() => null);
    const solUsd = payload?.solana?.usd;

    if (!response.ok || typeof solUsd !== 'number') {
      return NextResponse.json({ error: 'Unable to fetch SOL price' }, { status: 502 });
    }

    const result = { solUsd };
    setCached(cacheKey, result, PRICE_TTL_MS);
    return NextResponse.json(result, {
      status: 200,
      headers: { 'Cache-Control': 'no-store, max-age=0', 'X-Cache': 'MISS' }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
