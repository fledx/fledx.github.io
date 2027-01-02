export type TrackingColor = 'GREEN' | 'YELLOW' | 'RED';

export type DutyStatus = 'ON_DUTY' | 'OFF_DUTY';

export type GpsPermissionState = 'GRANTED' | 'DENIED' | 'PROMPT' | 'UNSUPPORTED' | 'UNKNOWN';

export type PushTokenState =
  | 'REGISTERED'
  | 'UNAVAILABLE'
  | 'DENIED'
  | 'INVALID_TOKEN'
  | 'UNREGISTERED'
  | 'REVOKED'
  | 'UNKNOWN';

export type DeviceConnectivityStatus =
  | 'ONLINE'
  | 'DELAYED'
  | 'OFFLINE'
  | 'UNREACHABLE'
  | 'MAYBE_UNINSTALLED';

export type DetailedTrackingStatus =
  | 'LOCATION_UPDATING'
  | 'LOCATION_DELAYED'
  | 'LAST_KNOWN_LOCATION'
  | 'GPS_PERMISSION_REVOKED'
  | 'GPS_DISABLED'
  | 'NETWORK_UNAVAILABLE'
  | 'DEVICE_UNREACHABLE'
  | 'TRACKING_SETUP_REQUIRED';

export interface TrackingThresholds {
  delayedGpsSeconds: number;
  offlineHeartbeatSeconds: number;
  retentionDays: number;
  movingIntervalSeconds?: number;
  stationaryIntervalSeconds?: number;
  stopRadiusMeters?: number;
  minStopMinutes?: number;
  maxAccuracyMeters?: number;
}

export const DEFAULT_TRACKING_THRESHOLDS: Required<TrackingThresholds> = {
  delayedGpsSeconds: 120, // 2 minutes without GPS while online -> Yellow
  offlineHeartbeatSeconds: 300, // 5 minutes without heartbeat -> Red (Unreachable)
  retentionDays: 30, // Configurable retention (default 30 days)
  movingIntervalSeconds: 20, // Moving target: ~15-30s
  stationaryIntervalSeconds: 90, // Stationary target: ~1-2 min
  stopRadiusMeters: 35, // Movement radius threshold for stop detection
  minStopMinutes: 3, // Minimum stationary duration to qualify as a stop
  maxAccuracyMeters: 60, // Ignore weak GPS accuracy fixes for stop detection
};

export interface GeoPointInput {
  latitude: number;
  longitude: number;
  accuracy?: number | null;
  speedKmh?: number | null;
  heading?: number | null;
  timestamp: string;
  pointType?: 'DUTY_START' | 'TRACK' | 'BACKGROUND_TRACK' | 'DUTY_END' | 'OFFLINE_SYNC' | 'INITIAL_SETUP';
}

export interface TrackingClassification {
  color: TrackingColor;
  deviceStatus: DeviceConnectivityStatus;
  detailedStatus?: DetailedTrackingStatus;
  label: string;
  statusReason: string;
  gpsAgeSeconds: number | null;
  heartbeatAgeSeconds: number | null;
  isUpdating: boolean;
  locationAvailable?: boolean;
  uninstallSuspected: boolean;
}

export interface StoppedLocation {
  stopId: string;
  riderId: string;
  riderName: string;
  bikeNumber: string;
  latitude: number;
  longitude: number;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  pointCount: number;
  avgAccuracyM: number | null;
}

export interface RouteSummary {
  pointCount: number;
  totalDistanceKm: number;
  durationMinutes: number;
  maxSpeedKmh: number;
  avgSpeedKmh: number;
  startTime: string;
  endTime: string;
  startPoint: { latitude: number; longitude: number; timestamp: string } | null;
  endPoint: { latitude: number; longitude: number; timestamp: string } | null;
}

export type LiveTrackingFilterMode =
  | 'ALL'
  | 'ONLINE'
  | 'OFFLINE'
  | 'ON_DUTY'
  | 'OFF_DUTY'
  | 'DELAYED'
  | 'UNAVAILABLE'
  | 'NOT_UPDATING'
  | 'SETUP_REQUIRED'
  | 'PERMISSION_REVOKED';

const DUBAI_OFFSET_MS = 4 * 60 * 60 * 1000;

export function parseTrackingTimestampMs(raw: unknown): number | null {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) && raw > 0 ? raw : null;
  }
  const s = String(raw ?? '').trim();
  if (!s) return null;

  // ISO-8601 with Z or timezone offset
  if (/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})$/i.test(s)) {
    const parsed = Date.parse(s.replace(' ', 'T'));
    return Number.isFinite(parsed) ? parsed : null;
  }

  // Dubai local format "YYYY-MM-DD HH:mm:ss" produced by nowDubai()
  const localMatch = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/.exec(s);
  if (localMatch) {
    const year = Number(localMatch[1]);
    const month = Number(localMatch[2]) - 1;
    const day = Number(localMatch[3]);
    const hour = Number(localMatch[4]);
    const min = Number(localMatch[5]);
    const sec = Number(localMatch[6] || '0');
    const utcGuess = Date.UTC(year, month, day, hour, min, sec) - DUBAI_OFFSET_MS;
    return Number.isFinite(utcGuess) ? utcGuess : null;
  }

  const fallback = Date.parse(s);
  return Number.isFinite(fallback) ? fallback : null;
}

export function formatDubaiDateKey(rawOrDate?: unknown): string {
  const ms =
    rawOrDate instanceof Date
      ? rawOrDate.getTime()
      : typeof rawOrDate === 'number'
      ? rawOrDate
      : parseTrackingTimestampMs(rawOrDate);
  const d = new Date((ms ?? Date.now()) + DUBAI_OFFSET_MS);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatDubaiTimestamp(ms = Date.now()): string {
  const d = new Date(ms + DUBAI_OFFSET_MS);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  const ss = String(d.getUTCSeconds()).padStart(2, '0');
  return `${y}-${m}-${day} ${hh}:${mm}:${ss}`;
}

export function validateServerTrackingTimestamp(
  raw: unknown,
  nowMs = Date.now(),
  maxFutureSkewMs = 120_000,
  maxPastAgeMs = 30 * 24 * 60 * 60 * 1000
): { ok: boolean; timestamp: string; ms: number; error?: string } {
  const s = String(raw ?? '').trim();
  if (!s) {
    return {
      ok: true,
      timestamp: formatDubaiTimestamp(nowMs),
      ms: nowMs,
    };
  }

  const parsedMs = parseTrackingTimestampMs(raw);
  if (parsedMs === null || !Number.isFinite(parsedMs) || parsedMs <= 0) {
    return {
      ok: false,
      timestamp: '',
      ms: 0,
      error: 'Invalid location timestamp format.',
    };
  }

  if (parsedMs > nowMs + maxFutureSkewMs) {
    return {
      ok: false,
      timestamp: '',
      ms: 0,
      error: 'Location timestamp is too far in the future.',
    };
  }

  if (parsedMs < nowMs - maxPastAgeMs) {
    return {
      ok: false,
      timestamp: '',
      ms: 0,
      error: 'Location timestamp is older than allowed history retention.',
    };
  }

  return {
    ok: true,
    timestamp: formatDubaiTimestamp(parsedMs),
    ms: parsedMs,
  };
}

export function sanitizeCoordinates(input: {
  latitude: unknown;
  longitude: unknown;
  accuracy?: unknown;
  speed?: unknown;
  speedUnit?: 'mps' | 'kmh';
  heading?: unknown;
}): {
  ok: boolean;
  latitude: number;
  longitude: number;
  accuracyM: number | null;
  speedKmh: number;
  heading: number | null;
  error?: string;
} {
  const lat = Number(input.latitude);
  const lng = Number(input.longitude);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return { ok: false, latitude: 0, longitude: 0, accuracyM: null, speedKmh: 0, heading: null, error: 'Invalid latitude or longitude.' };
  }
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return { ok: false, latitude: 0, longitude: 0, accuracyM: null, speedKmh: 0, heading: null, error: 'GPS coordinates out of valid range.' };
  }
  if (Math.abs(lat) < 0.00001 && Math.abs(lng) < 0.00001) {
    return { ok: false, latitude: 0, longitude: 0, accuracyM: null, speedKmh: 0, heading: null, error: 'Null-island (0,0) coordinates rejected.' };
  }

  const accRaw = input.accuracy === null || input.accuracy === undefined || input.accuracy === '' ? NaN : Number(input.accuracy);
  const accuracyM = Number.isFinite(accRaw) && accRaw >= 0 ? Math.round(accRaw * 10) / 10 : null;

  const spdRaw = input.speed === null || input.speed === undefined || input.speed === '' ? NaN : Number(input.speed);
  let speedKmh = 0;
  if (Number.isFinite(spdRaw) && spdRaw >= 0) {
    const converted = input.speedUnit === 'mps' ? spdRaw * 3.6 : spdRaw;
    speedKmh = Math.min(220, Math.round(converted * 10) / 10);
  }

  const headRaw = input.heading === null || input.heading === undefined || input.heading === '' ? NaN : Number(input.heading);
  const heading =
    Number.isFinite(headRaw) && headRaw >= 0 && headRaw <= 360
      ? Math.round(headRaw)
      : null;

  return {
    ok: true,
    latitude: Math.round(lat * 1_000_000) / 1_000_000,
    longitude: Math.round(lng * 1_000_000) / 1_000_000,
    accuracyM,
    speedKmh,
    heading,
  };
}

export function haversineDistanceKm(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number }
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371.0088;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);

  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h = sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLng * sinLng;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(Math.max(0, 1 - h)));
  return R * c;
}

export function calculateRouteDistanceKm(
  points: Array<{ latitude: number; longitude: number }>
): number {
  if (!Array.isArray(points) || points.length < 2) return 0;
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const seg = haversineDistanceKm(points[i - 1], points[i]);
    if (Number.isFinite(seg) && seg >= 0) total += seg;
  }
  return Math.round(total * 100) / 100;
}

export function isDuplicateHistoryPoint(
  existingRows: Array<Record<string, unknown>>,
  candidate: {
    riderId: string;
    latitude: number;
    longitude: number;
    timestampMs: number;
    timestampStr: string;
  },
  burstWindowMs = 5_000,
  burstRadiusMeters = 5
): boolean {
  const targetRider = String(candidate.riderId || '').trim().toUpperCase();
  if (!targetRider || !Array.isArray(existingRows) || existingRows.length === 0) return false;

  for (let i = existingRows.length - 1; i >= 0; i--) {
    const h = existingRows[i];
    if (String(h.Rider_ID || '').trim().toUpperCase() !== targetRider) continue;

    const hLat = Number(h.Latitude);
    const hLng = Number(h.Longitude);
    if (!Number.isFinite(hLat) || !Number.isFinite(hLng)) continue;

    const hTsStr = String(h.Location_Timestamp || '').trim();
    const hMs = parseTrackingTimestampMs(hTsStr);

    if (
      hTsStr === candidate.timestampStr &&
      Math.abs(hLat - candidate.latitude) < 0.00001 &&
      Math.abs(hLng - candidate.longitude) < 0.00001
    ) {
      return true;
    }

    if (hMs !== null && Math.abs(hMs - candidate.timestampMs) <= burstWindowMs) {
      const distMeters = haversineDistanceKm(
        { latitude: hLat, longitude: hLng },
        { latitude: candidate.latitude, longitude: candidate.longitude }
      ) * 1000;
      if (distMeters <= burstRadiusMeters) {
        return true;
      }
    }
  }
  return false;
}

export function summarizeRoutePoints(
  rawPoints: Array<{
    Latitude?: unknown;
    Longitude?: unknown;
    latitude?: unknown;
    longitude?: unknown;
    Speed?: unknown;
    speedKmh?: unknown;
    Location_Timestamp?: unknown;
    timestamp?: unknown;
  }>
): RouteSummary {
  const valid = (rawPoints || [])
    .map((p) => {
      const lat = Number(p.Latitude ?? p.latitude);
      const lng = Number(p.Longitude ?? p.longitude);
      const ts = String(p.Location_Timestamp ?? p.timestamp ?? '').trim();
      const ms = parseTrackingTimestampMs(ts) ?? 0;
      const spd = Number(p.Speed ?? p.speedKmh ?? 0);
      return {
        latitude: lat,
        longitude: lng,
        timestamp: ts,
        ms,
        speedKmh: Number.isFinite(spd) && spd >= 0 ? spd : 0,
      };
    })
    .filter((p) => Number.isFinite(p.latitude) && Number.isFinite(p.longitude) && (Math.abs(p.latitude) > 0.00001 || Math.abs(p.longitude) > 0.00001))
    .sort((a, b) => a.ms - b.ms);

  if (valid.length === 0) {
    return {
      pointCount: 0,
      totalDistanceKm: 0,
      durationMinutes: 0,
      maxSpeedKmh: 0,
      avgSpeedKmh: 0,
      startTime: '',
      endTime: '',
      startPoint: null,
      endPoint: null,
    };
  }

  const totalDistanceKm = calculateRouteDistanceKm(valid);
  const first = valid[0];
  const last = valid[valid.length - 1];
  const durationMinutes =
    first.ms > 0 && last.ms > first.ms
      ? Math.round(((last.ms - first.ms) / 60_000) * 10) / 10
      : 0;
  const maxSpeedKmh = Math.round(Math.max(...valid.map((v) => v.speedKmh)) * 10) / 10;
  const avgSpeedKmh =
    durationMinutes > 0
      ? Math.round((totalDistanceKm / (durationMinutes / 60)) * 10) / 10
      : Math.round((valid.reduce((acc, v) => acc + v.speedKmh, 0) / valid.length) * 10) / 10;

  return {
    pointCount: valid.length,
    totalDistanceKm,
    durationMinutes,
    maxSpeedKmh,
    avgSpeedKmh: Number.isFinite(avgSpeedKmh) ? avgSpeedKmh : 0,
    startTime: first.timestamp,
    endTime: last.timestamp,
    startPoint: { latitude: first.latitude, longitude: first.longitude, timestamp: first.timestamp },
    endPoint: { latitude: last.latitude, longitude: last.longitude, timestamp: last.timestamp },
  };
}

export function shouldMoveTriggerUpdate(
  prevPoint: { latitude: number; longitude: number; timestampMs: number } | null,
  nextPoint: { latitude: number; longitude: number; timestampMs: number },
  minDistanceMeters = 20,
  minIntervalMs = 15_000
): boolean {
  if (!prevPoint) return true;
  const elapsedMs = Math.max(0, nextPoint.timestampMs - prevPoint.timestampMs);
  if (elapsedMs >= minIntervalMs) return true;
  const distMeters = haversineDistanceKm(prevPoint, nextPoint) * 1000;
  return distMeters >= minDistanceMeters;
}

export function mergeAndDeduplicateOfflineQueue(
  existing: GeoPointInput[],
  incoming: GeoPointInput[],
  maxPoints = 500
): GeoPointInput[] {
  const seen = new Set<string>();
  const combined: GeoPointInput[] = [];
  for (const pt of [...existing, ...incoming]) {
    const clean = sanitizeCoordinates({
      latitude: pt.latitude,
      longitude: pt.longitude,
      accuracy: pt.accuracy,
      speed: pt.speedKmh,
      speedUnit: 'kmh',
      heading: pt.heading,
    });
    if (!clean.ok) continue;
    const key = `${pt.timestamp}::${clean.latitude.toFixed(5)},${clean.longitude.toFixed(5)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    combined.push({
      latitude: clean.latitude,
      longitude: clean.longitude,
      accuracy: clean.accuracyM,
      speedKmh: clean.speedKmh,
      heading: clean.heading,
      timestamp: pt.timestamp,
      pointType: pt.pointType || 'OFFLINE_SYNC',
    });
  }
  combined.sort((a, b) => (parseTrackingTimestampMs(a.timestamp) ?? 0) - (parseTrackingTimestampMs(b.timestamp) ?? 0));
  if (combined.length > maxPoints) {
    return combined.slice(combined.length - maxPoints);
  }
  return combined;
}

export function isPushTokenRevokedOrInvalid(pushStatusRaw: unknown): boolean {
  const st = String(pushStatusRaw || '').trim().toUpperCase();
  return st === 'INVALID_TOKEN' || st === 'UNREGISTERED' || st === 'REVOKED';
}

export function classifyRiderTrackingStatus(
  liveRow: Record<string, unknown> | null | undefined,
  deviceRow: Record<string, unknown> | null | undefined,
  nowMs = Date.now(),
  thresholds: TrackingThresholds = DEFAULT_TRACKING_THRESHOLDS
): TrackingClassification {
  const dutyStatus = String(liveRow?.Duty_Status ?? deviceRow?.Duty_Status ?? 'OFF_DUTY')
    .trim()
    .toUpperCase();
  const gpsPerm = String(deviceRow?.GPS_Permission_Status ?? 'UNKNOWN')
    .trim()
    .toUpperCase();
  const onlineRaw = String(deviceRow?.Online_Status ?? '').trim().toUpperCase();
  const explicitDeviceStatus = String(deviceRow?.Device_Status ?? liveRow?.Device_Status ?? '')
    .trim()
    .toUpperCase();
  const pushStatus = String(deviceRow?.Push_Token_Status ?? 'UNKNOWN')
    .trim()
    .toUpperCase();

  const gpsMs = parseTrackingTimestampMs(liveRow?.Location_Timestamp ?? deviceRow?.Last_GPS_Update);
  const hbMs = parseTrackingTimestampMs(deviceRow?.Last_Heartbeat ?? liveRow?.Last_Heartbeat);

  const gpsAgeSeconds = gpsMs !== null ? Math.max(0, Math.round((nowMs - gpsMs) / 1000)) : null;
  const heartbeatAgeSeconds = hbMs !== null ? Math.max(0, Math.round((nowMs - hbMs) / 1000)) : null;

  // Never conflate simple offline/network loss with confirmed uninstall.
  // Only flag possible uninstall when a reliable push/token revocation signal exists.
  const uninstallSuspected = isPushTokenRevokedOrInvalid(pushStatus);

  const hasValidCoord =
    liveRow &&
    Number.isFinite(Number(liveRow.Latitude)) &&
    Number.isFinite(Number(liveRow.Longitude)) &&
    (Math.abs(Number(liveRow.Latitude)) > 0.00001 || Math.abs(Number(liveRow.Longitude)) > 0.00001);

  if (uninstallSuspected && (heartbeatAgeSeconds === null || heartbeatAgeSeconds > thresholds.offlineHeartbeatSeconds)) {
    return {
      color: 'RED',
      deviceStatus: 'MAYBE_UNINSTALLED',
      detailedStatus: 'DEVICE_UNREACHABLE',
      label: 'Device Unreachable · Push Revoked',
      statusReason: `Push token status is ${pushStatus} and device heartbeat is unavailable. Cannot confirm uninstall without OS signal.`,
      gpsAgeSeconds,
      heartbeatAgeSeconds,
      isUpdating: false,
      locationAvailable: false,
      uninstallSuspected: true,
    };
  }

  const networkOffline =
    onlineRaw === 'OFFLINE' ||
    String(deviceRow?.Background_Mode || '').toUpperCase() === 'NETWORK_UNAVAILABLE';
  const heartbeatExpired =
    heartbeatAgeSeconds === null || heartbeatAgeSeconds > thresholds.offlineHeartbeatSeconds;
  const explicitlyOffline =
    onlineRaw === 'OFFLINE' ||
    (onlineRaw !== 'ONLINE' && (explicitDeviceStatus === 'OFFLINE' || explicitDeviceStatus === 'UNREACHABLE'));

  if (networkOffline && !heartbeatExpired && Number(deviceRow?.Offline_Queue_Count || 0) > 0) {
    return {
      color: 'YELLOW',
      deviceStatus: 'OFFLINE',
      detailedStatus: 'NETWORK_UNAVAILABLE',
      label: 'Network Unavailable',
      statusReason: 'Device reported temporary internet loss and is buffering GPS points locally.',
      gpsAgeSeconds,
      heartbeatAgeSeconds,
      isUpdating: false,
      locationAvailable: Boolean(hasValidCoord),
      uninstallSuspected,
    };
  }

  if (explicitlyOffline || (heartbeatExpired && (gpsAgeSeconds === null || gpsAgeSeconds > thresholds.offlineHeartbeatSeconds))) {
    if (gpsPerm === 'PROMPT' || gpsPerm === 'UNKNOWN') {
      if (!hasValidCoord && hbMs === null) {
        return {
          color: 'YELLOW',
          deviceStatus: 'OFFLINE',
          detailedStatus: 'TRACKING_SETUP_REQUIRED',
          label: 'Tracking Setup Required',
          statusReason: 'Rider has registered, awaiting first-time location permission setup.',
          gpsAgeSeconds,
          heartbeatAgeSeconds,
          isUpdating: false,
          locationAvailable: false,
          uninstallSuspected,
        };
      }
    }
    return {
      color: 'RED',
      deviceStatus: hasValidCoord ? 'UNREACHABLE' : 'OFFLINE',
      detailedStatus: hasValidCoord ? 'LAST_KNOWN_LOCATION' : 'DEVICE_UNREACHABLE',
      label: hasValidCoord ? 'Last Known Location' : 'Device Unreachable',
      statusReason: hasValidCoord
        ? 'No recent heartbeat or GPS update (phone offline, screen restricted, or app closed). Showing last recorded coordinates.'
        : 'Device unreachable — phone offline, force-stopped, or app has not connected yet.',
      gpsAgeSeconds,
      heartbeatAgeSeconds,
      isUpdating: false,
      locationAvailable: false,
      uninstallSuspected,
    };
  }

  if (gpsPerm === 'DENIED' || gpsPerm === 'REVOKED') {
    return {
      color: 'YELLOW',
      deviceStatus: 'DELAYED',
      detailedStatus: 'GPS_PERMISSION_REVOKED',
      label: 'GPS Permission Revoked',
      statusReason: 'Rider device is reachable, but location permission was denied or revoked in OS/browser settings.',
      gpsAgeSeconds,
      heartbeatAgeSeconds,
      isUpdating: false,
      locationAvailable: false,
      uninstallSuspected,
    };
  }

  if (gpsPerm === 'DISABLED' || gpsPerm === 'GPS_OFF' || gpsPerm === 'UNSUPPORTED') {
    return {
      color: 'YELLOW',
      deviceStatus: 'DELAYED',
      detailedStatus: 'GPS_DISABLED',
      label: 'GPS Disabled',
      statusReason:
        gpsPerm === 'UNSUPPORTED'
          ? 'Device or browser does not support GPS geolocation.'
          : 'Location services (GPS) are turned off on the rider device.',
      gpsAgeSeconds,
      heartbeatAgeSeconds,
      isUpdating: false,
      locationAvailable: false,
      uninstallSuspected,
    };
  }

  if (hasValidCoord && gpsAgeSeconds !== null && gpsAgeSeconds <= thresholds.delayedGpsSeconds) {
    return {
      color: 'GREEN',
      deviceStatus: 'ONLINE',
      detailedStatus: 'LOCATION_UPDATING',
      label: 'Location Updating',
      statusReason: 'Automatic GPS tracking is active and sending fresh coordinates.',
      gpsAgeSeconds,
      heartbeatAgeSeconds,
      isUpdating: true,
      locationAvailable: true,
      uninstallSuspected,
    };
  }

  if (gpsPerm === 'GRANTED') {
    return {
      color: 'YELLOW',
      deviceStatus: 'DELAYED',
      detailedStatus: hasValidCoord ? 'LOCATION_DELAYED' : 'TRACKING_SETUP_REQUIRED',
      label: hasValidCoord ? 'Location Delayed' : 'Acquiring First GPS Fix',
      statusReason:
        gpsAgeSeconds === null
          ? 'Location permission granted; waiting for first valid GPS fix.'
          : `Last GPS fix was ${gpsAgeSeconds}s ago (threshold ${thresholds.delayedGpsSeconds}s).`,
      gpsAgeSeconds,
      heartbeatAgeSeconds,
      isUpdating: false,
      locationAvailable: Boolean(hasValidCoord),
      uninstallSuspected,
    };
  }

  return {
    color: 'YELLOW',
    deviceStatus: 'DELAYED',
    detailedStatus: 'TRACKING_SETUP_REQUIRED',
    label: 'Tracking Setup Required',
    statusReason: 'Rider device connected; waiting for one-time location permission approval.',
    gpsAgeSeconds,
    heartbeatAgeSeconds,
    isUpdating: false,
    locationAvailable: Boolean(hasValidCoord),
    uninstallSuspected,
  };
}

export function resolveAdaptiveIntervalSeconds(
  speedKmh: number | null | undefined,
  thresholds?: Partial<TrackingThresholds> | null
): { intervalSeconds: number; state: 'MOVING' | 'STATIONARY' } {
  const moving = Math.max(
    10,
    Math.min(120, Math.round(Number(thresholds?.movingIntervalSeconds) || DEFAULT_TRACKING_THRESHOLDS.movingIntervalSeconds))
  );
  const stationary = Math.max(
    30,
    Math.min(600, Math.round(Number(thresholds?.stationaryIntervalSeconds) || DEFAULT_TRACKING_THRESHOLDS.stationaryIntervalSeconds))
  );
  const spd = Number(speedKmh ?? 0);
  if (Number.isFinite(spd) && spd >= 3) {
    return { intervalSeconds: moving, state: 'MOVING' };
  }
  return { intervalSeconds: stationary, state: 'STATIONARY' };
}

export function detectStoppedLocations(
  rawPoints: Array<{
    Latitude?: unknown;
    Longitude?: unknown;
    latitude?: unknown;
    longitude?: unknown;
    Accuracy_M?: unknown;
    accuracy?: unknown;
    Location_Timestamp?: unknown;
    timestamp?: unknown;
    Rider_ID?: unknown;
    Bike_Number?: unknown;
  }>,
  options?: {
    riderId?: string;
    riderName?: string;
    bikeNumber?: string;
    stopRadiusMeters?: number;
    minStopMinutes?: number;
    maxAccuracyMeters?: number;
  }
): StoppedLocation[] {
  const stopRadiusM = Math.max(10, Math.min(250, Number(options?.stopRadiusMeters) || DEFAULT_TRACKING_THRESHOLDS.stopRadiusMeters));
  const minStopMs = Math.max(1, Math.min(120, Number(options?.minStopMinutes) || DEFAULT_TRACKING_THRESHOLDS.minStopMinutes)) * 60_000;
  const maxAccM = Math.max(10, Math.min(500, Number(options?.maxAccuracyMeters) || DEFAULT_TRACKING_THRESHOLDS.maxAccuracyMeters));

  const clean = (rawPoints || [])
    .map((p) => {
      const lat = Number(p.Latitude ?? p.latitude);
      const lng = Number(p.Longitude ?? p.longitude);
      const ts = String(p.Location_Timestamp ?? p.timestamp ?? '').trim();
      const ms = parseTrackingTimestampMs(ts) ?? 0;
      const rawAcc = p.Accuracy_M ?? p.accuracy;
      const accNum = rawAcc === '' || rawAcc === null || rawAcc === undefined ? NaN : Number(rawAcc);
      const accuracyM = Number.isFinite(accNum) && accNum >= 0 ? accNum : null;
      return {
        latitude: lat,
        longitude: lng,
        timestamp: ts,
        ms,
        accuracyM,
        riderId: String(p.Rider_ID ?? options?.riderId ?? '').trim().toUpperCase(),
        bikeNumber: String(p.Bike_Number ?? options?.bikeNumber ?? '').trim(),
      };
    })
    .filter((p) => {
      if (!Number.isFinite(p.latitude) || !Number.isFinite(p.longitude)) return false;
      if (Math.abs(p.latitude) < 0.00001 && Math.abs(p.longitude) < 0.00001) return false;
      if (p.ms <= 0) return false;
      if (p.accuracyM !== null && p.accuracyM > maxAccM) return false;
      return true;
    })
    .sort((a, b) => a.ms - b.ms);

  if (clean.length < 2) return [];

  const stops: StoppedLocation[] = [];
  let cluster: typeof clean = [clean[0]];

  const flushCluster = () => {
    if (cluster.length < 2) return;
    const first = cluster[0];
    const last = cluster[cluster.length - 1];
    const durMs = last.ms - first.ms;
    if (durMs < minStopMs) return;

    const avgLat = cluster.reduce((sum, p) => sum + p.latitude, 0) / cluster.length;
    const avgLng = cluster.reduce((sum, p) => sum + p.longitude, 0) / cluster.length;
    const accPoints = cluster.filter((p) => p.accuracyM !== null);
    const avgAcc =
      accPoints.length > 0
        ? Math.round((accPoints.reduce((s, p) => s + (p.accuracyM || 0), 0) / accPoints.length) * 10) / 10
        : null;

    stops.push({
      stopId: `STOP-${stops.length + 1}-${first.ms}`,
      riderId: first.riderId || String(options?.riderId || ''),
      riderName: String(options?.riderName || first.riderId || options?.riderId || ''),
      bikeNumber: first.bikeNumber || String(options?.bikeNumber || ''),
      latitude: Math.round(avgLat * 1_000_000) / 1_000_000,
      longitude: Math.round(avgLng * 1_000_000) / 1_000_000,
      startTime: first.timestamp,
      endTime: last.timestamp,
      durationMinutes: Math.round((durMs / 60_000) * 10) / 10,
      pointCount: cluster.length,
      avgAccuracyM: avgAcc,
    });
  };

  for (let i = 1; i < clean.length; i++) {
    const anchor = cluster[0];
    const pt = clean[i];
    const distMeters = haversineDistanceKm(anchor, pt) * 1000;
    if (distMeters <= stopRadiusM) {
      cluster.push(pt);
    } else {
      flushCluster();
      cluster = [pt];
    }
  }
  flushCluster();

  return stops;
}

export function buildTrackingAlertKey(
  alertType: string,
  riderId: string,
  scopeToken: string
): string {
  const cleanType = String(alertType || 'ALERT').trim().toUpperCase();
  const cleanRider = String(riderId || 'UNKNOWN').trim().toUpperCase();
  const cleanScope = String(scopeToken || formatDubaiDateKey()).trim();
  return `${cleanType}:${cleanRider}:${cleanScope}`;
}

export function pruneLocationHistoryByRetention<
  T extends { Location_Timestamp?: unknown; Created_At?: unknown }
>(rows: T[], retentionDays: number, nowMs = Date.now()): T[] {
  const safeDays = Math.max(1, Math.min(365, Math.round(Number(retentionDays) || 30)));
  const cutoffMs = nowMs - safeDays * 24 * 60 * 60 * 1000;
  return (rows || []).filter((row) => {
    const ms = parseTrackingTimestampMs(row.Location_Timestamp ?? row.Created_At);
    if (ms === null) return true;
    return ms >= cutoffMs;
  });
}

export interface LiveRiderViewItem {
  Rider_ID: string;
  Rider_Name: string;
  Bike_Number: string;
  Mobile_Number: string;
  Company_Number?: string;
  Personal_Number?: string;
  Duty_Status: string;
  classification: TrackingClassification;
  Latitude: number | null;
  Longitude: number | null;
}

export function filterLiveRiders<T extends LiveRiderViewItem>(
  items: T[],
  searchQuery: string,
  filterMode: LiveTrackingFilterMode
): T[] {
  const q = String(searchQuery || '').trim().toLowerCase();
  return (items || []).filter((item) => {
    if (q) {
      const hay = [
        item.Rider_ID,
        item.Rider_Name,
        item.Bike_Number,
        item.Mobile_Number,
        item.Company_Number,
        item.Personal_Number,
      ]
        .map((v) => String(v || '').toLowerCase())
        .join(' ');
      if (!hay.includes(q)) return false;
    }

    switch (filterMode) {
      case 'ONLINE':
        return item.classification.color === 'GREEN';
      case 'OFFLINE':
        return item.classification.color === 'RED';
      case 'ON_DUTY':
        return String(item.Duty_Status || '').toUpperCase() === 'ON_DUTY';
      case 'OFF_DUTY':
        return String(item.Duty_Status || '').toUpperCase() !== 'ON_DUTY';
      case 'DELAYED':
        return item.classification.color === 'YELLOW';
      case 'SETUP_REQUIRED':
        return item.classification.detailedStatus === 'TRACKING_SETUP_REQUIRED';
      case 'PERMISSION_REVOKED':
        return (
          item.classification.detailedStatus === 'GPS_PERMISSION_REVOKED' ||
          item.classification.detailedStatus === 'GPS_DISABLED'
        );
      case 'UNAVAILABLE':
      case 'NOT_UPDATING':
        return (
          item.classification.color !== 'GREEN' ||
          !item.classification.isUpdating ||
          item.Latitude === null ||
          item.Longitude === null
        );
      case 'ALL':
      default:
        return true;
    }
  });
}
