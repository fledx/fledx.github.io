import { useCallback, useEffect, useRef, useState } from 'react';
import { isStaticOrExternalGasBackend, resolveDefaultApiEndpoint } from '../utils/appRouting.ts';
import { getTargetedInvalidationActions, invalidateFledxReadCache } from '../utils/gasCache.ts';
import { isSafeReadAction } from '../utils/startupResilience.ts';

export type RealtimeConnectionStatus = 'LIVE' | 'SYNCING' | 'RECONNECTING' | 'OFFLINE';

export interface RealtimeChangePayload {
  bootId?: string;
  version: number;
  updatedAt: string;
  module: string;
  action: string;
  recordId?: string;
  actor?: string;
  sourceApp?: string;
  source?: 'local-client' | 'server';
}

const BROADCAST_CHANNEL_NAME = 'fledx_realtime_sync_v1';
const LOCAL_STORAGE_PING_KEY = 'fledx_sync_ping_v1';
const GAS_VERSION_POLL_MS = 12000;
const EXPRESS_VERSION_POLL_MS = 3000;
const LONG_REF_CLEAR_ACTIONS = new Set(['manageDropdowns', 'updateSettings', 'adminSavePart', 'FULL_RESYNC']);

function getStoredGasEndpointSafe(): string {
  if (typeof window === 'undefined') return '';
  let stored = '';
  try {
    stored = localStorage.getItem('fledx_api_endpoint') || '';
  } catch {
    stored = '';
  }
  return resolveDefaultApiEndpoint(window.location.hostname, stored);
}

export function parseSyncVersionResponse(text: string): {
  supported: boolean;
  payload?: RealtimeChangePayload;
} {
  try {
    const json = JSON.parse(text) as {
      success?: boolean;
      message?: string;
      data?: Partial<RealtimeChangePayload>;
    };
    if (!json || typeof json !== 'object') {
      return { supported: true };
    }
    const msg = String(json.message || '');
    if (!json.success && /unknown api action/i.test(msg)) {
      return { supported: false };
    }
    if (json.success && json.data && typeof json.data === 'object') {
      return {
        supported: true,
        payload: {
          bootId: String(json.data.bootId || ''),
          version: Number(json.data.version || 0),
          updatedAt: String(json.data.updatedAt || new Date().toISOString()),
          module: String(json.data.module || 'general'),
          action: String(json.data.action || 'SYNC'),
          recordId: json.data.recordId ? String(json.data.recordId) : undefined,
          actor: json.data.actor ? String(json.data.actor) : undefined,
          sourceApp: json.data.sourceApp ? String(json.data.sourceApp) : undefined,
          source: 'server',
        },
      };
    }
    return { supported: true };
  } catch {
    return { supported: true };
  }
}

export function shouldApplyRealtimeServerEvent(
  event: { bootId?: string; version?: number; source?: string },
  state: { bootId: string; version: number }
): { apply: boolean; nextBootId: string; nextVersion: number } {
  // Local same-browser mutation broadcasts must ALWAYS trigger a refresh
  // and must NEVER overwrite the server version cursor.
  if (event.source === 'local-client') {
    return { apply: true, nextBootId: state.bootId, nextVersion: state.version };
  }
  const evtBoot = String(event.bootId || '');
  const evtVersion = Number(event.version || 0);
  if (evtBoot && state.bootId && evtBoot !== state.bootId) {
    return { apply: true, nextBootId: evtBoot, nextVersion: evtVersion };
  }
  const nextBootId = evtBoot || state.bootId;
  if (evtVersion > 0 && evtVersion <= state.version) {
    return { apply: false, nextBootId, nextVersion: state.version };
  }
  return {
    apply: true,
    nextBootId,
    nextVersion: evtVersion > state.version ? evtVersion : state.version,
  };
}

export function broadcastLocalSyncEvent(event: Partial<RealtimeChangePayload>): void {
  const payload: RealtimeChangePayload = {
    version: 0,
    updatedAt: event.updatedAt || new Date().toISOString(),
    module: event.module || 'general',
    action: event.action || 'CLIENT_MUTATION',
    recordId: event.recordId || '',
    actor: event.actor || '',
    sourceApp: event.sourceApp || 'pwa',
    source: 'local-client',
  };
  if (typeof BroadcastChannel !== 'undefined') {
    try {
      const ch = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      ch.postMessage(payload);
      ch.close();
    } catch {
      // BroadcastChannel unavailable or blocked in restricted browser contexts
    }
  }
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(
        LOCAL_STORAGE_PING_KEY,
        JSON.stringify({ ...payload, _nonce: Math.random().toString(36).slice(2) })
      );
    } catch {
      // Ignore restricted or full localStorage
    }
  }
}

export interface UseRealtimeSyncResult {
  status: RealtimeConnectionStatus;
  version: number;
  lastSyncAt: string | null;
  lastEvent: RealtimeChangePayload | null;
  notifySyncNow: () => void;
}

export function useRealtimeSync(
  onDataChanged: (event?: RealtimeChangePayload) => Promise<unknown> | void,
  enabled = true
): UseRealtimeSyncResult {
  const [status, setStatus] = useState<RealtimeConnectionStatus>(() => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) return 'OFFLINE';
    if (typeof window !== 'undefined' && isStaticOrExternalGasBackend(window.location.hostname)) return 'LIVE';
    return 'RECONNECTING';
  });
  const [version, setVersion] = useState<number>(0);
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(null);
  const [lastEvent, setLastEvent] = useState<RealtimeChangePayload | null>(null);

  const callbackRef = useRef(onDataChanged);
  callbackRef.current = onDataChanged;
  const bootIdRef = useRef<string>('');
  const latestVersionRef = useRef<number>(0);
  const inFlightRef = useRef<boolean>(false);
  const pendingRef = useRef<RealtimeChangePayload | null>(null);
  const debounceTimerRef = useRef<number | null>(null);

  const triggerCallback = useCallback((evt?: RealtimeChangePayload) => {
    if (!enabled) return;
    if (inFlightRef.current) {
      pendingRef.current = evt || {
        version: 0,
        updatedAt: new Date().toISOString(),
        module: 'general',
        action: 'REFRESH',
        source: 'local-client',
      };
      return;
    }
    inFlightRef.current = true;
    setStatus('SYNCING');
    const evtAction = String(evt?.action || '');
    const clearsLongRef = Boolean(evtAction && LONG_REF_CLEAR_ACTIONS.has(evtAction));
    const targetedActions = getTargetedInvalidationActions(evtAction, evt?.module);
    invalidateFledxReadCache(clearsLongRef, targetedActions, !clearsLongRef && !targetedActions);
    Promise.resolve(callbackRef.current(evt))
      .catch(() => {})
      .finally(() => {
        inFlightRef.current = false;
        setLastSyncAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
        setStatus(typeof navigator !== 'undefined' && navigator.onLine ? 'LIVE' : 'OFFLINE');
        if (pendingRef.current) {
          const next = pendingRef.current;
          pendingRef.current = null;
          window.setTimeout(() => triggerCallback(next), 120);
        }
      });
  }, [enabled]);

  const scheduleChange = useCallback((evt: RealtimeChangePayload) => {
    const decision = shouldApplyRealtimeServerEvent(evt, {
      bootId: bootIdRef.current,
      version: latestVersionRef.current,
    });
    if (!decision.apply) return;
    bootIdRef.current = decision.nextBootId;
    if (decision.nextVersion !== latestVersionRef.current) {
      latestVersionRef.current = decision.nextVersion;
      setVersion(decision.nextVersion);
    }
    setLastEvent(evt);
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = window.setTimeout(() => {
      debounceTimerRef.current = null;
      triggerCallback(evt);
    }, 80);
  }, [triggerCallback]);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const endpoint = getStoredGasEndpointSafe();
    const isGasMode =
      isStaticOrExternalGasBackend(window.location.hostname) ||
      /^https:\/\/script\.google\.com\//i.test(endpoint);

    let es: EventSource | null = null;
    let bc: BroadcastChannel | null = null;
    let versionTimer: number | null = null;
    let bootSeedTimer: number | null = null;
    let cancelled = false;
    let sseConnected = false;
    let gasVersionUnsupported = false;
    let versionCheckInFlight = false;
    let lastVersionCheckAt = 0;

    if (isGasMode) {
      setStatus(navigator.onLine ? 'LIVE' : 'OFFLINE');
    }

    const applyServerPayload = (remote: RealtimeChangePayload) => {
      // Seed initial server cursor silently without forcing an immediate redundant boot reload
      if (latestVersionRef.current === 0 && !bootIdRef.current) {
        bootIdRef.current = String(remote.bootId || '');
        latestVersionRef.current = Number(remote.version || 0);
        setVersion(latestVersionRef.current);
        return;
      }
      scheduleChange({ ...remote, source: 'server' });
    };

    const connectSse = () => {
      if (isGasMode || cancelled || typeof EventSource === 'undefined') return;
      try {
        es = new EventSource('/api/events/stream');
        es.onopen = () => {
          sseConnected = true;
          if (!cancelled) setStatus('LIVE');
        };
        es.addEventListener('fledx-init', (e: MessageEvent) => {
          if (cancelled) return;
          sseConnected = true;
          try {
            const data = JSON.parse(e.data) as RealtimeChangePayload;
            applyServerPayload(data);
            setStatus('LIVE');
          } catch {
            // ignore parse failure
          }
        });
        es.addEventListener('fledx-change', (e: MessageEvent) => {
          if (cancelled) return;
          sseConnected = true;
          try {
            const data = JSON.parse(e.data) as RealtimeChangePayload;
            scheduleChange({ ...data, source: 'server' });
          } catch {
            // ignore parse failure
          }
        });
        es.onerror = () => {
          sseConnected = false;
          if (!cancelled) {
            setStatus(navigator.onLine ? 'RECONNECTING' : 'OFFLINE');
          }
        };
      } catch {
        sseConnected = false;
        setStatus('RECONNECTING');
      }
    };

    connectSse();

    // Instant same-browser cross-tab / cross-PWA updates (Form App <-> Admin Panel <-> Rider App <-> Mechanic)
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
        bc.onmessage = (e: MessageEvent) => {
          if (cancelled || !e.data) return;
          const incoming = e.data as RealtimeChangePayload;
          if (incoming.action && isSafeReadAction(incoming.action)) return;
          scheduleChange({ ...incoming, source: 'local-client' });
        };
      } catch {
        bc = null;
      }
    }

    const onStoragePing = (e: StorageEvent) => {
      if (cancelled || e.key !== LOCAL_STORAGE_PING_KEY || !e.newValue) return;
      try {
        const incoming = JSON.parse(e.newValue) as RealtimeChangePayload;
        if (incoming.action && isSafeReadAction(incoming.action)) return;
        scheduleChange({ ...incoming, source: 'local-client' });
      } catch {
        // Ignore malformed local sync ping
      }
    };
    window.addEventListener('storage', onStoragePing);

    // Lightweight version-check across devices:
    // - Local/Cloud Run backend: /api/sync/version every 3s
    // - Google Apps Script / GitHub Pages: POST { action: 'getSyncVersion' } every 6s (bypasses heavy sheet reads via CacheService)
    const checkVersion = async (force = false) => {
      if (cancelled || document.hidden || !navigator.onLine) return;
      if (isGasMode && gasVersionUnsupported) return;
      if (versionCheckInFlight) return;
      const now = Date.now();
      const minGapMs = isGasMode ? 4000 : 1800;
      if (!force && now - lastVersionCheckAt < minGapMs) return;

      versionCheckInFlight = true;
      lastVersionCheckAt = now;
      const controller = new AbortController();
      const abortTimer = window.setTimeout(() => controller.abort(), 6500);
      try {
        if (isGasMode) {
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ action: 'getSyncVersion' }),
            signal: controller.signal,
          });
          if (!res.ok) return;
          const text = await res.text();
          const parsed = parseSyncVersionResponse(text);
          if (!parsed.supported) {
            gasVersionUnsupported = true;
            return;
          }
          if (parsed.payload) {
            applyServerPayload(parsed.payload);
          }
        } else {
          const res = await fetch('/api/sync/version', { cache: 'no-store', signal: controller.signal });
          if (!res.ok) return;
          const ct = String(res.headers.get('content-type') || '').toLowerCase();
          if (!ct.includes('json')) return;
          const json = (await res.json()) as { success?: boolean; data?: RealtimeChangePayload };
          if (json?.data) {
            applyServerPayload(json.data);
          }
        }
      } catch {
        // transient network error handled gracefully
      } finally {
        window.clearTimeout(abortTimer);
        versionCheckInFlight = false;
      }
    };

    if (isGasMode) {
      bootSeedTimer = window.setTimeout(() => {
        if (!cancelled) void checkVersion(true);
      }, 1500);
    }

    versionTimer = window.setInterval(() => {
      // Skip HTTP version poll when Express SSE stream is actively open and connected
      if (!isGasMode && sseConnected && es && es.readyState === EventSource.OPEN) {
        return;
      }
      void checkVersion(false);
    }, isGasMode ? GAS_VERSION_POLL_MS : EXPRESS_VERSION_POLL_MS);

    const onOnline = () => {
      setStatus(isGasMode ? 'LIVE' : 'RECONNECTING');
      void checkVersion(true);
    };
    const onOffline = () => setStatus('OFFLINE');
    const onVisible = () => {
      if (!document.hidden) void checkVersion(false);
    };
    const onFocus = () => {
      if (!document.hidden) void checkVersion(false);
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onFocus);

    return () => {
      cancelled = true;
      if (debounceTimerRef.current !== null) window.clearTimeout(debounceTimerRef.current);
      if (bootSeedTimer !== null) window.clearTimeout(bootSeedTimer);
      if (versionTimer !== null) window.clearInterval(versionTimer);
      if (es) es.close();
      if (bc) bc.close();
      window.removeEventListener('storage', onStoragePing);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onFocus);
    };
  }, [enabled, scheduleChange]);

  return {
    status,
    version,
    lastSyncAt,
    lastEvent,
    notifySyncNow: () => triggerCallback(),
  };
}
