export const LONG_LIVED_READ_ACTIONS = new Set([
  'getDropdownData',
  'getPublicConfig',
  'getSettings',
  'getPartsCatalogue',
  'getChatCounterparty',
]);

export const LONG_LIVED_TTL_MS = 10 * 60 * 1000; // 10 minutes
export const SHORT_GAS_READ_TTL_MS = 15 * 1000; // 15 seconds on Apps Script mode

const DROPDOWN_SESSION_PREFIX = 'fledx_ref_cache_v1:';
const inMemoryReadCache = new Map<string, { value: unknown; expiresAt: number }>();

export function getInMemoryReadCache<T = unknown>(key: string, now = Date.now()): T | null {
  const hit = inMemoryReadCache.get(key);
  if (!hit) return null;
  if (hit.expiresAt <= now) {
    inMemoryReadCache.delete(key);
    return null;
  }
  return hit.value as T;
}

export function setInMemoryReadCache<T = unknown>(
  key: string,
  value: T,
  ttlMs: number,
  now = Date.now()
): void {
  if (!key || ttlMs <= 0) return;
  inMemoryReadCache.set(key, { value, expiresAt: now + ttlMs });
}

export function invalidateFledxReadCache(
  clearSessionRef = false,
  onlyActions?: string[],
  preserveLongLived = false
): void {
  if (Array.isArray(onlyActions) && onlyActions.length > 0) {
    const targets = onlyActions.map((a) => `::${a}::`);
    for (const key of inMemoryReadCache.keys()) {
      if (targets.some((t) => key.includes(t))) {
        inMemoryReadCache.delete(key);
      }
    }
    if (clearSessionRef) {
      clearSessionRefCache();
    }
    return;
  }
  if (preserveLongLived) {
    const longLivedMarkers = Array.from(LONG_LIVED_READ_ACTIONS).map((a) => `::${a}::`);
    for (const key of inMemoryReadCache.keys()) {
      if (!longLivedMarkers.some((m) => key.includes(m))) {
        inMemoryReadCache.delete(key);
      }
    }
    return;
  }
  inMemoryReadCache.clear();
  if (clearSessionRef) {
    clearSessionRefCache();
  }
}

export interface CachedReadEntry<T = unknown> {
  value: T;
  expiresAt: number;
}

export function getReadCacheTtlMs(action: string, isExternalGas: boolean): number {
  if (LONG_LIVED_READ_ACTIONS.has(action)) {
    return LONG_LIVED_TTL_MS;
  }
  return isExternalGas ? SHORT_GAS_READ_TTL_MS : 0;
}

export function buildReadCacheKey(
  endpoint: string,
  action: string,
  authScope: string,
  payload: Record<string, unknown>
): string {
  const sortedKeys = Object.keys(payload || {}).sort();
  const normalizedPayload: Record<string, unknown> = {};
  for (const k of sortedKeys) {
    if (k === 'token') continue;
    normalizedPayload[k] = payload[k];
  }
  return `${endpoint}::${authScope}::${action}::${JSON.stringify(normalizedPayload)}`;
}

export function readSessionRefCache<T = unknown>(key: string, now = Date.now()): T | null {
  if (typeof sessionStorage === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(DROPDOWN_SESSION_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedReadEntry<T>;
    if (!parsed || typeof parsed.expiresAt !== 'number' || parsed.expiresAt <= now) {
      sessionStorage.removeItem(DROPDOWN_SESSION_PREFIX + key);
      return null;
    }
    return parsed.value;
  } catch {
    return null;
  }
}

export function writeSessionRefCache<T = unknown>(
  key: string,
  value: T,
  ttlMs: number,
  now = Date.now()
): void {
  if (typeof sessionStorage === 'undefined' || ttlMs <= 0) return;
  try {
    const entry: CachedReadEntry<T> = { value, expiresAt: now + ttlMs };
    sessionStorage.setItem(DROPDOWN_SESSION_PREFIX + key, JSON.stringify(entry));
  } catch {
    // Ignore quota or restricted sessionStorage access
  }
}

export function clearSessionRefCache(): void {
  if (typeof sessionStorage === 'undefined') return;
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i);
      if (k && k.startsWith(DROPDOWN_SESSION_PREFIX)) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      sessionStorage.removeItem(k);
    }
  } catch {
    // Ignore restricted sessionStorage access
  }
}
