import type { EngineContext } from './riderAccountService.ts';
import {
  DEFAULT_TRACKING_THRESHOLDS,
  buildTrackingAlertKey,
  classifyRiderTrackingStatus,
  detectStoppedLocations,
  filterLiveRiders,
  formatDubaiDateKey,
  formatDubaiTimestamp,
  isDuplicateHistoryPoint,
  isPushTokenRevokedOrInvalid,
  parseTrackingTimestampMs,
  pruneLocationHistoryByRetention,
  sanitizeCoordinates,
  summarizeRoutePoints,
  validateServerTrackingTimestamp,
  type GeoPointInput,
  type LiveTrackingFilterMode,
  type TrackingThresholds,
} from '../utils/riderTracking.ts';

export interface TrackingEngineContext extends EngineContext {
  getActiveBikeForRider: (db: Record<string, any>, riderId: string) => Record<string, any> | null;
}

const isNotDeleted = (r: Record<string, unknown> | undefined | null): boolean =>
  Boolean(r) && String(r?.Is_Deleted || '').trim().toUpperCase() !== 'TRUE';

export function ensureTrackingTables(db: Record<string, any>): void {
  if (!Array.isArray(db.Rider_Live_Locations)) db.Rider_Live_Locations = [];
  if (!Array.isArray(db.Rider_Location_History)) db.Rider_Location_History = [];
  if (!Array.isArray(db.Rider_Device_Status)) db.Rider_Device_Status = [];
  if (!Array.isArray(db.Rider_Tracking_Alerts)) db.Rider_Tracking_Alerts = [];
}

function getSettingNumber(db: Record<string, any>, key: string, fallback: number, min: number, max: number): number {
  const row = (db.Settings || []).find((s: Record<string, unknown>) => String(s.SettingKey || '') === key);
  const raw = Number(row?.SettingValue);
  if (!Number.isFinite(raw)) return fallback;
  return Math.max(min, Math.min(max, Math.round(raw)));
}

function upsertSetting(db: Record<string, any>, key: string, value: string, description: string): void {
  if (!Array.isArray(db.Settings)) db.Settings = [];
  const idx = db.Settings.findIndex((s: Record<string, unknown>) => String(s.SettingKey || '') === key);
  if (idx >= 0) {
    db.Settings[idx] = { ...db.Settings[idx], SettingValue: value, Description: description };
  } else {
    db.Settings.push({ SettingKey: key, SettingValue: value, Description: description });
  }
}

export function getTrackingThresholds(db: Record<string, any>): Required<TrackingThresholds> {
  return {
    delayedGpsSeconds: getSettingNumber(
      db,
      'TRACKING_DELAYED_GPS_SECONDS',
      DEFAULT_TRACKING_THRESHOLDS.delayedGpsSeconds,
      30,
      3600
    ),
    offlineHeartbeatSeconds: getSettingNumber(
      db,
      'TRACKING_OFFLINE_HEARTBEAT_SECONDS',
      DEFAULT_TRACKING_THRESHOLDS.offlineHeartbeatSeconds,
      60,
      7200
    ),
    retentionDays: getSettingNumber(
      db,
      'TRACKING_RETENTION_DAYS',
      DEFAULT_TRACKING_THRESHOLDS.retentionDays,
      1,
      365
    ),
    movingIntervalSeconds: getSettingNumber(
      db,
      'TRACKING_MOVING_INTERVAL_SECONDS',
      DEFAULT_TRACKING_THRESHOLDS.movingIntervalSeconds,
      10,
      120
    ),
    stationaryIntervalSeconds: getSettingNumber(
      db,
      'TRACKING_STATIONARY_INTERVAL_SECONDS',
      DEFAULT_TRACKING_THRESHOLDS.stationaryIntervalSeconds,
      30,
      600
    ),
    stopRadiusMeters: getSettingNumber(
      db,
      'TRACKING_STOP_RADIUS_METERS',
      DEFAULT_TRACKING_THRESHOLDS.stopRadiusMeters,
      10,
      250
    ),
    minStopMinutes: getSettingNumber(
      db,
      'TRACKING_MIN_STOP_MINUTES',
      DEFAULT_TRACKING_THRESHOLDS.minStopMinutes,
      1,
      120
    ),
    maxAccuracyMeters: getSettingNumber(
      db,
      'TRACKING_MAX_ACCURACY_METERS',
      DEFAULT_TRACKING_THRESHOLDS.maxAccuracyMeters,
      10,
      500
    ),
  };
}

function findRiderBikeInfo(ctx: TrackingEngineContext, db: Record<string, any>, rider: Record<string, any>) {
  const riderId = String(rider.RiderID || '').trim().toUpperCase();
  const activeBike = ctx.getActiveBikeForRider(db, riderId);
  return {
    riderId,
    riderName: String(rider.FullName || riderId).trim(),
    mobile: String(rider.Mobile || rider.Company_Number || rider.Personal_Number || '').trim(),
    bikeId: String(activeBike?.BikeID || '').trim(),
    bikeNumber: String(activeBike?.RegistrationNumber || rider.BikeNumber || '').trim(),
    activeBike,
  };
}

function getOrCreateLiveRow(db: Record<string, any>, riderId: string): Record<string, any> {
  const target = riderId.toUpperCase();
  let row = db.Rider_Live_Locations.find(
    (r: Record<string, unknown>) => String(r.Rider_ID || '').trim().toUpperCase() === target
  );
  if (!row) {
    row = {
      Rider_ID: target,
      Rider_Name: '',
      Bike_ID: '',
      Bike_Number: '',
      Mobile_Number: '',
      Latitude: '',
      Longitude: '',
      Accuracy_M: '',
      Speed: 0,
      Heading: '',
      Duty_Status: 'OFF_DUTY',
      Duty_Started_At: '',
      Location_Timestamp: '',
      Device_Status: 'OFFLINE',
      Last_Heartbeat: '',
      Tracking_Mode: 'BALANCED',
      Pending_Offline_Count: 0,
      Status_Reason: '',
      Updated_At: '',
    };
    db.Rider_Live_Locations.push(row);
  }
  return row;
}

function getOrCreateDeviceRow(db: Record<string, any>, riderId: string): Record<string, any> {
  const target = riderId.toUpperCase();
  let row = db.Rider_Device_Status.find(
    (r: Record<string, unknown>) => String(r.Rider_ID || '').trim().toUpperCase() === target
  );
  if (!row) {
    row = {
      Rider_ID: target,
      Rider_Name: '',
      Bike_Number: '',
      Device_ID: '',
      Device_Platform: 'WEB',
      App_Version: 'PWA-1.0',
      Push_Token_Status: 'UNKNOWN',
      GPS_Permission_Status: 'UNKNOWN',
      Wake_Lock_Supported: 'FALSE',
      Background_Mode: 'INACTIVE',
      Online_Status: 'OFFLINE',
      Device_Status: 'OFFLINE',
      Duty_Status: 'OFF_DUTY',
      Last_GPS_Update: '',
      Last_Heartbeat: '',
      Offline_Queue_Count: 0,
      Last_Error_Message: '',
      Uninstall_Suspected: 'FALSE',
      Status_Reason: '',
      Updated_At: '',
    };
    db.Rider_Device_Status.push(row);
  }
  return row;
}

function createOrKeepAlert(
  db: Record<string, any>,
  generateId: (prefix: string) => string,
  addNotification: EngineContext['addNotification'],
  params: {
    alertType: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    riderId: string;
    riderName: string;
    bikeNumber: string;
    message: string;
    scopeToken: string;
    nowStr: string;
    notifyRider?: boolean;
  }
): Record<string, any> | null {
  ensureTrackingTables(db);
  const alertKey = buildTrackingAlertKey(params.alertType, params.riderId, params.scopeToken);
  const existing = db.Rider_Tracking_Alerts.find(
    (a: Record<string, unknown>) =>
      String(a.Alert_Key || '') === alertKey &&
      String(a.Alert_Status || '').toUpperCase() !== 'RESOLVED'
  );
  if (existing) {
    existing.Message = params.message;
    existing.Updated_At = params.nowStr;
    return null;
  }

  const row = {
    Alert_ID: generateId('TRKA'),
    Alert_Key: alertKey,
    Alert_Type: params.alertType,
    Severity: params.severity,
    Rider_ID: params.riderId,
    Rider_Name: params.riderName,
    Bike_Number: params.bikeNumber,
    Message: params.message,
    Alert_Status: 'OPEN',
    Acknowledged_By: '',
    Acknowledged_At: '',
    Resolved_At: '',
    Created_At: params.nowStr,
    Updated_At: params.nowStr,
  };
  db.Rider_Tracking_Alerts.push(row);
  if (params.notifyRider) {
    addNotification(
      db,
      params.riderId,
      'GPS Tracking Alert',
      params.message,
      'TRACKING_ALERT',
      `TRK_${alertKey}`
    );
  }
  return row;
}

function resolveAlertsForRider(
  db: Record<string, any>,
  riderId: string,
  alertTypes: string[],
  nowStr: string
): number {
  ensureTrackingTables(db);
  const target = riderId.toUpperCase();
  const typeSet = new Set(alertTypes.map((t) => t.toUpperCase()));
  let resolved = 0;
  for (const a of db.Rider_Tracking_Alerts) {
    if (
      String(a.Rider_ID || '').trim().toUpperCase() === target &&
      typeSet.has(String(a.Alert_Type || '').trim().toUpperCase()) &&
      String(a.Alert_Status || '').trim().toUpperCase() !== 'RESOLVED'
    ) {
      a.Alert_Status = 'RESOLVED';
      a.Resolved_At = nowStr;
      a.Updated_At = nowStr;
      resolved += 1;
    }
  }
  return resolved;
}

function appendHistoryPoint(
  db: Record<string, any>,
  generateId: (prefix: string) => string,
  params: {
    riderId: string;
    bikeNumber: string;
    latitude: number;
    longitude: number;
    accuracyM: number | null;
    speedKmh: number;
    heading: number | null;
    dutyStatus: string;
    timestamp: string;
    timestampMs?: number;
    pointType: string;
    createdAt: string;
  }
): { added: boolean; row?: Record<string, any> } {
  const tsMs = params.timestampMs ?? parseTrackingTimestampMs(params.timestamp) ?? Date.now();
  const dup = isDuplicateHistoryPoint(db.Rider_Location_History, {
    riderId: params.riderId,
    latitude: params.latitude,
    longitude: params.longitude,
    timestampMs: tsMs,
    timestampStr: params.timestamp,
  });
  if (dup) return { added: false };

  const row = {
    History_ID: generateId('TRKH'),
    Rider_ID: params.riderId,
    Bike_Number: params.bikeNumber,
    Latitude: params.latitude,
    Longitude: params.longitude,
    Accuracy_M: params.accuracyM ?? '',
    Speed: params.speedKmh,
    Heading: params.heading ?? '',
    Duty_Status: params.dutyStatus,
    Location_Timestamp: params.timestamp,
    Date_Key: formatDubaiDateKey(params.timestamp),
    Point_Type: params.pointType,
    Created_At: params.createdAt,
  };
  db.Rider_Location_History.push(row);
  return { added: true, row };
}

function syncClassificationIntoRows(
  liveRow: Record<string, any>,
  deviceRow: Record<string, any>,
  nowMs: number,
  thresholds: TrackingThresholds
) {
  const cls = classifyRiderTrackingStatus(liveRow, deviceRow, nowMs, thresholds);
  liveRow.Device_Status = cls.deviceStatus;
  liveRow.Status_Reason = cls.statusReason;
  deviceRow.Device_Status = cls.deviceStatus;
  deviceRow.Status_Reason = cls.statusReason;
  deviceRow.Uninstall_Suspected = cls.uninstallSuspected ? 'TRUE' : 'FALSE';
  return cls;
}

export function runTrackingHealthSweep(
  db: Record<string, any>,
  nowMs = Date.now(),
  generateId: (prefix: string) => string,
  addNotification: EngineContext['addNotification']
): {
  changed: boolean;
  alertsCreated: number;
  prunedHistoryCount: number;
} {
  ensureTrackingTables(db);
  const thresholds = getTrackingThresholds(db);
  const nowStr = formatDubaiTimestamp(nowMs);
  const todayKey = formatDubaiDateKey(nowMs);
  let changed = false;
  let alertsCreated = 0;

  const beforeLen = db.Rider_Location_History.length;
  const pruned = pruneLocationHistoryByRetention(db.Rider_Location_History, thresholds.retentionDays, nowMs);
  const prunedHistoryCount = beforeLen - pruned.length;
  if (prunedHistoryCount > 0) {
    db.Rider_Location_History = pruned;
    changed = true;
  }

  const riderMap = new Map<string, Record<string, any>>();
  for (const r of db.Riders || []) {
    if (!isNotDeleted(r)) continue;
    const id = String(r.RiderID || '').trim().toUpperCase();
    if (id) riderMap.set(id, r);
  }

  for (const liveRow of db.Rider_Live_Locations) {
    const riderId = String(liveRow.Rider_ID || '').trim().toUpperCase();
    if (!riderId) continue;
    const deviceRow = db.Rider_Device_Status.find(
      (d: Record<string, unknown>) => String(d.Rider_ID || '').trim().toUpperCase() === riderId
    ) || getOrCreateDeviceRow(db, riderId);

    const rider = riderMap.get(riderId);
    const riderName = String(liveRow.Rider_Name || rider?.FullName || riderId).trim();
    const bikeNumber = String(liveRow.Bike_Number || rider?.BikeNumber || '').trim();
    const dutyStatus = String(liveRow.Duty_Status || deviceRow.Duty_Status || 'OFF_DUTY').toUpperCase();

    const prevStatus = String(deviceRow.Device_Status || '');
    const cls = syncClassificationIntoRows(liveRow, deviceRow, nowMs, thresholds);
    if (prevStatus !== cls.deviceStatus) {
      changed = true;
    }

    if (cls.deviceStatus === 'MAYBE_UNINSTALLED') {
      const created = createOrKeepAlert(db, generateId, addNotification, {
        alertType: 'POSSIBLE_UNINSTALL',
        severity: 'CRITICAL',
        riderId,
        riderName,
        bikeNumber,
        message: `${riderName} (${riderId}) push token was revoked/invalidated (${deviceRow.Push_Token_Status}) and heartbeat is offline.`,
        scopeToken: todayKey,
        nowStr,
      });
      if (created) {
        alertsCreated += 1;
        changed = true;
      }
    } else if (dutyStatus === 'ON_DUTY' && (cls.deviceStatus === 'UNREACHABLE' || cls.deviceStatus === 'OFFLINE')) {
      const created = createOrKeepAlert(db, generateId, addNotification, {
        alertType: 'OFFLINE_TIMEOUT',
        severity: 'HIGH',
        riderId,
        riderName,
        bikeNumber,
        message: `${riderName} (${riderId}) is ON_DUTY but app heartbeat timed out (${cls.heartbeatAgeSeconds ?? 'N/A'}s).`,
        scopeToken: todayKey,
        nowStr,
      });
      if (created) {
        alertsCreated += 1;
        changed = true;
      }
    } else if (
      String(deviceRow.GPS_Permission_Status || '').toUpperCase() === 'DENIED' &&
      (dutyStatus === 'ON_DUTY' || String(deviceRow.Online_Status || '').toUpperCase() === 'ONLINE')
    ) {
      const created = createOrKeepAlert(db, generateId, addNotification, {
        alertType: 'GPS_DISABLED',
        severity: dutyStatus === 'ON_DUTY' ? 'HIGH' : 'MEDIUM',
        riderId,
        riderName,
        bikeNumber,
        message: `${riderName} (${riderId}) GPS location permission is denied (${dutyStatus}).`,
        scopeToken: todayKey,
        nowStr,
        notifyRider: true,
      });
      if (created) {
        alertsCreated += 1;
        changed = true;
      }
    } else if (dutyStatus === 'ON_DUTY' && cls.deviceStatus === 'DELAYED' && cls.gpsAgeSeconds !== null) {
      const created = createOrKeepAlert(db, generateId, addNotification, {
        alertType: 'GPS_DELAYED',
        severity: 'MEDIUM',
        riderId,
        riderName,
        bikeNumber,
        message: `${riderName} (${riderId}) GPS update delayed (${cls.gpsAgeSeconds}s since last fix).`,
        scopeToken: todayKey,
        nowStr,
      });
      if (created) {
        alertsCreated += 1;
        changed = true;
      }
    }
  }

  return { changed, alertsCreated, prunedHistoryCount };
}

export async function handleTrackingAction(
  ctx: TrackingEngineContext,
  action: string,
  payload: Record<string, any>
): Promise<any | null> {
  const token = payload?.token;

  switch (action) {
    case 'riderStartDuty': {
      return ctx.withLock(() => {
        const db = ctx.loadDb();
        ensureTrackingTables(db);
        const { rider } = ctx.requireRider(db, token);
        const info = findRiderBikeInfo(ctx, db, rider);
        const nowStr = ctx.nowDubai();
        const nowMs = Date.now();
        const thresholds = getTrackingThresholds(db);

        const liveRow = getOrCreateLiveRow(db, info.riderId);
        const deviceRow = getOrCreateDeviceRow(db, info.riderId);

        liveRow.Rider_Name = info.riderName;
        liveRow.Bike_ID = info.bikeId;
        liveRow.Bike_Number = info.bikeNumber;
        liveRow.Mobile_Number = info.mobile;
        liveRow.Duty_Status = 'ON_DUTY';
        liveRow.Duty_Started_At = nowStr;
        liveRow.Last_Heartbeat = nowStr;
        liveRow.Tracking_Mode = String(payload?.trackingMode || liveRow.Tracking_Mode || 'BALANCED').toUpperCase();
        liveRow.Updated_At = nowStr;

        deviceRow.Rider_Name = info.riderName;
        deviceRow.Bike_Number = info.bikeNumber;
        deviceRow.Device_ID = String(payload?.deviceId || deviceRow.Device_ID || '').trim();
        deviceRow.Device_Platform = String(payload?.platform || deviceRow.Device_Platform || 'WEB').trim();
        deviceRow.App_Version = String(payload?.appVersion || deviceRow.App_Version || 'PWA-1.0').trim();
        deviceRow.GPS_Permission_Status = String(payload?.gpsPermission || deviceRow.GPS_Permission_Status || 'PROMPT').toUpperCase();
        deviceRow.Push_Token_Status = String(payload?.pushTokenStatus || deviceRow.Push_Token_Status || 'UNKNOWN').toUpperCase();
        deviceRow.Wake_Lock_Supported = payload?.wakeLockSupported ? 'TRUE' : String(deviceRow.Wake_Lock_Supported || 'FALSE');
        deviceRow.Background_Mode = String(payload?.backgroundMode || 'FOREGROUND_AND_WAKE_LOCK').toUpperCase();
        deviceRow.Online_Status = 'ONLINE';
        deviceRow.Duty_Status = 'ON_DUTY';
        deviceRow.Last_Heartbeat = nowStr;
        deviceRow.Last_Error_Message = '';
        deviceRow.Updated_At = nowStr;

        if (payload?.latitude !== undefined && payload?.longitude !== undefined) {
          const coord = sanitizeCoordinates({
            latitude: payload.latitude,
            longitude: payload.longitude,
            accuracy: payload.accuracy,
            speed: payload.speed,
            speedUnit: payload.speedUnit === 'kmh' ? 'kmh' : 'mps',
            heading: payload.heading,
          });
          const tsCheck = validateServerTrackingTimestamp(payload?.timestamp, nowMs, 120_000, thresholds.retentionDays * 86_400_000);
          if (coord.ok && tsCheck.ok) {
            const existingLiveMs = parseTrackingTimestampMs(liveRow.Location_Timestamp) ?? 0;
            if (tsCheck.ms >= existingLiveMs) {
              liveRow.Latitude = coord.latitude;
              liveRow.Longitude = coord.longitude;
              liveRow.Accuracy_M = coord.accuracyM ?? '';
              liveRow.Speed = coord.speedKmh;
              liveRow.Heading = coord.heading ?? '';
              liveRow.Location_Timestamp = tsCheck.timestamp;
              deviceRow.Last_GPS_Update = tsCheck.timestamp;
            }
            appendHistoryPoint(db, ctx.generateId, {
              riderId: info.riderId,
              bikeNumber: info.bikeNumber,
              latitude: coord.latitude,
              longitude: coord.longitude,
              accuracyM: coord.accuracyM,
              speedKmh: coord.speedKmh,
              heading: coord.heading,
              dutyStatus: 'ON_DUTY',
              timestamp: tsCheck.timestamp,
              timestampMs: tsCheck.ms,
              pointType: 'DUTY_START',
              createdAt: nowStr,
            });
          }
        }

        if (deviceRow.GPS_Permission_Status === 'DENIED') {
          createOrKeepAlert(db, ctx.generateId, ctx.addNotification, {
            alertType: 'GPS_DISABLED',
            severity: 'HIGH',
            riderId: info.riderId,
            riderName: info.riderName,
            bikeNumber: info.bikeNumber,
            message: `${info.riderName} (${info.riderId}) started duty with GPS location permission denied.`,
            scopeToken: formatDubaiDateKey(nowMs),
            nowStr,
            notifyRider: true,
          });
        } else {
          resolveAlertsForRider(db, info.riderId, ['OFFLINE_TIMEOUT', 'POSSIBLE_UNINSTALL'], nowStr);
        }

        const classification = syncClassificationIntoRows(liveRow, deviceRow, nowMs, thresholds);
        ctx.logActivity(db, 'RIDER', info.riderId, 'RIDER_START_DUTY', `Duty started on bike ${info.bikeNumber || 'unassigned'}.`);
        ctx.saveDb(db);

        return ctx.ok('Duty started and live GPS tracking enabled.', {
          dutyStatus: 'ON_DUTY',
          liveLocation: liveRow,
          deviceStatus: deviceRow,
          classification,
        });
      });
    }

    case 'riderEndDuty': {
      return ctx.withLock(() => {
        const db = ctx.loadDb();
        ensureTrackingTables(db);
        const { rider } = ctx.requireRider(db, token);
        const info = findRiderBikeInfo(ctx, db, rider);
        const nowStr = ctx.nowDubai();
        const nowMs = Date.now();
        const thresholds = getTrackingThresholds(db);

        const liveRow = getOrCreateLiveRow(db, info.riderId);
        const deviceRow = getOrCreateDeviceRow(db, info.riderId);

        if (payload?.latitude !== undefined && payload?.longitude !== undefined) {
          const coord = sanitizeCoordinates({
            latitude: payload.latitude,
            longitude: payload.longitude,
            accuracy: payload.accuracy,
            speed: 0,
            speedUnit: 'kmh',
            heading: payload.heading,
          });
          const tsCheck = validateServerTrackingTimestamp(payload?.timestamp, nowMs, 120_000, thresholds.retentionDays * 86_400_000);
          if (coord.ok && tsCheck.ok) {
            const existingLiveMs = parseTrackingTimestampMs(liveRow.Location_Timestamp) ?? 0;
            if (tsCheck.ms >= existingLiveMs) {
              liveRow.Latitude = coord.latitude;
              liveRow.Longitude = coord.longitude;
              liveRow.Accuracy_M = coord.accuracyM ?? '';
              liveRow.Location_Timestamp = tsCheck.timestamp;
              deviceRow.Last_GPS_Update = tsCheck.timestamp;
            }
            appendHistoryPoint(db, ctx.generateId, {
              riderId: info.riderId,
              bikeNumber: info.bikeNumber,
              latitude: coord.latitude,
              longitude: coord.longitude,
              accuracyM: coord.accuracyM,
              speedKmh: 0,
              heading: coord.heading,
              dutyStatus: 'OFF_DUTY',
              timestamp: tsCheck.timestamp,
              timestampMs: tsCheck.ms,
              pointType: 'DUTY_END',
              createdAt: nowStr,
            });
          }
        }

        const effectivePerm = String(payload?.gpsPermission || deviceRow.GPS_Permission_Status || 'UNKNOWN').toUpperCase();
        liveRow.Rider_Name = info.riderName;
        liveRow.Bike_ID = info.bikeId;
        liveRow.Bike_Number = info.bikeNumber;
        liveRow.Mobile_Number = info.mobile;
        liveRow.Speed = 0;
        liveRow.Duty_Status = 'OFF_DUTY';
        liveRow.Last_Heartbeat = nowStr;
        liveRow.Updated_At = nowStr;

        deviceRow.Rider_Name = info.riderName;
        deviceRow.Bike_Number = info.bikeNumber;
        deviceRow.Duty_Status = 'OFF_DUTY';
        deviceRow.GPS_Permission_Status = effectivePerm;
        deviceRow.Background_Mode = String(
          payload?.backgroundMode ||
            (effectivePerm === 'GRANTED' ? 'BACKGROUND_OFF_DUTY_WATCH' : 'PERMISSION_PENDING')
        ).toUpperCase();
        deviceRow.Last_Heartbeat = nowStr;
        deviceRow.Online_Status = 'ONLINE';
        deviceRow.Updated_At = nowStr;

        resolveAlertsForRider(db, info.riderId, ['GPS_DELAYED', 'OFFLINE_TIMEOUT'], nowStr);
        const classification = syncClassificationIntoRows(liveRow, deviceRow, nowMs, thresholds);
        ctx.logActivity(
          db,
          'RIDER',
          info.riderId,
          'RIDER_END_DUTY',
          'Duty ended; location sharing remains decoupled based on permission.'
        );
        ctx.saveDb(db);

        return ctx.ok('Duty ended; location status remains active while permission is granted.', {
          dutyStatus: 'OFF_DUTY',
          liveLocation: liveRow,
          deviceStatus: deviceRow,
          classification,
        });
      });
    }

    case 'riderUpdateLiveLocation': {
      return ctx.withLock(() => {
        const db = ctx.loadDb();
        ensureTrackingTables(db);
        const { rider } = ctx.requireRider(db, token);
        const info = findRiderBikeInfo(ctx, db, rider);
        const coord = sanitizeCoordinates({
          latitude: payload?.latitude,
          longitude: payload?.longitude,
          accuracy: payload?.accuracy,
          speed: payload?.speed,
          speedUnit: payload?.speedUnit === 'kmh' ? 'kmh' : 'mps',
          heading: payload?.heading,
        });
        if (!coord.ok) {
          return ctx.err(coord.error || 'Invalid GPS coordinates.');
        }

        const nowStr = ctx.nowDubai();
        const nowMs = Date.now();
        const thresholds = getTrackingThresholds(db);
        const tsCheck = validateServerTrackingTimestamp(
          payload?.timestamp,
          nowMs,
          120_000,
          thresholds.retentionDays * 86_400_000
        );
        if (!tsCheck.ok) {
          return ctx.err(tsCheck.error || 'Invalid location timestamp.');
        }

        const liveRow = getOrCreateLiveRow(db, info.riderId);
        const deviceRow = getOrCreateDeviceRow(db, info.riderId);

        const rawDuty = String(payload?.dutyStatus ?? liveRow.Duty_Status ?? deviceRow.Duty_Status ?? 'OFF_DUTY')
          .trim()
          .toUpperCase();
        const dutyStatus = rawDuty === 'ON_DUTY' ? 'ON_DUTY' : 'OFF_DUTY';
        const existingLiveMs = parseTrackingTimestampMs(liveRow.Location_Timestamp) ?? 0;

        liveRow.Rider_Name = info.riderName;
        liveRow.Bike_ID = info.bikeId;
        liveRow.Bike_Number = info.bikeNumber;
        liveRow.Mobile_Number = info.mobile;
        liveRow.Duty_Status = dutyStatus;
        liveRow.Last_Heartbeat = nowStr;
        liveRow.Pending_Offline_Count = Number(payload?.pendingOfflineCount || 0);
        liveRow.Updated_At = nowStr;

        if (tsCheck.ms >= existingLiveMs) {
          liveRow.Latitude = coord.latitude;
          liveRow.Longitude = coord.longitude;
          liveRow.Accuracy_M = coord.accuracyM ?? '';
          liveRow.Speed = coord.speedKmh;
          liveRow.Heading = coord.heading ?? '';
          liveRow.Location_Timestamp = tsCheck.timestamp;
          deviceRow.Last_GPS_Update = tsCheck.timestamp;
        }

        deviceRow.Rider_Name = info.riderName;
        deviceRow.Bike_Number = info.bikeNumber;
        deviceRow.GPS_Permission_Status = 'GRANTED';
        deviceRow.Online_Status = 'ONLINE';
        deviceRow.Duty_Status = dutyStatus;
        deviceRow.Last_Heartbeat = nowStr;
        deviceRow.Offline_Queue_Count = Number(payload?.pendingOfflineCount || 0);
        if (payload?.backgroundMode) deviceRow.Background_Mode = String(payload.backgroundMode).toUpperCase();
        if (payload?.platform) deviceRow.Device_Platform = String(payload.platform);
        deviceRow.Last_Error_Message = '';
        deviceRow.Updated_At = nowStr;

        const histRes = appendHistoryPoint(db, ctx.generateId, {
          riderId: info.riderId,
          bikeNumber: info.bikeNumber,
          latitude: coord.latitude,
          longitude: coord.longitude,
          accuracyM: coord.accuracyM,
          speedKmh: coord.speedKmh,
          heading: coord.heading,
          dutyStatus,
          timestamp: tsCheck.timestamp,
          timestampMs: tsCheck.ms,
          pointType: String(payload?.pointType || 'TRACK').toUpperCase(),
          createdAt: nowStr,
        });

        const resolvedCount = resolveAlertsForRider(
          db,
          info.riderId,
          ['GPS_DISABLED', 'GPS_PERMISSION_REVOKED', 'GPS_DELAYED', 'NETWORK_UNAVAILABLE', 'OFFLINE_TIMEOUT', 'POSSIBLE_UNINSTALL'],
          nowStr
        );
        if (resolvedCount > 0) {
          createOrKeepAlert(db, ctx.generateId, ctx.addNotification, {
            alertType: 'LOCATION_SHARING_RESTORED',
            severity: 'LOW',
            riderId: info.riderId,
            riderName: info.riderName,
            bikeNumber: info.bikeNumber,
            message: `${info.riderName} (${info.riderId}) location sharing resumed with valid GPS update.`,
            scopeToken: `${formatDubaiDateKey(nowMs)}:${tsCheck.timestamp.slice(11, 16)}`,
            nowStr,
          });
        }
        const classification = syncClassificationIntoRows(liveRow, deviceRow, nowMs, thresholds);
        ctx.saveDb(db);

        return ctx.ok('Live location updated.', {
          liveLocation: liveRow,
          deviceStatus: deviceRow,
          classification,
          thresholds,
          historyAdded: histRes.added,
        });
      });
    }

    case 'riderCompleteTrackingSetup': {
      return ctx.withLock(() => {
        const db = ctx.loadDb();
        ensureTrackingTables(db);
        const { rider } = ctx.requireRider(db, token);
        const info = findRiderBikeInfo(ctx, db, rider);
        const nowStr = ctx.nowDubai();
        const nowMs = Date.now();
        const thresholds = getTrackingThresholds(db);

        const liveRow = getOrCreateLiveRow(db, info.riderId);
        const deviceRow = getOrCreateDeviceRow(db, info.riderId);
        const gpsPerm = String(payload?.gpsPermission || 'GRANTED').trim().toUpperCase();
        const backgroundPerm = String(payload?.backgroundPermission || gpsPerm).trim().toUpperCase();

        liveRow.Rider_Name = info.riderName;
        liveRow.Bike_ID = info.bikeId;
        liveRow.Bike_Number = info.bikeNumber;
        liveRow.Mobile_Number = info.mobile;
        liveRow.Last_Heartbeat = nowStr;
        liveRow.Tracking_Mode = String(payload?.trackingMode || 'AUTOMATIC').toUpperCase();
        liveRow.Updated_At = nowStr;

        deviceRow.Rider_Name = info.riderName;
        deviceRow.Bike_Number = info.bikeNumber;
        deviceRow.Device_Platform = String(payload?.platform || deviceRow.Device_Platform || 'WEB').trim();
        deviceRow.GPS_Permission_Status = gpsPerm;
        deviceRow.Background_Mode =
          gpsPerm === 'GRANTED' ? `AUTO_BACKGROUND_${backgroundPerm}` : 'PERMISSION_PENDING';
        deviceRow.Online_Status = 'ONLINE';
        deviceRow.Last_Heartbeat = nowStr;
        deviceRow.Updated_At = nowStr;

        if (payload?.latitude !== undefined && payload?.longitude !== undefined) {
          const coord = sanitizeCoordinates({
            latitude: payload.latitude,
            longitude: payload.longitude,
            accuracy: payload.accuracy,
            speed: payload.speed,
            speedUnit: payload.speedUnit === 'kmh' ? 'kmh' : 'mps',
            heading: payload.heading,
          });
          const tsCheck = validateServerTrackingTimestamp(payload?.timestamp, nowMs, 120_000, thresholds.retentionDays * 86_400_000);
          if (coord.ok && tsCheck.ok) {
            liveRow.Latitude = coord.latitude;
            liveRow.Longitude = coord.longitude;
            liveRow.Accuracy_M = coord.accuracyM ?? '';
            liveRow.Speed = coord.speedKmh;
            liveRow.Heading = coord.heading ?? '';
            liveRow.Location_Timestamp = tsCheck.timestamp;
            deviceRow.Last_GPS_Update = tsCheck.timestamp;
            appendHistoryPoint(db, ctx.generateId, {
              riderId: info.riderId,
              bikeNumber: info.bikeNumber,
              latitude: coord.latitude,
              longitude: coord.longitude,
              accuracyM: coord.accuracyM,
              speedKmh: coord.speedKmh,
              heading: coord.heading,
              dutyStatus: String(liveRow.Duty_Status || 'OFF_DUTY'),
              timestamp: tsCheck.timestamp,
              timestampMs: tsCheck.ms,
              pointType: 'INITIAL_SETUP',
              createdAt: nowStr,
            });
          }
        }

        if (gpsPerm === 'GRANTED') {
          resolveAlertsForRider(db, info.riderId, ['GPS_DISABLED', 'GPS_PERMISSION_REVOKED'], nowStr);
          createOrKeepAlert(db, ctx.generateId, ctx.addNotification, {
            alertType: 'TRACKING_SETUP_COMPLETED',
            severity: 'LOW',
            riderId: info.riderId,
            riderName: info.riderName,
            bikeNumber: info.bikeNumber,
            message: `${info.riderName} (${info.riderId}) completed one-time automatic GPS tracking setup.`,
            scopeToken: 'SETUP',
            nowStr,
          });
        } else if (gpsPerm === 'DENIED' || gpsPerm === 'REVOKED') {
          createOrKeepAlert(db, ctx.generateId, ctx.addNotification, {
            alertType: 'GPS_PERMISSION_REVOKED',
            severity: 'HIGH',
            riderId: info.riderId,
            riderName: info.riderName,
            bikeNumber: info.bikeNumber,
            message: `${info.riderName} (${info.riderId}) denied location permission during tracking setup.`,
            scopeToken: formatDubaiDateKey(nowMs),
            nowStr,
          });
        }

        const classification = syncClassificationIntoRows(liveRow, deviceRow, nowMs, thresholds);
        ctx.logActivity(db, 'RIDER', info.riderId, 'TRACKING_SETUP', `One-time GPS setup completed (permission=${gpsPerm}).`);
        ctx.saveDb(db);

        return ctx.ok('Automatic location tracking setup saved.', {
          liveLocation: liveRow,
          deviceStatus: deviceRow,
          classification,
          thresholds,
        });
      });
    }

    case 'riderBatchSyncLocations': {
      return ctx.withLock(() => {
        const db = ctx.loadDb();
        ensureTrackingTables(db);
        const { rider } = ctx.requireRider(db, token);
        const info = findRiderBikeInfo(ctx, db, rider);
        const rawPoints = Array.isArray(payload?.points) ? (payload.points as GeoPointInput[]) : [];
        if (rawPoints.length === 0) {
          return ctx.ok('No offline GPS points to synchronize.', { syncedCount: 0, skippedCount: 0 });
        }

        const nowStr = ctx.nowDubai();
        const nowMs = Date.now();
        const thresholds = getTrackingThresholds(db);
        const liveRow = getOrCreateLiveRow(db, info.riderId);
        const deviceRow = getOrCreateDeviceRow(db, info.riderId);
        const currentDuty = String(liveRow.Duty_Status || deviceRow.Duty_Status || 'OFF_DUTY').toUpperCase() === 'ON_DUTY'
          ? 'ON_DUTY'
          : 'OFF_DUTY';

        let syncedCount = 0;
        let skippedCount = 0;
        let latestPoint: {
          latitude: number;
          longitude: number;
          accuracyM: number | null;
          speedKmh: number;
          heading: number | null;
          timestamp: string;
          ms: number;
        } | null = null;

        for (const pt of rawPoints) {
          const coord = sanitizeCoordinates({
            latitude: pt.latitude,
            longitude: pt.longitude,
            accuracy: pt.accuracy,
            speed: pt.speedKmh ?? (pt as unknown as Record<string, unknown>).speed,
            speedUnit: 'kmh',
            heading: pt.heading,
          });
          const tsCheck = validateServerTrackingTimestamp(
            pt.timestamp,
            nowMs,
            120_000,
            thresholds.retentionDays * 86_400_000
          );
          if (!coord.ok || !tsCheck.ok) {
            skippedCount += 1;
            continue;
          }
          const res = appendHistoryPoint(db, ctx.generateId, {
            riderId: info.riderId,
            bikeNumber: info.bikeNumber,
            latitude: coord.latitude,
            longitude: coord.longitude,
            accuracyM: coord.accuracyM,
            speedKmh: coord.speedKmh,
            heading: coord.heading,
            dutyStatus: currentDuty,
            timestamp: tsCheck.timestamp,
            timestampMs: tsCheck.ms,
            pointType: pt.pointType || 'OFFLINE_SYNC',
            createdAt: nowStr,
          });
          if (res.added) syncedCount += 1;
          else skippedCount += 1;

          if (!latestPoint || tsCheck.ms >= latestPoint.ms) {
            latestPoint = {
              latitude: coord.latitude,
              longitude: coord.longitude,
              accuracyM: coord.accuracyM,
              speedKmh: coord.speedKmh,
              heading: coord.heading,
              timestamp: tsCheck.timestamp,
              ms: tsCheck.ms,
            };
          }
        }

        const existingMs = parseTrackingTimestampMs(liveRow.Location_Timestamp) ?? 0;
        if (latestPoint && latestPoint.ms >= existingMs) {
          liveRow.Rider_Name = info.riderName;
          liveRow.Bike_ID = info.bikeId;
          liveRow.Bike_Number = info.bikeNumber;
          liveRow.Mobile_Number = info.mobile;
          liveRow.Latitude = latestPoint.latitude;
          liveRow.Longitude = latestPoint.longitude;
          liveRow.Accuracy_M = latestPoint.accuracyM ?? '';
          liveRow.Speed = latestPoint.speedKmh;
          liveRow.Heading = latestPoint.heading ?? '';
          liveRow.Location_Timestamp = latestPoint.timestamp;
          deviceRow.Last_GPS_Update = latestPoint.timestamp;
        }

        liveRow.Pending_Offline_Count = 0;
        liveRow.Last_Heartbeat = nowStr;
        liveRow.Updated_At = nowStr;

        deviceRow.Rider_Name = info.riderName;
        deviceRow.Bike_Number = info.bikeNumber;
        deviceRow.Online_Status = 'ONLINE';
        deviceRow.Offline_Queue_Count = 0;
        deviceRow.Last_Heartbeat = nowStr;
        deviceRow.Updated_At = nowStr;

        resolveAlertsForRider(db, info.riderId, ['OFFLINE_TIMEOUT', 'GPS_DELAYED', 'POSSIBLE_UNINSTALL'], nowStr);
        const classification = syncClassificationIntoRows(liveRow, deviceRow, nowMs, thresholds);
        ctx.saveDb(db);

        return ctx.ok(`Synced ${syncedCount} offline GPS point(s).`, {
          syncedCount,
          skippedCount,
          liveLocation: liveRow,
          deviceStatus: deviceRow,
          classification,
        });
      });
    }

    case 'riderSendHeartbeat': {
      return ctx.withLock(() => {
        const db = ctx.loadDb();
        ensureTrackingTables(db);
        const { rider } = ctx.requireRider(db, token);
        const info = findRiderBikeInfo(ctx, db, rider);
        const nowStr = ctx.nowDubai();
        const nowMs = Date.now();
        const todayKey = formatDubaiDateKey(nowMs);
        const thresholds = getTrackingThresholds(db);

        const liveRow = getOrCreateLiveRow(db, info.riderId);
        const deviceRow = getOrCreateDeviceRow(db, info.riderId);

        const gpsPerm = String(payload?.gpsPermission || deviceRow.GPS_Permission_Status || 'UNKNOWN').toUpperCase();
        const pushStatus = String(payload?.pushTokenStatus || deviceRow.Push_Token_Status || 'UNKNOWN').toUpperCase();
        const dutyStatus = String(liveRow.Duty_Status || deviceRow.Duty_Status || 'OFF_DUTY').toUpperCase();

        liveRow.Rider_Name = info.riderName;
        liveRow.Bike_ID = info.bikeId;
        liveRow.Bike_Number = info.bikeNumber;
        liveRow.Mobile_Number = info.mobile;
        liveRow.Last_Heartbeat = nowStr;
        liveRow.Pending_Offline_Count = Number(payload?.pendingOfflineCount ?? liveRow.Pending_Offline_Count ?? 0);
        liveRow.Updated_At = nowStr;

        deviceRow.Rider_Name = info.riderName;
        deviceRow.Bike_Number = info.bikeNumber;
        if (payload?.deviceId) deviceRow.Device_ID = String(payload.deviceId);
        if (payload?.platform) deviceRow.Device_Platform = String(payload.platform);
        if (payload?.appVersion) deviceRow.App_Version = String(payload.appVersion);
        deviceRow.GPS_Permission_Status = gpsPerm;
        deviceRow.Push_Token_Status = pushStatus;
        if (payload?.wakeLockSupported !== undefined) {
          deviceRow.Wake_Lock_Supported = payload.wakeLockSupported ? 'TRUE' : 'FALSE';
        }
        if (payload?.backgroundMode) deviceRow.Background_Mode = String(payload.backgroundMode).toUpperCase();
        deviceRow.Online_Status = isPushTokenRevokedOrInvalid(pushStatus) ? 'OFFLINE' : 'ONLINE';
        deviceRow.Duty_Status = dutyStatus;
        deviceRow.Last_Heartbeat = nowStr;
        deviceRow.Offline_Queue_Count = Number(payload?.pendingOfflineCount ?? deviceRow.Offline_Queue_Count ?? 0);
        deviceRow.Last_Error_Message = String(payload?.errorMessage || '').trim();
        deviceRow.Updated_At = nowStr;

        if (!isPushTokenRevokedOrInvalid(pushStatus)) {
          resolveAlertsForRider(db, info.riderId, ['OFFLINE_TIMEOUT', 'POSSIBLE_UNINSTALL'], nowStr);
        }
        const bgModeHb = String(payload?.backgroundMode || deviceRow.Background_Mode || '').toUpperCase();
        const errMsgHb = String(payload?.errorMessage || '').toUpperCase();
        if (gpsPerm === 'DENIED' || gpsPerm === 'REVOKED') {
          createOrKeepAlert(db, ctx.generateId, ctx.addNotification, {
            alertType: 'GPS_PERMISSION_REVOKED',
            severity: 'HIGH',
            riderId: info.riderId,
            riderName: info.riderName,
            bikeNumber: info.bikeNumber,
            message: `${info.riderName} (${info.riderId}) revoked GPS location permission.`,
            scopeToken: todayKey,
            nowStr,
            notifyRider: true,
          });
        } else if (
          gpsPerm === 'GPS_OFF' ||
          gpsPerm === 'DISABLED' ||
          bgModeHb === 'GPS_OFF' ||
          bgModeHb === 'GPS_DISABLED' ||
          errMsgHb.includes('GPS_DISABLED')
        ) {
          createOrKeepAlert(db, ctx.generateId, ctx.addNotification, {
            alertType: 'GPS_DISABLED',
            severity: 'HIGH',
            riderId: info.riderId,
            riderName: info.riderName,
            bikeNumber: info.bikeNumber,
            message: `${info.riderName} (${info.riderId}) turned off device GPS / location services.`,
            scopeToken: todayKey,
            nowStr,
            notifyRider: true,
          });
        } else if (bgModeHb === 'NETWORK_UNAVAILABLE' || errMsgHb.includes('NETWORK_UNAVAILABLE')) {
          createOrKeepAlert(db, ctx.generateId, ctx.addNotification, {
            alertType: 'NETWORK_UNAVAILABLE',
            severity: 'MEDIUM',
            riderId: info.riderId,
            riderName: info.riderName,
            bikeNumber: info.bikeNumber,
            message: `${info.riderName} (${info.riderId}) reported network unavailable; queuing GPS points locally.`,
            scopeToken: todayKey,
            nowStr,
          });
        } else if (gpsPerm === 'GRANTED') {
          const rec = resolveAlertsForRider(db, info.riderId, ['GPS_DISABLED', 'GPS_PERMISSION_REVOKED', 'NETWORK_UNAVAILABLE'], nowStr);
          if (rec > 0) {
            createOrKeepAlert(db, ctx.generateId, ctx.addNotification, {
              alertType: 'LOCATION_SHARING_RESTORED',
              severity: 'LOW',
              riderId: info.riderId,
              riderName: info.riderName,
              bikeNumber: info.bikeNumber,
              message: `${info.riderName} (${info.riderId}) restored GPS permission & location sharing.`,
              scopeToken: `${todayKey}:${nowStr.slice(11, 16)}`,
              nowStr,
            });
          }
        }
        if (String(payload?.backgroundMode || '').toUpperCase() === 'NETWORK_UNAVAILABLE') {
          createOrKeepAlert(db, ctx.generateId, ctx.addNotification, {
            alertType: 'NETWORK_UNAVAILABLE',
            severity: 'MEDIUM',
            riderId: info.riderId,
            riderName: info.riderName,
            bikeNumber: info.bikeNumber,
            message: `${info.riderName} (${info.riderId}) internet connection unavailable — buffering GPS offline.`,
            scopeToken: todayKey,
            nowStr,
          });
        }

        const classification = syncClassificationIntoRows(liveRow, deviceRow, nowMs, thresholds);
        ctx.saveDb(db);

        return ctx.ok('Device heartbeat recorded.', {
          liveLocation: liveRow,
          deviceStatus: deviceRow,
          classification,
        });
      });
    }

    case 'riderGetMyTrackingState': {
      const db = ctx.loadDb();
      ensureTrackingTables(db);
      const { rider } = ctx.requireRider(db, token);
      const info = findRiderBikeInfo(ctx, db, rider);
      const thresholds = getTrackingThresholds(db);
      const todayKey = formatDubaiDateKey();

      const liveRow = db.Rider_Live_Locations.find(
        (r: Record<string, unknown>) => String(r.Rider_ID || '').trim().toUpperCase() === info.riderId
      ) || null;
      const deviceRow = db.Rider_Device_Status.find(
        (r: Record<string, unknown>) => String(r.Rider_ID || '').trim().toUpperCase() === info.riderId
      ) || null;

      const classification = classifyRiderTrackingStatus(liveRow, deviceRow, Date.now(), thresholds);
      const todayPoints = db.Rider_Location_History.filter(
        (h: Record<string, unknown>) =>
          String(h.Rider_ID || '').trim().toUpperCase() === info.riderId &&
          String(h.Date_Key || formatDubaiDateKey(h.Location_Timestamp)) === todayKey
      );
      const routeSummary = summarizeRoutePoints(todayPoints);

      return ctx.ok('Rider tracking state loaded.', {
        riderId: info.riderId,
        riderName: info.riderName,
        bikeId: info.bikeId,
        bikeNumber: info.bikeNumber,
        dutyStatus: String(liveRow?.Duty_Status || deviceRow?.Duty_Status || 'OFF_DUTY').toUpperCase(),
        liveLocation: liveRow,
        deviceStatus: deviceRow,
        classification,
        todayRouteSummary: routeSummary,
        thresholds,
      });
    }

    case 'adminGetLiveRiderTracking': {
      const db = ctx.loadDb();
      ensureTrackingTables(db);
      ctx.requireAdmin(db, token);
      const nowMs = Date.now();
      const thresholds = getTrackingThresholds(db);

      const liveByRider = new Map<string, Record<string, any>>();
      for (const l of db.Rider_Live_Locations) {
        const id = String(l.Rider_ID || '').trim().toUpperCase();
        if (id) liveByRider.set(id, l);
      }
      const devByRider = new Map<string, Record<string, any>>();
      for (const d of db.Rider_Device_Status) {
        const id = String(d.Rider_ID || '').trim().toUpperCase();
        if (id) devByRider.set(id, d);
      }

      const openAlertsByRider = new Map<string, number>();
      let openAlertsCount = 0;
      for (const a of db.Rider_Tracking_Alerts) {
        if (String(a.Alert_Status || '').toUpperCase() === 'OPEN') {
          openAlertsCount += 1;
          const id = String(a.Rider_ID || '').trim().toUpperCase();
          if (id) openAlertsByRider.set(id, (openAlertsByRider.get(id) || 0) + 1);
        }
      }

      const allItems = ((db.Riders || []) as Array<Record<string, any>>)
        .filter((r) => isNotDeleted(r) && String(r.Status || '').toUpperCase() !== 'REJECTED')
        .map((r) => {
          const info = findRiderBikeInfo(ctx, db, r);
          const liveRow = liveByRider.get(info.riderId) || null;
          const devRow = devByRider.get(info.riderId) || null;
          const classification = classifyRiderTrackingStatus(liveRow, devRow, nowMs, thresholds);
          const latNum = liveRow && liveRow.Latitude !== '' && liveRow.Latitude !== null ? Number(liveRow.Latitude) : null;
          const lngNum = liveRow && liveRow.Longitude !== '' && liveRow.Longitude !== null ? Number(liveRow.Longitude) : null;
          const hasValidLatLng =
            latNum !== null &&
            lngNum !== null &&
            Number.isFinite(latNum) &&
            Number.isFinite(lngNum) &&
            latNum >= -90 &&
            latNum <= 90 &&
            lngNum >= -180 &&
            lngNum <= 180 &&
            (Math.abs(latNum) > 0.00001 || Math.abs(lngNum) > 0.00001);
          const photoId = String(r.ProfilePhotoFileID || '').trim();
          const lastSeen = String(
            devRow?.Last_Heartbeat || liveRow?.Last_Heartbeat || liveRow?.Location_Timestamp || devRow?.Last_GPS_Update || liveRow?.Updated_At || ''
          );

          return {
            Rider_ID: info.riderId,
            Rider_Name: info.riderName,
            Approval_Status: String(r.Status || 'PENDING').trim().toUpperCase(),
            Account_Status: String(r.Account_Status || 'Active').trim(),
            Bike_ID: info.bikeId,
            Bike_Number: String(liveRow?.Bike_Number || info.bikeNumber || '').trim(),
            Bike_Brand: String(info.activeBike?.BikeBrand || r.BikeBrand || '').trim(),
            Mobile_Number: info.mobile,
            Company_Number: String(r.Company_Number || '').trim(),
            Personal_Number: String(r.Personal_Number || '').trim(),
            ProfilePhotoFileID: photoId,
            Profile_Photo_URL: photoId ? `/api/files/${encodeURIComponent(photoId)}` : '',
            Latitude: hasValidLatLng ? latNum : null,
            Longitude: hasValidLatLng ? lngNum : null,
            Accuracy_M: liveRow?.Accuracy_M ?? null,
            Speed: Number(liveRow?.Speed || 0),
            Heading: liveRow?.Heading ?? null,
            Duty_Status: String(liveRow?.Duty_Status || devRow?.Duty_Status || 'OFF_DUTY').toUpperCase(),
            Duty_Started_At: String(liveRow?.Duty_Started_At || ''),
            Location_Timestamp: String(liveRow?.Location_Timestamp || devRow?.Last_GPS_Update || ''),
            Last_Heartbeat: String(devRow?.Last_Heartbeat || liveRow?.Last_Heartbeat || ''),
            Last_Seen: lastSeen,
            GPS_Permission_Status: String(devRow?.GPS_Permission_Status || 'UNKNOWN'),
            Push_Token_Status: String(devRow?.Push_Token_Status || 'UNKNOWN'),
            Device_Platform: String(devRow?.Device_Platform || ''),
            Offline_Queue_Count: Number(devRow?.Offline_Queue_Count || 0),
            Open_Alerts_Count: openAlertsByRider.get(info.riderId) || 0,
            classification,
          };
        });

      const summary = {
        totalRiders: allItems.length,
        onDutyCount: allItems.filter((i) => i.Duty_Status === 'ON_DUTY').length,
        onlineGreenCount: allItems.filter((i) => i.classification.color === 'GREEN').length,
        delayedYellowCount: allItems.filter((i) => i.classification.color === 'YELLOW').length,
        offlineRedCount: allItems.filter((i) => i.classification.color === 'RED').length,
        maybeUninstalledCount: allItems.filter((i) => i.classification.deviceStatus === 'MAYBE_UNINSTALLED').length,
        withCoordinatesCount: allItems.filter((i) => i.Latitude !== null && i.Longitude !== null).length,
        openAlertsCount,
      };

      const search = String(payload?.search || '').trim();
      const filterMode = (String(payload?.filterMode || 'ALL').trim().toUpperCase() || 'ALL') as LiveTrackingFilterMode;
      const filtered = filterLiveRiders(allItems, search, filterMode);

      return ctx.ok('Live rider tracking snapshot loaded.', {
        riders: filtered,
        summary,
        thresholds,
        generatedAt: ctx.nowDubai(),
      });
    }

    case 'adminGetRiderTrackerProfile': {
      const db = ctx.loadDb();
      ensureTrackingTables(db);
      ctx.requireAdmin(db, token);
      const riderId = String(payload?.riderId || '').trim().toUpperCase();
      if (!riderId) return ctx.err('Rider ID is required.');

      const rider = (db.Riders || []).find(
        (r: Record<string, unknown>) => String(r.RiderID || '').trim().toUpperCase() === riderId && isNotDeleted(r)
      );
      if (!rider) return ctx.err(`Rider "${riderId}" not found.`);

      const info = findRiderBikeInfo(ctx, db, rider);
      const thresholds = getTrackingThresholds(db);
      const liveRow = db.Rider_Live_Locations.find(
        (l: Record<string, unknown>) => String(l.Rider_ID || '').trim().toUpperCase() === riderId
      ) || null;
      const deviceRow = db.Rider_Device_Status.find(
        (d: Record<string, unknown>) => String(d.Rider_ID || '').trim().toUpperCase() === riderId
      ) || null;
      const classification = classifyRiderTrackingStatus(liveRow, deviceRow, Date.now(), thresholds);

      const riderDocuments = (db.Rider_Documents || []).filter(
        (d: Record<string, unknown>) =>
          isNotDeleted(d) &&
          String(d.Is_Replaced || '').toUpperCase() !== 'TRUE' &&
          String(d.Rider_ID || '').trim().toUpperCase() === riderId
      );
      const legacyRiderDocs = (db.Documents || []).filter(
        (d: Record<string, unknown>) =>
          isNotDeleted(d) &&
          String(d.IsReplaced || '').toUpperCase() !== 'TRUE' &&
          String(d.RiderID || '').trim().toUpperCase() === riderId
      );
      const bikeDocuments = info.bikeId
        ? (db.Bike_Documents || []).filter(
            (d: Record<string, unknown>) =>
              isNotDeleted(d) &&
              String(d.Is_Replaced || '').toUpperCase() !== 'TRUE' &&
              (String(d.Bike_ID || '').trim().toUpperCase() === info.bikeId.toUpperCase() ||
                (info.bikeNumber && String(d.Bike_Number || '').trim().toUpperCase() === info.bikeNumber.toUpperCase()))
          )
        : [];

      const riderPermit = riderDocuments.find(
        (d: Record<string, unknown>) => String(d.Document_Category || '').toUpperCase() === 'RIDER_PERMIT'
      ) || null;
      const bikePermit = bikeDocuments.find(
        (d: Record<string, unknown>) => String(d.Document_Category || '').toUpperCase() === 'BIKE_PERMIT'
      ) || null;

      const activeEquipment = (db.Equipment_Assignments || []).filter(
        (e: Record<string, unknown>) =>
          isNotDeleted(e) &&
          String(e.Rider_ID || '').trim().toUpperCase() === riderId &&
          ['ASSIGNED', 'ISSUED', 'ACTIVE'].includes(String(e.Equipment_Status || '').trim().toUpperCase())
      );
      const helmetAssignment = activeEquipment.find((e: Record<string, unknown>) => String(e.Equipment_Type || '').toUpperCase() === 'HELMET') || null;
      const boxAssignment = activeEquipment.find((e: Record<string, unknown>) => String(e.Equipment_Type || '').toUpperCase() === 'BOX') || null;
      const simAssignment = activeEquipment.find((e: Record<string, unknown>) => String(e.Equipment_Type || '').toUpperCase() === 'SIM') || null;

      const alerts = db.Rider_Tracking_Alerts.filter(
        (a: Record<string, unknown>) => String(a.Rider_ID || '').trim().toUpperCase() === riderId
      ).slice(-15).reverse();

      const todayKey = formatDubaiDateKey();
      const todayHistory = db.Rider_Location_History.filter(
        (h: Record<string, unknown>) =>
          String(h.Rider_ID || '').trim().toUpperCase() === riderId &&
          String(h.Date_Key || formatDubaiDateKey(h.Location_Timestamp)) === todayKey
      );

      const photoId = String(rider.ProfilePhotoFileID || '').trim();

      return ctx.ok('Rider tracker profile loaded.', {
        rider: {
          RiderID: info.riderId,
          FullName: info.riderName,
          Mobile: String(rider.Mobile || '').trim(),
          Company_Number: String(rider.Company_Number || '').trim(),
          Personal_Number: String(rider.Personal_Number || '').trim(),
          Email: String(rider.Email || '').trim(),
          Project: String(rider.Project || '').trim(),
          WorkLocation: String(rider.WorkLocation || '').trim(),
          Status: String(rider.Status || '').trim(),
          Account_Status: String(rider.Account_Status || 'Active').trim(),
          ProfilePhotoFileID: photoId,
          Profile_Photo_URL: photoId ? `/api/files/${encodeURIComponent(photoId)}` : '',
          SIM_Type: String(rider.SIM_Type || '').trim(),
          SIM_Company: String(rider.SIM_Company || '').trim(),
          Helmet_Brand: String(rider.Helmet_Brand || '').trim(),
          Helmet_Branding: String(rider.Helmet_Branding || '').trim(),
          Box_Brand: String(rider.Box_Brand || '').trim(),
          Box_Branding: String(rider.Box_Branding || '').trim(),
          RegistrationDate: String(rider.RegistrationDate || rider.CreatedAt || '').trim(),
        },
        assignedBike: info.activeBike,
        liveLocation: liveRow,
        deviceStatus: deviceRow,
        classification,
        equipment: {
          helmet: helmetAssignment,
          box: boxAssignment,
          sim: simAssignment,
          allAssigned: activeEquipment,
        },
        permits: {
          riderPermit,
          bikePermit,
        },
        documents: {
          riderDocuments,
          legacyRiderDocs,
          bikeDocuments,
        },
        alerts,
        todayRouteSummary: summarizeRoutePoints(todayHistory),
      });
    }

    case 'adminGetRiderLocationHistory': {
      const db = ctx.loadDb();
      ensureTrackingTables(db);
      ctx.requireAdmin(db, token);

      const targetRider = String(payload?.riderId || '').trim().toUpperCase();
      const targetBike = String(payload?.bikeNumber || '').trim().toUpperCase();
      const rawDate = String(payload?.dateKey || payload?.date || '').trim();
      const upperDate = rawDate.toUpperCase();
      const dateKey = upperDate === 'TODAY' ? formatDubaiDateKey() : upperDate === 'ALL' ? '' : rawDate;
      const startDate = String(payload?.startDate || '').trim();
      const endDate = String(payload?.endDate || '').trim();

      if (!targetRider && !targetBike) {
        return ctx.err('Please specify a Rider ID or Bike Number to view location history.');
      }

      const matchedRider = targetRider
        ? (db.Riders || []).find((r: Record<string, unknown>) => String(r.RiderID || '').trim().toUpperCase() === targetRider)
        : (db.Riders || []).find((r: Record<string, unknown>) => {
            const info = findRiderBikeInfo(ctx, db, r);
            return info.bikeNumber.toUpperCase() === targetBike;
          });

      const resolvedRiderId = matchedRider ? String(matchedRider.RiderID || '').trim().toUpperCase() : targetRider;

      const points = db.Rider_Location_History.filter((h: Record<string, unknown>) => {
        const hRider = String(h.Rider_ID || '').trim().toUpperCase();
        const hBike = String(h.Bike_Number || '').trim().toUpperCase();
        if (targetRider && hRider !== targetRider) return false;
        if (targetBike && hBike !== targetBike && (!resolvedRiderId || hRider !== resolvedRiderId)) return false;

        const ptDate = String(h.Date_Key || formatDubaiDateKey(h.Location_Timestamp)).trim();
        if (dateKey && ptDate !== dateKey) return false;
        if (startDate && ptDate < startDate) return false;
        if (endDate && ptDate > endDate) return false;
        return true;
      }).sort(
        (a: Record<string, unknown>, b: Record<string, unknown>) =>
          (parseTrackingTimestampMs(a.Location_Timestamp) ?? 0) -
          (parseTrackingTimestampMs(b.Location_Timestamp) ?? 0)
      );

      const summary = summarizeRoutePoints(points);
      const thresholds = getTrackingThresholds(db);
      const resolvedBikeNumber = targetBike || (matchedRider ? findRiderBikeInfo(ctx, db, matchedRider).bikeNumber : '');
      const resolvedRiderName = matchedRider ? String(matchedRider.FullName || '') : '';
      const stops = detectStoppedLocations(points, {
        riderId: resolvedRiderId,
        riderName: resolvedRiderName,
        bikeNumber: resolvedBikeNumber,
        stopRadiusMeters: thresholds.stopRadiusMeters,
        minStopMinutes: thresholds.minStopMinutes,
        maxAccuracyMeters: thresholds.maxAccuracyMeters,
      });
      const totalPoints = points.length;
      const pageSizeRaw = Number(payload?.pageSize);
      const pageSize =
        Number.isFinite(pageSizeRaw) && pageSizeRaw > 0
          ? Math.min(500, Math.round(pageSizeRaw))
          : 100;
      const totalPages = Math.max(1, Math.ceil(totalPoints / pageSize));
      const pageRaw = Number(payload?.page);
      const page =
        Number.isFinite(pageRaw) && pageRaw >= 1
          ? Math.min(totalPages, Math.round(pageRaw))
          : 1;
      const startIdx = (page - 1) * pageSize;
      const pagedPoints = points.slice(startIdx, startIdx + pageSize);

      return ctx.ok('Rider location history loaded.', {
        riderId: resolvedRiderId,
        riderName: resolvedRiderName,
        bikeNumber: resolvedBikeNumber,
        dateKey,
        points: pagedPoints,
        stops,
        pagination: {
          page,
          pageSize,
          totalPoints,
          totalPages,
          hasMore: page < totalPages,
        },
        summary,
      });
    }

    case 'adminGetTrackingAlerts': {
      const db = ctx.loadDb();
      ensureTrackingTables(db);
      ctx.requireAdmin(db, token);
      const statusFilter = String(payload?.status || 'ALL').trim().toUpperCase();
      const rows = [...db.Rider_Tracking_Alerts]
        .filter((a: Record<string, unknown>) => {
          if (statusFilter === 'ALL') return true;
          return String(a.Alert_Status || '').toUpperCase() === statusFilter;
        })
        .reverse()
        .slice(0, 200);

      return ctx.ok('Tracking alerts loaded.', {
        alerts: rows,
        thresholds: getTrackingThresholds(db),
      });
    }

    case 'adminAcknowledgeTrackingAlert': {
      return ctx.withLock(() => {
        const db = ctx.loadDb();
        ensureTrackingTables(db);
        const { admin } = ctx.requireAdmin(db, token, ['SUPER_ADMIN', 'ADMIN']);
        const alertId = String(payload?.alertId || '').trim();
        const nextStatus = String(payload?.status || 'ACKNOWLEDGED').trim().toUpperCase() === 'RESOLVED'
          ? 'RESOLVED'
          : 'ACKNOWLEDGED';
        const row = db.Rider_Tracking_Alerts.find((a: Record<string, unknown>) => String(a.Alert_ID || '') === alertId);
        if (!row) return ctx.err('Tracking alert not found.');

        const nowStr = ctx.nowDubai();
        row.Alert_Status = nextStatus;
        row.Acknowledged_By = String(admin.AdminEmail || admin.AdminID || 'ADMIN');
        row.Acknowledged_At = nowStr;
        if (nextStatus === 'RESOLVED') row.Resolved_At = nowStr;
        row.Updated_At = nowStr;

        ctx.saveDb(db);
        return ctx.ok(`Tracking alert marked as ${nextStatus}.`, { alert: row });
      });
    }

    case 'adminUpdateTrackingRetentionPolicy': {
      return ctx.withLock(() => {
        const db = ctx.loadDb();
        ensureTrackingTables(db);
        const { admin } = ctx.requireAdmin(db, token, ['SUPER_ADMIN', 'ADMIN']);
        const current = getTrackingThresholds(db);

        const retentionDays = Math.max(
          1,
          Math.min(365, Math.round(Number(payload?.retentionDays ?? current.retentionDays)))
        );
        const delayedGpsSeconds = Math.max(
          30,
          Math.min(3600, Math.round(Number(payload?.delayedGpsSeconds ?? current.delayedGpsSeconds)))
        );
        const offlineHeartbeatSeconds = Math.max(
          60,
          Math.min(7200, Math.round(Number(payload?.offlineHeartbeatSeconds ?? current.offlineHeartbeatSeconds)))
        );
        const movingIntervalSeconds = Math.max(
          10,
          Math.min(120, Math.round(Number(payload?.movingIntervalSeconds ?? current.movingIntervalSeconds)))
        );
        const stationaryIntervalSeconds = Math.max(
          30,
          Math.min(600, Math.round(Number(payload?.stationaryIntervalSeconds ?? current.stationaryIntervalSeconds)))
        );
        const stopRadiusMeters = Math.max(
          10,
          Math.min(250, Math.round(Number(payload?.stopRadiusMeters ?? current.stopRadiusMeters)))
        );
        const minStopMinutes = Math.max(
          1,
          Math.min(120, Math.round(Number(payload?.minStopMinutes ?? current.minStopMinutes)))
        );
        const maxAccuracyMeters = Math.max(
          10,
          Math.min(500, Math.round(Number(payload?.maxAccuracyMeters ?? current.maxAccuracyMeters)))
        );

        upsertSetting(db, 'TRACKING_RETENTION_DAYS', String(retentionDays), 'Location history retention days (1-365)');
        upsertSetting(db, 'TRACKING_DELAYED_GPS_SECONDS', String(delayedGpsSeconds), 'Seconds without GPS update before Yellow delayed state');
        upsertSetting(db, 'TRACKING_OFFLINE_HEARTBEAT_SECONDS', String(offlineHeartbeatSeconds), 'Seconds without heartbeat before Red unreachable state');
        upsertSetting(db, 'TRACKING_MOVING_INTERVAL_SECONDS', String(movingIntervalSeconds), 'Target GPS update interval when moving (seconds)');
        upsertSetting(db, 'TRACKING_STATIONARY_INTERVAL_SECONDS', String(stationaryIntervalSeconds), 'Target GPS update interval when stationary (seconds)');
        upsertSetting(db, 'TRACKING_STOP_RADIUS_METERS', String(stopRadiusMeters), 'Stop detection radius threshold (meters)');
        upsertSetting(db, 'TRACKING_MIN_STOP_MINUTES', String(minStopMinutes), 'Minimum stationary duration to detect a stop (minutes)');
        upsertSetting(db, 'TRACKING_MAX_ACCURACY_METERS', String(maxAccuracyMeters), 'Maximum GPS accuracy radius accepted for stop detection (meters)');

        const beforeCount = db.Rider_Location_History.length;
        db.Rider_Location_History = pruneLocationHistoryByRetention(db.Rider_Location_History, retentionDays);
        const prunedCount = beforeCount - db.Rider_Location_History.length;

        ctx.logActivity(
          db,
          'ADMIN',
          String(admin.AdminEmail || admin.AdminID),
          'UPDATE_TRACKING_POLICY',
          `Tracking policy updated: retention=${retentionDays}d, delayed=${delayedGpsSeconds}s, offline=${offlineHeartbeatSeconds}s, moving=${movingIntervalSeconds}s, stationary=${stationaryIntervalSeconds}s (pruned ${prunedCount} old points).`
        );
        ctx.saveDb(db);

        return ctx.ok('Tracking intervals, stop rules & retention policy saved.', {
          thresholds: {
            retentionDays,
            delayedGpsSeconds,
            offlineHeartbeatSeconds,
            movingIntervalSeconds,
            stationaryIntervalSeconds,
            stopRadiusMeters,
            minStopMinutes,
            maxAccuracyMeters,
          },
          prunedCount,
        });
      });
    }

    case 'adminRunTrackingHealthSweep': {
      return ctx.withLock(() => {
        const db = ctx.loadDb();
        ctx.requireAdmin(db, token, ['SUPER_ADMIN', 'ADMIN']);
        const sweep = runTrackingHealthSweep(db, Date.now(), ctx.generateId, ctx.addNotification);
        if (sweep.changed) {
          ctx.saveDb(db);
        }
        return ctx.ok('Tracking health check completed.', sweep);
      });
    }

    default:
      return null;
  }
}
