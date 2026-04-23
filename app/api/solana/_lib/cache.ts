// Descripcion: app/api/solana/_lib/cache.ts - codigo del sistema SWAT Protocol Web3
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
type CacheEntry<T> = {
  value: T;
  expiresAt: number;
};

type GlobalCacheStore = Map<string, CacheEntry<unknown>>;

function getStore(): GlobalCacheStore {
  const globalAny = globalThis as typeof globalThis & {
    __solanaApiCacheStore__?: GlobalCacheStore;
  };

  if (!globalAny.__solanaApiCacheStore__) {
    globalAny.__solanaApiCacheStore__ = new Map<string, CacheEntry<unknown>>();
  }

  return globalAny.__solanaApiCacheStore__;
}

export function getCached<T>(key: string): T | null {
  const store = getStore();
  const entry = store.get(key);
  if (!entry) return null;

  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }

  return entry.value as T;
}

export function setCached<T>(key: string, value: T, ttlMs: number): void {
  const store = getStore();
  store.set(key, {
    value,
    expiresAt: Date.now() + Math.max(1, ttlMs)
  });
}

export function stableJsonKey(prefix: string, value: unknown): string {
  return `${prefix}:${JSON.stringify(value)}`;
}
