import { useCallback, useEffect, useRef, useState } from 'react';
import { callFledxApi } from '../services/fledxClient.ts';
import {
  DEFAULT_TRACKING_THRESHOLDS,
  formatDubaiTimestamp,
  mergeAndDeduplicateOfflineQueue,
  resolveAdaptiveIntervalSeconds,
  sanitizeCoordinates,
  shouldMoveTriggerUpdate,
  type DetailedTrackingStatus,
  type GeoPointInput,
  type GpsPermissionState,
  type RouteSummary,
  type TrackingThresholds,
} from '../utils/riderTracking.ts';
import { requestResilientPosition, type GpsFixSource } from '../utils/location.ts';

export type TrackingBatteryMode = 'BALANCED' | 'HIGH_ACCURACY';

export interface RiderGpsPointSnapshot {
  latitude: number;
  longitude: number;
  accuracyM: number | null;
  speedKmh: number;
  heading: number | null;
  timestamp: string;
  source?: GpsFixSource;
}

export interface UseRiderGpsTrackerResult {
  dutyStatus: 'ON_DUTY' | 'OFF_DUTY';
  gpsPermission: GpsPermissionState;
  gpsDisabled: boolean;
  detailedStatus: DetailedTrackingStatus;
  trackingStatusLabel: string;
  trackingSetupCompleted: boolean;
  adaptiveState: 'MOVING' | 'STATIONARY';
  activeIntervalSeconds: number;
  thresholds: Required<TrackingThresholds>;
  locationSharingEnabled: boolean;
  setLocationSharingEnabled: (enabled: boolean) => void;
  requestLocationPermission: () => Promise<GpsPermissionState>;
  completeOneTimeSetup: () => Promise<{ ok: boolean; permission: GpsPermissionState; message: string }>;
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

function getSharingPrefStorageKey(riderId: string): string {
  return `fledx_gps_sharing_pref_${String(riderId || 'RIDER').trim().toUpperCase()}`;
}

function getSetupDoneStorageKey(riderId: string): string {
  return `fledx_gps_setup_done_${String(riderId || 'RIDER').trim().toUpperCase()}`;
}

function readSharingPref(riderId: string): boolean {
  if (typeof localStorage === 'undefined' || !riderId) return true;
  try {
    const raw = localStorage.getItem(getSharingPrefStorageKey(riderId));
    return raw === null ? true : raw !== 'false';
  } catch {
    return true;
  }
}

function writeSharingPref(riderId: string, val: boolean): void {
  if (typeof localStorage === 'undefined' || !riderId) return;
  try {
    localStorage.setItem(getSharingPrefStorageKey(riderId), val ? 'true' : 'false');
  } catch {
    // Ignore storage errors
  }
}

function readSetupDone(riderId: string): boolean {
  if (typeof localStorage === 'undefined' || !riderId) return false;
  try {
    return localStorage.getItem(getSetupDoneStorageKey(riderId)) === 'true';
  } catch {
    return false;
  }
}

function writeSetupDone(riderId: string, val: boolean): void {
  if (typeof localStorage === 'undefined' || !riderId) return;
  try {
    localStorage.setItem(getSetupDoneStorageKey(riderId), val ? 'true' : 'false');
  } catch {
    // Ignore storage errors
  }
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
    (window.matchMedia?.('(display-mode: standalone)')?.matches ||
      (navigator as unknown as { standalone?: boolean }).standalone === true);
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
  const [gpsDisabled, setGpsDisabled] = useState(false);
  const [trackingSetupCompleted, setTrackingSetupCompleted] = useState<boolean>(() =>
    readSetupDone(riderId)
  );
  const [thresholds, setThresholds] = useState<Required<TrackingThresholds>>({
    ...DEFAULT_TRACKING_THRESHOLDS,
  });
  const [adaptiveState, setAdaptiveState] = useState<'MOVING' | 'STATIONARY'>('STATIONARY');
  const [activeIntervalSeconds, setActiveIntervalSeconds] = useState<number>(
    DEFAULT_TRACKING_THRESHOLDS.stationaryIntervalSeconds
  );
  const [locationSharingEnabled, setLocationSharingEnabledState] = useState<boolean>(() =>
    readSharingPref(riderId)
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
  const watchAccuracyRef = useRef<'HIGH' | 'NETWORK'>('HIGH');
  const fallbackAttemptInFlightRef = useRef<boolean>(false);
  const lastTimeoutHeartbeatMsRef = useRef<number>(0);
  const wakeLockSentinelRef = useRef<WakeLockSentinel | null>(null);
  const lastDispatchedRef = useRef<{ latitude: number; longitude: number; timestampMs: number } | null>(null);
  const dutyStatusRef = useRef<'ON_DUTY' | 'OFF_DUTY'>(dutyStatus);
  dutyStatusRef.current = dutyStatus;
  const gpsPermissionRef = useRef<GpsPermissionState>(gpsPermission);
  gpsPermissionRef.current = gpsPermission;
  const gpsDisabledRef = useRef<boolean>(gpsDisabled);
  gpsDisabledRef.current = gpsDisabled;
  const thresholdsRef = useRef<Required<TrackingThresholds>>(thresholds);
  thresholdsRef.current = thresholds;
  const locationSharingEnabledRef = useRef<boolean>(locationSharingEnabled);
  locationSharingEnabledRef.current = locationSharingEnabled;
  const riderIdRef = useRef<string>(riderId);
  riderIdRef.current = riderId;
  const setupReportedRef = useRef<boolean>(false);
  const lastErrorCodeRef = useRef<number | null>(null);

  const mergeThresholds = useCallback((incoming?: Partial<TrackingThresholds> | null) => {
    if (!incoming) return;
    setThresholds((prev) => {
      const next: Required<TrackingThresholds> = {
        delayedGpsSeconds: Number(incoming.delayedGpsSeconds) || prev.delayedGpsSeconds,
        offlineHeartbeatSeconds: Number(incoming.offlineHeartbeatSeconds) || prev.offlineHeartbeatSeconds,
        retentionDays: Number(incoming.retentionDays) || prev.retentionDays,
        movingIntervalSeconds: Number(incoming.movingIntervalSeconds) || prev.movingIntervalSeconds,
        stationaryIntervalSeconds: Number(incoming.stationaryIntervalSeconds) || prev.stationaryIntervalSeconds,
        stopRadiusMeters: Number(incoming.stopRadiusMeters) || prev.stopRadiusMeters,
        minStopMinutes: Number(incoming.minStopMinutes) || prev.minStopMinutes,
        maxAccuracyMeters: Number(incoming.maxAccuracyMeters) || prev.maxAccuracyMeters,
      };
      thresholdsRef.current = next;
      return next;
    });
  }, []);

  const resolveBackgroundMode = useCallback(
    (permOverride?: GpsPermissionState): string => {
      const perm = permOverride || gpsPermissionRef.current;
      if (perm === 'DENIED') return 'PERMISSION_REVOKED';
      if (perm === 'UNSUPPORTED') return 'UNSUPPORTED';
      if (typeof navigator !== 'undefined' && !navigator.onLine) return 'NETWORK_UNAVAILABLE';
      if (gpsDisabledRef.current) return 'GPS_OFF';
      if (!locationSharingEnabledRef.current) return 'PAUSED_BY_RIDER';
      if (perm === 'GRANTED') {
        return wakeLockSentinelRef.current ? 'AUTO_TRACKING_WAKE_LOCK' : 'AUTO_BACKGROUND_WATCH';
      }
      return 'PERMISSION_PENDING';
    },
    []
  );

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
      gpsPermissionRef.current !== 'GRANTED' ||
      !locationSharingEnabledRef.current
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
    async (permOverride?: GpsPermissionState, errOverride?: string, modeOverride?: string) => {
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
            backgroundMode: modeOverride || resolveBackgroundMode(perm),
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
    [enabled, resolveBackgroundMode, wakeLockSupported]
  );

  const setLocationSharingEnabled = useCallback(
    (next: boolean) => {
      setLocationSharingEnabledState(next);
      locationSharingEnabledRef.current = next;
      writeSharingPref(riderIdRef.current, next);
      if (!next) {
        stopWatch();
        setLastSyncMessage('Location sharing paused by rider.');
        void sendHeartbeat(gpsPermissionRef.current, 'Location sharing paused by rider', 'PAUSED_BY_RIDER');
      } else {
        setErrorMessage('');
        void sendHeartbeat(gpsPermissionRef.current, '');
      }
    },
    [sendHeartbeat, stopWatch]
  );

  const handlePositionFix = useCallback(
    async (pos: GeolocationPosition, forceImmediate = false, source?: GpsFixSource) => {
      setGpsPermission('GRANTED');
      gpsPermissionRef.current = 'GRANTED';
      setGpsDisabled(false);
      gpsDisabledRef.current = false;
      lastErrorCodeRef.current = null;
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
        source,
      };
      setLastPoint(snapshot);

      const adaptive = resolveAdaptiveIntervalSeconds(clean.speedKmh, thresholdsRef.current);
      const adaptiveIntervalSec = adaptive.intervalSeconds;
      const isMoving = adaptive.state === 'MOVING';
      setAdaptiveState(adaptive.state);
      const effectiveSec =
        trackingMode === 'HIGH_ACCURACY' ? Math.max(10, Math.round(adaptiveIntervalSec * 0.6)) : adaptiveIntervalSec;
      setActiveIntervalSeconds(effectiveSec);

      const minIntervalMs = effectiveSec * 1000;
      const minDistanceM = isMoving ? (trackingMode === 'HIGH_ACCURACY' ? 12 : 20) : 35;

      // Always send the very first fix immediately so Admin Panel updates without waiting
      const isFirstFix = !lastDispatchedRef.current;
      if (
        !forceImmediate &&
        !isFirstFix &&
        !shouldMoveTriggerUpdate(
          lastDispatchedRef.current,
          { latitude: clean.latitude, longitude: clean.longitude, timestampMs: tsMs },
          minDistanceM,
          minIntervalMs
        )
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
        pointType: isMoving ? 'TRACK' : 'BACKGROUND_TRACK',
      };

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        enqueueOfflinePoint({ ...pointPayload, pointType: 'OFFLINE_SYNC' });
        setLastSyncMessage(`Offline: queued GPS point (${readOfflineQueue(riderIdRef.current).length} pending)`);
        return;
      }

      try {
        const res = await callFledxApi<{ thresholds?: Partial<TrackingThresholds> }>(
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
            pointType: pointPayload.pointType,
            platform: detectPlatformLabel(),
            backgroundMode: resolveBackgroundMode('GRANTED'),
            pendingOfflineCount: readOfflineQueue(riderIdRef.current).length,
          },
          'rider'
        );
        if (res.success) {
          if (res.data?.thresholds) mergeThresholds(res.data.thresholds);
          const sourceLabel = source === 'NETWORK' ? 'Network' : source === 'CACHED' ? 'Recent' : 'GPS';
          setLastSyncMessage(
            `Automatic ${sourceLabel} synced (${isMoving ? 'Moving' : 'Stationary'} · ~${adaptiveIntervalSec}s) at ${tsStr}`
          );
          setLastHeartbeatAt(formatDubaiTimestamp());
          if (readOfflineQueue(riderIdRef.current).length > 0) {
            void flushOfflineQueue();
          }
        } else {
          const msg = String(res.message || 'Location sync rejected by server.');
          const isAuthIssue = /unauthorized|invalid.*session|expired.*session|login/i.test(msg);
          if (isAuthIssue) {
            setErrorMessage('Session expired. Please sign in again to resume location sharing.');
            // Reset dispatched ref so the fix resends cleanly after re-auth
            lastDispatchedRef.current = null;
          } else {
            enqueueOfflinePoint({ ...pointPayload, pointType: 'OFFLINE_SYNC' });
            setErrorMessage(`Location upload delayed: ${msg}`);
          }
        }
      } catch (err) {
        enqueueOfflinePoint({ ...pointPayload, pointType: 'OFFLINE_SYNC' });
        const msg = err instanceof Error ? err.message : 'Network error';
        setLastSyncMessage(`Queued offline (${msg}) — will auto-sync on reconnect.`);
      }
    },
    [enqueueOfflinePoint, flushOfflineQueue, mergeThresholds, resolveBackgroundMode, trackingMode]
  );

  const getQuickPosition = useCallback(
    async (preferHighAccuracy?: boolean): Promise<{ pos: GeolocationPosition | null; source: GpsFixSource | null; errorCode: number | null; errorMessage: string }> => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        setGpsPermission('UNSUPPORTED');
        gpsPermissionRef.current = 'UNSUPPORTED';
        lastErrorCodeRef.current = 0;
        return {
          pos: null,
          source: null,
          errorCode: 0,
          errorMessage: 'GPS geolocation is not supported on this browser.',
        };
      }
      const preferHigh =
        typeof preferHighAccuracy === 'boolean'
          ? preferHighAccuracy
          : trackingMode === 'HIGH_ACCURACY' || adaptiveState === 'MOVING';
      const result = await requestResilientPosition(navigator.geolocation, {
        preferHighAccuracy: preferHigh,
      });
      if (result.pos) {
        setGpsPermission('GRANTED');
        gpsPermissionRef.current = 'GRANTED';
        setGpsDisabled(false);
        gpsDisabledRef.current = false;
        lastErrorCodeRef.current = null;
      } else {
        lastErrorCodeRef.current = result.errorCode;
        if (result.errorCode === 1) {
          setGpsPermission('DENIED');
          gpsPermissionRef.current = 'DENIED';
        } else if (result.errorCode === 2) {
          setGpsDisabled(true);
          gpsDisabledRef.current = true;
        }
      }
      return result;
    },
    [adaptiveState, trackingMode]
  );

  const startWatch = useCallback(
    (forceMode?: 'HIGH' | 'NETWORK') => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        setGpsPermission('UNSUPPORTED');
        gpsPermissionRef.current = 'UNSUPPORTED';
        setErrorMessage('GPS geolocation is not supported on this browser.');
        return;
      }
      stopWatch();
      const targetMode: 'HIGH' | 'NETWORK' =
        forceMode ||
        (trackingMode === 'HIGH_ACCURACY' || adaptiveState === 'MOVING' ? 'HIGH' : 'NETWORK');
      watchAccuracyRef.current = targetMode;
      const isHighAccuracy = targetMode === 'HIGH';

      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          void handlePositionFix(pos, false, isHighAccuracy ? 'GPS' : 'NETWORK');
        },
        (err) => {
          if (err.code === 1) {
            setGpsPermission('DENIED');
            gpsPermissionRef.current = 'DENIED';
            setErrorMessage('GPS permission revoked. Enable Location in browser/phone settings.');
            void sendHeartbeat('DENIED', 'Geolocation permission denied', 'PERMISSION_REVOKED');
            return;
          }

          // On indoor TIMEOUT (3) or satellite UNAVAILABLE (2) in high-accuracy mode,
          // automatically downgrade to Wi-Fi/cell network watch instead of stalling!
          if ((err.code === 2 || err.code === 3) && watchAccuracyRef.current === 'HIGH') {
            watchAccuracyRef.current = 'NETWORK';
            startWatch('NETWORK');
            if (!fallbackAttemptInFlightRef.current) {
              fallbackAttemptInFlightRef.current = true;
              void getQuickPosition(false)
                .then((fallback) => {
                  if (fallback.pos) {
                    void handlePositionFix(fallback.pos, true, fallback.source || 'NETWORK');
                  } else if (fallback.errorCode === 2) {
                    setErrorMessage('Device GPS / Location Services appear turned off or unavailable.');
                    void sendHeartbeat(gpsPermissionRef.current, 'GPS_DISABLED', 'GPS_OFF');
                  } else if (fallback.errorCode === 3) {
                    setErrorMessage('GPS signal weak indoors. Switching to network location — keep Location & data ON.');
                  }
                })
                .finally(() => {
                  fallbackAttemptInFlightRef.current = false;
                });
            }
            return;
          }

          if (err.code === 2) {
            setGpsDisabled(true);
            gpsDisabledRef.current = true;
            setErrorMessage('Device GPS / Location Services appear turned off or unavailable.');
            void sendHeartbeat(gpsPermissionRef.current, 'GPS_DISABLED', 'GPS_OFF');
          } else if (err.code === 3) {
            setErrorMessage('GPS fix timed out (indoor or weak signal). Waiting for network/satellite signal.');
            const nowMs = Date.now();
            if (nowMs - lastTimeoutHeartbeatMsRef.current > 60_000) {
              lastTimeoutHeartbeatMsRef.current = nowMs;
              void sendHeartbeat(gpsPermissionRef.current, 'GPS fix timed out — retrying');
            }
          }
        },
        {
          enableHighAccuracy: isHighAccuracy,
          maximumAge: isHighAccuracy ? 10000 : 60000,
          timeout: 25000,
        }
      );
    },
    [adaptiveState, getQuickPosition, handlePositionFix, sendHeartbeat, stopWatch, trackingMode]
  );

  const reportSetupComplete = useCallback(
    async (perm: GpsPermissionState, pos: GeolocationPosition | null): Promise<{ ok: boolean; message: string }> => {
      if (!enabled || !riderIdRef.current) {
        return { ok: true, message: 'Setup saved locally.' };
      }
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
      const nowStr = formatDubaiTimestamp();
      try {
        const res = await callFledxApi<{ thresholds?: Partial<TrackingThresholds> }>(
          'riderCompleteTrackingSetup',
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
            gpsPermission: perm,
            platform: detectPlatformLabel(),
            trackingMode,
            wakeLockSupported,
            backgroundMode: perm === 'GRANTED' ? 'AUTO_BACKGROUND_WATCH' : 'PERMISSION_REVOKED',
          },
          'rider'
        );
        if (res.success && res.data?.thresholds) {
          mergeThresholds(res.data.thresholds);
        }
        return {
          ok: Boolean(res.success),
          message: res.message || 'Tracking setup saved.',
        };
      } catch (e) {
        return {
          ok: false,
          message: e instanceof Error ? e.message : 'Unable to save setup.',
        };
      }
    },
    [enabled, mergeThresholds, trackingMode, wakeLockSupported]
  );

  const completeOneTimeSetup = useCallback(async (): Promise<{
    ok: boolean;
    permission: GpsPermissionState;
    message: string;
  }> => {
    setActionPending(true);
    setErrorMessage('');
    setLocationSharingEnabledState(true);
    locationSharingEnabledRef.current = true;
    writeSharingPref(riderIdRef.current, true);
    try {
      const result = await getQuickPosition();
      const pos = result.pos;
      const perm: GpsPermissionState = pos ? 'GRANTED' : gpsPermissionRef.current;
      writeSetupDone(riderIdRef.current, true);
      setTrackingSetupCompleted(true);
      setupReportedRef.current = true;

      if (pos) {
        await handlePositionFix(pos, true, result.source || 'GPS');
        startWatch(result.source === 'NETWORK' || result.source === 'CACHED' ? 'NETWORK' : undefined);
      } else if (perm !== 'DENIED' && perm !== 'UNSUPPORTED') {
        if (result.errorMessage) setErrorMessage(result.errorMessage);
        // Keep watching in network/balanced mode so location shares as soon as a fix arrives
        startWatch('NETWORK');
      } else if (result.errorMessage) {
        setErrorMessage(result.errorMessage);
      }

      const res = await reportSetupComplete(perm, pos);
      return {
        ok: perm === 'GRANTED' && res.ok,
        permission: perm,
        message:
          perm === 'GRANTED'
            ? 'Automatic location tracking is now active.'
            : perm === 'DENIED'
            ? 'Location permission denied. Enable it in phone/browser settings to activate automatic tracking.'
            : result.errorMessage || 'Setup recorded. Ensure GPS & mobile data/Wi-Fi are enabled on your device.',
      };
    } finally {
      setActionPending(false);
    }
  }, [getQuickPosition, handlePositionFix, reportSetupComplete, startWatch]);

  const requestLocationPermission = useCallback(async (): Promise<GpsPermissionState> => {
    const out = await completeOneTimeSetup();
    if (out.permission === 'DENIED') {
      setErrorMessage('Location permission denied. Allow Location access in your browser/phone settings.');
    } else if (out.permission === 'UNSUPPORTED') {
      setErrorMessage('Geolocation is unsupported on this device/browser.');
    } else if (out.permission !== 'GRANTED') {
      setErrorMessage(out.message || 'Could not obtain a GPS fix yet. Check device GPS & retry.');
    }
    return out.permission;
  }, [completeOneTimeSetup]);

  const refreshState = useCallback(async () => {
    if (!enabled || !riderId) return;
    setLoadingState(true);
    try {
      const res = await callFledxApi<{
        dutyStatus?: 'ON_DUTY' | 'OFF_DUTY';
        liveLocation?: Record<string, any> | null;
        deviceStatus?: Record<string, any> | null;
        todayRouteSummary?: RouteSummary | null;
        thresholds?: Partial<TrackingThresholds>;
      }>('riderGetMyTrackingState', {}, 'rider');

      if (res.success && res.data) {
        const nextDuty = res.data.dutyStatus === 'ON_DUTY' ? 'ON_DUTY' : 'OFF_DUTY';
        setDutyStatus(nextDuty);
        dutyStatusRef.current = nextDuty;
        if (res.data.todayRouteSummary) setTodayRouteSummary(res.data.todayRouteSummary);
        if (res.data.thresholds) mergeThresholds(res.data.thresholds);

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
        if (String(dev?.GPS_Permission_Status || '').toUpperCase() === 'GRANTED') {
          writeSetupDone(riderId, true);
          setTrackingSetupCompleted(true);
        }
      }
    } catch {
      // Non-fatal startup fallback
    } finally {
      setLoadingState(false);
    }
  }, [enabled, mergeThresholds, riderId]);

  const startDuty = useCallback(async (): Promise<{ ok: boolean; message: string }> => {
    // Legacy compatibility wrapper — Duty Start UI is removed in favor of automatic tracking.
    const out = await completeOneTimeSetup();
    return { ok: out.ok, message: out.message };
  }, [completeOneTimeSetup]);

  const endDuty = useCallback(async (): Promise<{ ok: boolean; message: string }> => {
    // Legacy compatibility wrapper — automatic location tracking stays active while permission is granted.
    return { ok: true, message: 'Automatic tracking remains active while permission is granted.' };
  }, []);

  const captureSingleFix = useCallback(async () => {
    const result = await getQuickPosition();
    if (result.pos) {
      await handlePositionFix(result.pos, true, result.source || 'GPS');
    } else if (gpsPermissionRef.current === 'DENIED') {
      setErrorMessage('GPS permission is blocked. Enable Location in device/browser settings.');
      void sendHeartbeat('DENIED', 'Geolocation permission blocked', 'PERMISSION_REVOKED');
    } else if (gpsDisabledRef.current) {
      setErrorMessage('Device GPS / Location Services are turned off.');
      void sendHeartbeat(gpsPermissionRef.current, 'GPS_DISABLED', 'GPS_OFF');
    } else {
      setErrorMessage(
        result.errorMessage || 'GPS fix timed out (weak signal). Keep Location & mobile data/Wi-Fi ON and retry.'
      );
    }
  }, [getQuickPosition, handlePositionFix, sendHeartbeat]);

  // Sync per-rider sharing pref, setup flag, and offline queue on rider switch
  useEffect(() => {
    const pref = readSharingPref(riderId);
    setLocationSharingEnabledState(pref);
    locationSharingEnabledRef.current = pref;
    setTrackingSetupCompleted(readSetupDone(riderId));
    setPendingOfflineCount(readOfflineQueue(riderId).length);
    setupReportedRef.current = false;
  }, [riderId]);

  // Monitor browser Geolocation Permissions API (never repeatedly prompts!)
  useEffect(() => {
    if (!enabled || typeof navigator === 'undefined') return;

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
          const initialPerm = mapState(status.state);
          setGpsPermission(initialPerm);
          gpsPermissionRef.current = initialPerm;
          if (initialPerm === 'GRANTED') {
            writeSetupDone(riderId, true);
            setTrackingSetupCompleted(true);
            if (!setupReportedRef.current) {
              setupReportedRef.current = true;
              void sendHeartbeat('GRANTED', '');
            }
          } else if (initialPerm === 'DENIED') {
            void sendHeartbeat('DENIED', 'Location permission revoked', 'PERMISSION_REVOKED');
          }
          status.onchange = () => {
            const next = mapState(status.state);
            setGpsPermission(next);
            gpsPermissionRef.current = next;
            if (next === 'GRANTED') {
              writeSetupDone(riderId, true);
              setTrackingSetupCompleted(true);
              setGpsDisabled(false);
              gpsDisabledRef.current = false;
              void captureSingleFix();
              startWatch();
              void sendHeartbeat('GRANTED', '');
            } else if (next === 'DENIED') {
              stopWatch();
              void sendHeartbeat('DENIED', 'Location permission revoked', 'PERMISSION_REVOKED');
            }
          };
        })
        .catch(() => {});
    }

    return () => {
      cancelled = true;
      if (permStatus) permStatus.onchange = null;
    };
  }, [captureSingleFix, enabled, riderId, sendHeartbeat, startWatch, stopWatch]);

  // Hydrate initial tracking state from backend on login
  useEffect(() => {
    if (!enabled || !riderId) {
      stopWatch();
      void releaseWakeLock();
      return;
    }
    void refreshState();
  }, [enabled, refreshState, releaseWakeLock, riderId, stopWatch]);

  // Automatic silent background & foreground GPS watch whenever permission is GRANTED.
  // Never repeatedly triggers permission prompt if rider already completed setup or denied.
  useEffect(() => {
    if (!enabled || !riderId || !locationSharingEnabled) {
      stopWatch();
      void releaseWakeLock();
      return;
    }
    if (gpsPermission === 'DENIED' || gpsPermission === 'UNSUPPORTED') {
      stopWatch();
      void releaseWakeLock();
      return;
    }

    if (gpsPermission === 'GRANTED') {
      void acquireWakeLock();
      // Start resilient single fix first, then attach watch to avoid duplicate GPS hardware contention on cold start
      let cancelled = false;
      void captureSingleFix().finally(() => {
        if (!cancelled && gpsPermissionRef.current === 'GRANTED' && locationSharingEnabledRef.current) {
          startWatch();
        }
      });
      const onVisibilityChange = () => {
        if (document.visibilityState === 'visible') {
          if (gpsPermissionRef.current === 'GRANTED' && locationSharingEnabledRef.current) {
            void acquireWakeLock();
            void sendHeartbeat();
            void captureSingleFix();
          }
        }
      };
      document.addEventListener('visibilitychange', onVisibilityChange);
      return () => {
        cancelled = true;
        document.removeEventListener('visibilitychange', onVisibilityChange);
        stopWatch();
        void releaseWakeLock();
      };
    }

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        if (gpsPermissionRef.current === 'GRANTED' && locationSharingEnabledRef.current) {
          void acquireWakeLock();
          void sendHeartbeat();
          void captureSingleFix();
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      stopWatch();
      void releaseWakeLock();
    };
  }, [
    acquireWakeLock,
    captureSingleFix,
    enabled,
    gpsPermission,
    locationSharingEnabled,
    releaseWakeLock,
    riderId,
    sendHeartbeat,
    startWatch,
    stopWatch,
  ]);

  // Network online/offline listeners + automatic offline queue flush + 60s heartbeat
  useEffect(() => {
    if (!enabled || !riderId) return;

    const onOnline = () => {
      setIsOnline(true);
      void flushOfflineQueue().then(() => sendHeartbeat(gpsPermissionRef.current, ''));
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

  const detailedStatus: DetailedTrackingStatus = !isOnline
    ? 'NETWORK_UNAVAILABLE'
    : gpsPermission === 'DENIED'
    ? 'GPS_PERMISSION_REVOKED'
    : gpsPermission === 'UNSUPPORTED' || gpsDisabled
    ? 'GPS_DISABLED'
    : gpsPermission !== 'GRANTED'
    ? 'TRACKING_SETUP_REQUIRED'
    : !locationSharingEnabled
    ? 'LAST_KNOWN_LOCATION'
    : lastPoint
    ? 'LOCATION_UPDATING'
    : 'LOCATION_DELAYED';

  const trackingStatusLabel =
    detailedStatus === 'LOCATION_UPDATING'
      ? 'Location Updating'
      : detailedStatus === 'LOCATION_DELAYED'
      ? 'Location Delayed'
      : detailedStatus === 'GPS_PERMISSION_REVOKED'
      ? 'GPS Permission Revoked'
      : detailedStatus === 'GPS_DISABLED'
      ? 'GPS Disabled'
      : detailedStatus === 'NETWORK_UNAVAILABLE'
      ? 'Network Unavailable'
      : detailedStatus === 'LAST_KNOWN_LOCATION'
      ? 'Last Known Location'
      : 'Tracking Setup Required';

  return {
    dutyStatus,
    gpsPermission,
    gpsDisabled,
    detailedStatus,
    trackingStatusLabel,
    trackingSetupCompleted,
    adaptiveState,
    activeIntervalSeconds,
    thresholds,
    locationSharingEnabled,
    setLocationSharingEnabled,
    requestLocationPermission,
    completeOneTimeSetup,
    isOnline,
    isTrackingActive:
      enabled && locationSharingEnabled && gpsPermission === 'GRANTED' && !gpsDisabled && isOnline,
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
