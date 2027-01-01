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

export interface TrackingThresholds {
  delayedGpsSeconds: number;
  offlineHeartbeatSeconds: number;
  retentionDays: number;
}

export const DEFAULT_TRACKING_THRESHOLDS: TrackingThresholds = {
  delayedGpsSeconds: 120, // 2 minutes without GPS while online -> Yellow
  offlineHeartbeatSeconds: 300, // 5 minutes without heartbeat -> Red (Offline / Unreachable)
  retentionDays: 30, // Configurable retention (default 30 days)
};

export interface GeoPointInput {
  latitude: number;
  longitude: number;
  accuracy?: number | null;
  speedKmh?: number | null;
  heading?: number | null;
  timestamp: string;
  pointType?: 'DUTY_START' | 'TRACK' | 'BACKGROUND_TRACK' | 'DUTY_END' | 'OFFLINE_SYNC';
}

export interface TrackingClassification {
  color: TrackingColor;
  deviceStatus: DeviceConnectivityStatus;
  label: string;
  statusReason: string;
  gpsAgeSeconds: number | null;
  heartbeatAgeSeconds: number | null;
  isUpdating: boolean;
  locationAvailable?: boolean;
  uninstallSuspected: boolean;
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
  | 'NOT_UPDATING';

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
      label: 'Unavailable · Possible Uninstall',
      statusReason: `Push token status is ${pushStatus} and device heartbeat is unavailable.`,
      gpsAgeSeconds,
      heartbeatAgeSeconds,
      isUpdating: false,
      locationAvailable: false,
      uninstallSuspected: true,
    };
  }

  const heartbeatExpired =
    heartbeatAgeSeconds === null || heartbeatAgeSeconds > thresholds.offlineHeartbeatSeconds;
  const explicitlyOffline =
    onlineRaw === 'OFFLINE' ||
    (onlineRaw !== 'ONLINE' && (explicitDeviceStatus === 'OFFLINE' || explicitDeviceStatus === 'UNREACHABLE'));

  if (explicitlyOffline || (heartbeatExpired && (gpsAgeSeconds === null || gpsAgeSeconds > thresholds.offlineHeartbeatSeconds))) {
    return {
      color: 'RED',
      deviceStatus: dutyStatus === 'ON_DUTY' ? 'UNREACHABLE' : 'OFFLINE',
      label: dutyStatus === 'ON_DUTY' ? 'Unavailable · Offline / Unreachable' : 'Offline · Location Unavailable',
      statusReason:
        dutyStatus === 'ON_DUTY'
          ? 'On duty, but rider phone is offline, force-stopped, or heartbeat timed out.'
          : 'Rider phone offline, force-stopped, or app closed (last seen recorded if available).',
      gpsAgeSeconds,
      heartbeatAgeSeconds,
      isUpdating: false,
      locationAvailable: false,
      uninstallSuspected,
    };
  }

  if (gpsPerm === 'DENIED' || gpsPerm === 'UNSUPPORTED') {
    return {
      color: 'YELLOW',
      deviceStatus: 'DELAYED',
      label: gpsPerm === 'UNSUPPORTED' ? 'Location Unavailable (Unsupported)' : 'Location Unavailable (Permission Denied)',
      statusReason:
        gpsPerm === 'UNSUPPORTED'
          ? 'Rider browser/device does not support GPS geolocation.'
          : 'Rider app is online, but location permission was denied or revoked.',
      gpsAgeSeconds,
      heartbeatAgeSeconds,
      isUpdating: false,
      locationAvailable: false,
      uninstallSuspected,
    };
  }

  if (dutyStatus === 'ON_DUTY') {
    if (!hasValidCoord || gpsAgeSeconds === null || gpsAgeSeconds > thresholds.delayedGpsSeconds) {
      return {
        color: 'YELLOW',
        deviceStatus: 'DELAYED',
        label: 'GPS Update Delayed',
        statusReason:
          gpsAgeSeconds === null
            ? 'Duty started; waiting for first valid GPS fix.'
            : `Last GPS fix was ${gpsAgeSeconds}s ago (threshold ${thresholds.delayedGpsSeconds}s).`,
        gpsAgeSeconds,
        heartbeatAgeSeconds,
        isUpdating: false,
        locationAvailable: Boolean(hasValidCoord),
        uninstallSuspected,
      };
    }

    return {
      color: 'GREEN',
      deviceStatus: 'ONLINE',
      label: 'Online & Live',
      statusReason: 'Active duty with fresh live GPS updates.',
      gpsAgeSeconds,
      heartbeatAgeSeconds,
      isUpdating: true,
      locationAvailable: true,
      uninstallSuspected,
    };
  }

  // Off duty with active app heartbeat — location still updates whenever permission is granted
  if (hasValidCoord && gpsAgeSeconds !== null && gpsAgeSeconds <= thresholds.delayedGpsSeconds) {
    return {
      color: 'GREEN',
      deviceStatus: 'ONLINE',
      label: 'Online & Live (Off Duty)',
      statusReason: 'App is online with permission granted; live GPS active while Off Duty.',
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
      label: hasValidCoord ? 'Off Duty · GPS Delayed' : 'Off Duty · Acquiring GPS',
      statusReason:
        gpsAgeSeconds === null
          ? 'App is online (Off Duty) with GPS permission granted; waiting for GPS fix.'
          : `Off Duty GPS update delayed (${gpsAgeSeconds}s since last fix).`,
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
    label: 'Location Setup Pending',
    statusReason: 'App is online, awaiting rider location permission setup.',
    gpsAgeSeconds,
    heartbeatAgeSeconds,
    isUpdating: false,
    locationAvailable: Boolean(hasValidCoord),
    uninstallSuspected,
  };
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
