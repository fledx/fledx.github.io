import { useCallback, useEffect, useRef, useState } from 'react';
import { callFledxApi } from '../services/fledxClient.ts';
import {
  formatDubaiTimestamp,
  mergeAndDeduplicateOfflineQueue,
  sanitizeCoordinates,
  shouldMoveTriggerUpdate,
  type GeoPointInput,
  type GpsPermissionState,
  type RouteSummary,
} from '../utils/riderTracking.ts';

export type TrackingBatteryMode = 'BALANCED' | 'HIGH_ACCURACY';

export interface RiderGpsPointSnapshot {
  latitude: number;
  longitude: number;
  accuracyM: number | null;
  speedKmh: number;
  heading: number | null;
  timestamp: string;
}

export interface UseRiderGpsTrackerResult {
  dutyStatus: 'ON_DUTY' | 'OFF_DUTY';
  gpsPermission: GpsPermissionState;
  isOnline: boolean;
  isTrackingActive: boolean;
  trackingMode: TrackingBatteryMode;
  setTrackingMode: (mode: TrackingBatteryMode) => void;
  wakeLockActive: boolean;
  wakeLockSupported: boolean;
  pendingOfflineCount: number;
  lastPoint: RiderGpsPointSnapshot | null;
  lastHeartbeatAt: string;
  lastSyncMessage: string;
  errorMessage: string;
  loadingState: boolean;
  actionPending: boolean;
  todayRouteSummary: RouteSummary | null;
  startDuty: () => Promise<{ ok: boolean; message: string }>;
  endDuty: () => Promise<{ ok: boolean; message: string }>;
  flushOfflineQueue: () => Promise<number>;
  captureSingleFix: () => Promise<void>;
  refreshState: () => Promise<void>;
}

function getQueueStorageKey(riderId: string): string {
  return `fledx_gps_offline_queue_${String(riderId || 'RIDER').trim().toUpperCase()}`;
}

function readOfflineQueue(riderId: string): GeoPointInput[] {
  if (typeof localStorage === 'undefined' || !riderId) return [];
  try {
    const raw = localStorage.getItem(getQueueStorageKey(riderId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GeoPointInput[]) : [];
  } catch {
    return [];
  }
}

function writeOfflineQueue(riderId: string, queue: GeoPointInput[]): void {
  if (typeof localStorage === 'undefined' || !riderId) return;
  try {
    if (queue.length === 0) {
      localStorage.removeItem(getQueueStorageKey(riderId));
    } else {
      localStorage.setItem(getQueueStorageKey(riderId), JSON.stringify(queue));
    }
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function detectPlatformLabel(): string {
  if (typeof navigator === 'undefined') return 'WEB';
  const ua = navigator.userAgent || '';
  const isStandalone =
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(display-mode: standalone)')?.matches || (navigator as unknown as { standalone?: boolean }).standalone === true);
  const os = /iPhone|iPad|iPod/i.test(ua)
    ? 'iOS'
    : /Android/i.test(ua)
    ? 'Android'
    : 'Desktop';
  return `${os} ${isStandalone ? 'PWA' : 'Browser'}`;
}

export function useRiderGpsTracker(params: {
  enabled: boolean;
  riderId: string;
  bikeNumber: string;
}): UseRiderGpsTrackerResult {
  const { enabled, riderId, bikeNumber } = params;

  const [dutyStatus, setDutyStatus] = useState<'ON_DUTY' | 'OFF_DUTY'>('OFF_DUTY');
  const [gpsPermission, setGpsPermission] = useState<GpsPermissionState>(() =>
    typeof navigator !== 'undefined' && 'geolocation' in navigator ? 'PROMPT' : 'UNSUPPORTED'
  );
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [trackingMode, setTrackingMode] = useState<TrackingBatteryMode>('BALANCED');
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const wakeLockSupported =
    typeof navigator !== 'undefined' && 'wakeLock' in navigator;

  const [pendingOfflineCount, setPendingOfflineCount] = useState<number>(() =>
    readOfflineQueue(riderId).length
  );
  const [lastPoint, setLastPoint] = useState<RiderGpsPointSnapshot | null>(null);
  const [lastHeartbeatAt, setLastHeartbeatAt] = useState<string>('');
  const [lastSyncMessage, setLastSyncMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [loadingState, setLoadingState] = useState<boolean>(false);
  const [actionPending, setActionPending] = useState<boolean>(false);
  const [todayRouteSummary, setTodayRouteSummary] = useState<RouteSummary | null>(null);

  const watchIdRef = useRef<number | null>(null);
  const wakeLockSentinelRef = useRef<WakeLockSentinel | null>(null);
  const lastDispatchedRef = useRef<{ latitude: number; longitude: number; timestampMs: number } | null>(null);
  const dutyStatusRef = useRef<'ON_DUTY' | 'OFF_DUTY'>(dutyStatus);
  dutyStatusRef.current = dutyStatus;
  const gpsPermissionRef = useRef<GpsPermissionState>(gpsPermission);
  gpsPermissionRef.current = gpsPermission;
  const riderIdRef = useRef<string>(riderId);
  riderIdRef.current = riderId;

  const stopWatch = useCallback(() => {
    if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  const releaseWakeLock = useCallback(async () => {
    const sentinel = wakeLockSentinelRef.current;
    wakeLockSentinelRef.current = null;
    setWakeLockActive(false);
    if (sentinel) {
      try {
        await sentinel.release();
      } catch {
        // Ignore already-released sentinel
      }
    }
  }, []);

  const acquireWakeLock = useCallback(async () => {
    if (
      !wakeLockSupported ||
      typeof document === 'undefined' ||
      document.visibilityState !== 'visible' ||
      dutyStatusRef.current !== 'ON_DUTY'
    ) {
      return;
    }
    try {
      const navWithWakeLock = navigator as unknown as {
        wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinel> };
      };
      if (!navWithWakeLock.wakeLock) return;
      const sentinel = await navWithWakeLock.wakeLock.request('screen');
      wakeLockSentinelRef.current = sentinel;
      setWakeLockActive(true);
      sentinel.addEventListener('release', () => {
        setWakeLockActive(false);
      });
    } catch {
      setWakeLockActive(false);
    }
  }, [wakeLockSupported]);

  const enqueueOfflinePoint = useCallback((pt: GeoPointInput) => {
    const rid = riderIdRef.current;
    if (!rid) return;
    const current = readOfflineQueue(rid);
    const merged = mergeAndDeduplicateOfflineQueue(current, [pt]);
    writeOfflineQueue(rid, merged);
    setPendingOfflineCount(merged.length);
  }, []);

  const flushOfflineQueue = useCallback(async (): Promise<number> => {
    const rid = riderIdRef.current;
    if (!enabled || !rid || (typeof navigator !== 'undefined' && !navigator.onLine)) return 0;
    const queued = readOfflineQueue(rid);
    if (queued.length === 0) {
      setPendingOfflineCount(0);
      return 0;
    }
    try {
      const res = await callFledxApi<{ syncedCount?: number }>(
        'riderBatchSyncLocations',
        { points: queued },
        'rider'
      );
      if (res.success) {
        writeOfflineQueue(rid, []);
        setPendingOfflineCount(0);
        const synced = Number(res.data?.syncedCount ?? queued.length);
        setLastSyncMessage(`Synced ${synced} offline GPS point(s) at ${formatDubaiTimestamp()}`);
        return synced;
      }
    } catch {
      // Retain queue for next reconnect
    }
    return 0;
  }, [enabled]);

  const sendHeartbeat = useCallback(
    async (permOverride?: GpsPermissionState, errOverride?: string) => {
      if (!enabled || !riderIdRef.current || (typeof navigator !== 'undefined' && !navigator.onLine)) return;
      const perm = permOverride || gpsPermissionRef.current;
      const queueLen = readOfflineQueue(riderIdRef.current).length;
      try {
        const res = await callFledxApi(
          'riderSendHeartbeat',
          {
            gpsPermission: perm,
            platform: detectPlatformLabel(),
            wakeLockSupported,
            backgroundMode:
              dutyStatusRef.current === 'ON_DUTY'
                ? wakeLockSentinelRef.current
                  ? 'FOREGROUND_AND_WAKE_LOCK'
                  : 'FOREGROUND_WATCH'
                : 'INACTIVE',
            pendingOfflineCount: queueLen,
            errorMessage: errOverride || '',
          },
          'rider'
        );
        if (res.success) {
          setLastHeartbeatAt(formatDubaiTimestamp());
        }
      } catch {
        // Ignore transient network heartbeat errors
      }
    },
    [enabled, wakeLockSupported]
  );

  const handlePositionFix = useCallback(
    async (pos: GeolocationPosition, forceImmediate = false) => {
      setGpsPermission('GRANTED');
      setErrorMessage('');

      const clean = sanitizeCoordinates({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
        speed: pos.coords.speed,
        speedUnit: 'mps',
        heading: pos.coords.heading,
      });
      if (!clean.ok) return;

      const tsMs = Number.isFinite(pos.timestamp) && pos.timestamp > 0 ? pos.timestamp : Date.now();
      const tsStr = formatDubaiTimestamp(tsMs);

      const snapshot: RiderGpsPointSnapshot = {
        latitude: clean.latitude,
        longitude: clean.longitude,
        accuracyM: clean.accuracyM,
        speedKmh: clean.speedKmh,
        heading: clean.heading,
        timestamp: tsStr,
      };
      setLastPoint(snapshot);

      const minIntervalMs = trackingMode === 'HIGH_ACCURACY' ? 10_000 : 15_000;
      const minDistanceM = trackingMode === 'HIGH_ACCURACY' ? 12 : 20;
      if (
        !forceImmediate &&
        !shouldMoveTriggerUpdate(lastDispatchedRef.current, { latitude: clean.latitude, longitude: clean.longitude, timestampMs: tsMs }, minDistanceM, minIntervalMs)
      ) {
        return;
      }

      lastDispatchedRef.current = {
        latitude: clean.latitude,
        longitude: clean.longitude,
        timestampMs: tsMs,
      };

      const pointPayload: GeoPointInput = {
        latitude: clean.latitude,
        longitude: clean.longitude,
        accuracy: clean.accuracyM,
        speedKmh: clean.speedKmh,
        heading: clean.heading,
        timestamp: tsStr,
        pointType: 'TRACK',
      };

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        enqueueOfflinePoint({ ...pointPayload, pointType: 'OFFLINE_SYNC' });
        setLastSyncMessage(`Offline: queued GPS point (${readOfflineQueue(riderIdRef.current).length} pending)`);
        return;
      }

      try {
        const res = await callFledxApi(
          'riderUpdateLiveLocation',
          {
            latitude: clean.latitude,
            longitude: clean.longitude,
            accuracy: clean.accuracyM,
            speed: clean.speedKmh,
            speedUnit: 'kmh',
            heading: clean.heading,
            timestamp: tsStr,
            dutyStatus: dutyStatusRef.current,
            platform: detectPlatformLabel(),
            backgroundMode: wakeLockSentinelRef.current ? 'FOREGROUND_AND_WAKE_LOCK' : 'FOREGROUND_WATCH',
            pendingOfflineCount: readOfflineQueue(riderIdRef.current).length,
          },
          'rider'
        );
        if (res.success) {
          setLastSyncMessage(`Live synced at ${tsStr}`);
          setLastHeartbeatAt(formatDubaiTimestamp());
          if (readOfflineQueue(riderIdRef.current).length > 0) {
            void flushOfflineQueue();
          }
        } else {
          enqueueOfflinePoint({ ...pointPayload, pointType: 'OFFLINE_SYNC' });
        }
      } catch {
        enqueueOfflinePoint({ ...pointPayload, pointType: 'OFFLINE_SYNC' });
      }
    },
    [enqueueOfflinePoint, flushOfflineQueue, trackingMode]
  );

  const startWatch = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsPermission('UNSUPPORTED');
      setErrorMessage('GPS geolocation is not supported on this browser.');
      return;
    }
    stopWatch();
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        void handlePositionFix(pos, false);
      },
      (err) => {
        if (err.code === 1) {
          setGpsPermission('DENIED');
          setErrorMessage('Location permission denied. Enable Location access in browser/phone settings.');
          void sendHeartbeat('DENIED', 'Geolocation permission denied');
        } else if (err.code === 2) {
          setErrorMessage('GPS signal temporarily unavailable. Retrying automatically.');
        } else if (err.code === 3) {
          setErrorMessage('GPS fix timed out. Waiting for clearer satellite/network signal.');
        }
      },
      {
        enableHighAccuracy: trackingMode === 'HIGH_ACCURACY',
        maximumAge: trackingMode === 'HIGH_ACCURACY' ? 5000 : 15000,
        timeout: 15000,
      }
    );
  }, [handlePositionFix, sendHeartbeat, stopWatch, trackingMode]);

  const getQuickPosition = useCallback((): Promise<GeolocationPosition | null> => {
    return new Promise((resolve) => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        setGpsPermission('UNSUPPORTED');
        resolve(null);
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGpsPermission('GRANTED');
          resolve(pos);
        },
        (err) => {
          if (err.code === 1) setGpsPermission('DENIED');
          resolve(null);
        },
        {
          enableHighAccuracy: true,
          maximumAge: 10000,
          timeout: 6500,
        }
      );
    });
  }, []);

  const refreshState = useCallback(async () => {
    if (!enabled || !riderId) return;
    setLoadingState(true);
    try {
      const res = await callFledxApi<{
        dutyStatus?: 'ON_DUTY' | 'OFF_DUTY';
        liveLocation?: Record<string, any> | null;
        deviceStatus?: Record<string, any> | null;
        todayRouteSummary?: RouteSummary | null;
      }>('riderGetMyTrackingState', {}, 'rider');

      if (res.success && res.data) {
        const nextDuty = res.data.dutyStatus === 'ON_DUTY' ? 'ON_DUTY' : 'OFF_DUTY';
        setDutyStatus(nextDuty);
        if (res.data.todayRouteSummary) setTodayRouteSummary(res.data.todayRouteSummary);

        const ll = res.data.liveLocation;
        if (ll && ll.Latitude && ll.Longitude) {
          const lat = Number(ll.Latitude);
          const lng = Number(ll.Longitude);
          if (Number.isFinite(lat) && Number.isFinite(lng) && (Math.abs(lat) > 0 || Math.abs(lng) > 0)) {
            setLastPoint({
              latitude: lat,
              longitude: lng,
              accuracyM: ll.Accuracy_M !== '' && ll.Accuracy_M !== undefined ? Number(ll.Accuracy_M) : null,
              speedKmh: Number(ll.Speed || 0),
              heading: ll.Heading !== '' && ll.Heading !== undefined ? Number(ll.Heading) : null,
              timestamp: String(ll.Location_Timestamp || ll.Updated_At || ''),
            });
          }
        }
        const dev = res.data.deviceStatus;
        if (dev?.Last_Heartbeat) {
          setLastHeartbeatAt(String(dev.Last_Heartbeat));
        }
      }
    } catch {
      // Non-fatal startup fallback
    } finally {
      setLoadingState(false);
    }
  }, [enabled, riderId]);

  const startDuty = useCallback(async (): Promise<{ ok: boolean; message: string }> => {
    if (!enabled) return { ok: false, message: 'Sign in required.' };
    setActionPending(true);
    setErrorMessage('');
    try {
      const pos = await getQuickPosition();
      const coordPayload = pos
        ? sanitizeCoordinates({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
            speed: pos.coords.speed,
            speedUnit: 'mps',
            heading: pos.coords.heading,
          })
        : null;

      const effectivePerm: GpsPermissionState = pos ? 'GRANTED' : gpsPermissionRef.current;
      const nowStr = formatDubaiTimestamp();

      const res = await callFledxApi(
        'riderStartDuty',
        {
          ...(coordPayload?.ok
            ? {
                latitude: coordPayload.latitude,
                longitude: coordPayload.longitude,
                accuracy: coordPayload.accuracyM,
                speed: coordPayload.speedKmh,
                speedUnit: 'kmh',
                heading: coordPayload.heading,
                timestamp: nowStr,
              }
            : {}),
          gpsPermission: effectivePerm,
          platform: detectPlatformLabel(),
          trackingMode,
          wakeLockSupported,
          backgroundMode: wakeLockSupported ? 'FOREGROUND_AND_WAKE_LOCK' : 'FOREGROUND_WATCH',
        },
        'rider'
      );

      if (res.success) {
        setDutyStatus('ON_DUTY');
        dutyStatusRef.current = 'ON_DUTY';
        if (coordPayload?.ok) {
          setLastPoint({
            latitude: coordPayload.latitude,
            longitude: coordPayload.longitude,
            accuracyM: coordPayload.accuracyM,
            speedKmh: coordPayload.speedKmh,
            heading: coordPayload.heading,
            timestamp: nowStr,
          });
          lastDispatchedRef.current = {
            latitude: coordPayload.latitude,
            longitude: coordPayload.longitude,
            timestampMs: Date.now(),
          };
        }
        startWatch();
        void acquireWakeLock();
        setLastHeartbeatAt(nowStr);
        setLastSyncMessage(`Duty started on ${bikeNumber || 'assigned bike'} at ${nowStr}`);
        return { ok: true, message: res.message || 'Duty started and live tracking enabled.' };
      }

      setErrorMessage(res.message || 'Failed to start duty.');
      return { ok: false, message: res.message || 'Failed to start duty.' };
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Unable to start duty.';
      setErrorMessage(msg);
      return { ok: false, message: msg };
    } finally {
      setActionPending(false);
    }
  }, [acquireWakeLock, bikeNumber, enabled, getQuickPosition, startWatch, trackingMode, wakeLockSupported]);

  const endDuty = useCallback(async (): Promise<{ ok: boolean; message: string }> => {
    if (!enabled) return { ok: false, message: 'Sign in required.' };
    setActionPending(true);
    try {
      stopWatch();
      await releaseWakeLock();
      await flushOfflineQueue();

      const pos = await getQuickPosition();
      const coordPayload = pos
        ? sanitizeCoordinates({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
            speed: 0,
            speedUnit: 'kmh',
            heading: pos.coords.heading,
          })
        : null;

      const nowStr = formatDubaiTimestamp();
      const res = await callFledxApi(
        'riderEndDuty',
        {
          ...(coordPayload?.ok
            ? {
                latitude: coordPayload.latitude,
                longitude: coordPayload.longitude,
                accuracy: coordPayload.accuracyM,
                heading: coordPayload.heading,
                timestamp: nowStr,
              }
            : {}),
        },
        'rider'
      );

      if (res.success) {
        setDutyStatus('OFF_DUTY');
        dutyStatusRef.current = 'OFF_DUTY';
        setLastSyncMessage(`Duty ended at ${nowStr}; live GPS stopped.`);
        setErrorMessage('');
        return { ok: true, message: res.message || 'Duty ended and live tracking stopped.' };
      }
      return { ok: false, message: res.message || 'Failed to end duty.' };
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Unable to end duty.';
      return { ok: false, message: msg };
    } finally {
      setActionPending(false);
    }
  }, [enabled, flushOfflineQueue, getQuickPosition, releaseWakeLock, stopWatch]);

  const captureSingleFix = useCallback(async () => {
    const pos = await getQuickPosition();
    if (pos) {
      await handlePositionFix(pos, true);
    } else if (gpsPermissionRef.current === 'DENIED') {
      setErrorMessage('GPS permission is blocked. Enable Location in device/browser settings.');
    } else {
      setErrorMessage('Could not obtain a GPS fix right now.');
    }
  }, [getQuickPosition, handlePositionFix]);

  // Monitor browser Geolocation Permissions API
  useEffect(() => {
    if (!enabled || typeof navigator === 'undefined') return;
    setPendingOfflineCount(readOfflineQueue(riderId).length);

    let permStatus: PermissionStatus | null = null;
    let cancelled = false;
    if ('permissions' in navigator && typeof navigator.permissions.query === 'function') {
      navigator.permissions
        .query({ name: 'geolocation' as PermissionName })
        .then((status) => {
          if (cancelled) return;
          permStatus = status;
          const mapState = (s: PermissionState): GpsPermissionState =>
            s === 'granted' ? 'GRANTED' : s === 'denied' ? 'DENIED' : 'PROMPT';
          setGpsPermission(mapState(status.state));
          status.onchange = () => {
            const next = mapState(status.state);
            setGpsPermission(next);
            void sendHeartbeat(next, next === 'DENIED' ? 'Location permission denied' : '');
          };
        })
        .catch(() => {});
    }

    return () => {
      cancelled = true;
      if (permStatus) permStatus.onchange = null;
    };
  }, [enabled, riderId, sendHeartbeat]);

  // Hydrate initial duty/tracking state from backend on login
  useEffect(() => {
    if (!enabled || !riderId) {
      stopWatch();
      void releaseWakeLock();
      return;
    }
    void refreshState();
  }, [enabled, refreshState, releaseWakeLock, riderId, stopWatch]);

  // Manage active watchPosition + WakeLock whenever ON_DUTY
  useEffect(() => {
    if (!enabled || dutyStatus !== 'ON_DUTY') {
      stopWatch();
      void releaseWakeLock();
      return;
    }
    startWatch();
    void acquireWakeLock();
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible' && dutyStatusRef.current === 'ON_DUTY') {
        void acquireWakeLock();
        void sendHeartbeat();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      stopWatch();
      void releaseWakeLock();
    };
  }, [acquireWakeLock, dutyStatus, enabled, releaseWakeLock, sendHeartbeat, startWatch, stopWatch]);

  // Network online/offline listeners + automatic offline queue flush + 60s heartbeat
  useEffect(() => {
    if (!enabled || !riderId) return;

    const onOnline = () => {
      setIsOnline(true);
      void flushOfflineQueue().then(() => sendHeartbeat());
    };
    const onOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    const hbTimer = window.setInterval(() => {
      void sendHeartbeat();
    }, 60_000);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.clearInterval(hbTimer);
    };
  }, [enabled, flushOfflineQueue, riderId, sendHeartbeat]);

  return {
    dutyStatus,
    gpsPermission,
    isOnline,
    isTrackingActive: enabled && dutyStatus === 'ON_DUTY',
    trackingMode,
    setTrackingMode,
    wakeLockActive,
    wakeLockSupported,
    pendingOfflineCount,
    lastPoint,
    lastHeartbeatAt,
    lastSyncMessage,
    errorMessage,
    loadingState,
    actionPending,
    todayRouteSummary,
    startDuty,
    endDuty,
    flushOfflineQueue,
    captureSingleFix,
    refreshState,
  };
}
