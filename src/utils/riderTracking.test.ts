import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTrackingAlertKey,
  calculateRouteDistanceKm,
  classifyRiderTrackingStatus,
  DEFAULT_TRACKING_THRESHOLDS,
  filterLiveRiders,
  formatDubaiTimestamp,
  haversineDistanceKm,
  isDuplicateHistoryPoint,
  mergeAndDeduplicateOfflineQueue,
  pruneLocationHistoryByRetention,
  sanitizeCoordinates,
  shouldMoveTriggerUpdate,
  summarizeRoutePoints,
  validateServerTrackingTimestamp,
  type LiveRiderViewItem,
} from './riderTracking';

test('sanitizeCoordinates validates bounds, rejects 0,0, and converts m/s speed to km/h', () => {
  const valid = sanitizeCoordinates({
    latitude: 25.2048493,
    longitude: 55.2707828,
    accuracy: 12.44,
    speed: 10,
    speedUnit: 'mps',
    heading: 184.6,
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.latitude, 25.204849);
  assert.equal(valid.longitude, 55.270783);
  assert.equal(valid.accuracyM, 12.4);
  assert.equal(valid.speedKmh, 36);
  assert.equal(valid.heading, 185);

  assert.equal(sanitizeCoordinates({ latitude: 0, longitude: 0 }).ok, false);
  assert.equal(sanitizeCoordinates({ latitude: 95, longitude: 55 }).ok, false);
  assert.equal(sanitizeCoordinates({ latitude: 'abc', longitude: 55 }).ok, false);
});

test('haversineDistanceKm and calculateRouteDistanceKm compute realistic route distances', () => {
  const dubaiMall = { latitude: 25.1972, longitude: 55.2796 };
  const burjKhalifa = { latitude: 25.1975, longitude: 55.2744 };
  const distKm = haversineDistanceKm(dubaiMall, burjKhalifa);
  assert.ok(distKm > 0.45 && distKm < 0.65, `Expected ~0.52km, got ${distKm}`);

  const multi = calculateRouteDistanceKm([
    { latitude: 25.2, longitude: 55.27 },
    { latitude: 25.21, longitude: 55.27 },
    { latitude: 25.22, longitude: 55.27 },
  ]);
  assert.ok(multi > 2.1 && multi < 2.3, `Expected ~2.22km, got ${multi}`);
});

test('classifyRiderTrackingStatus differentiates GREEN, YELLOW, RED and never false-alarms uninstall on plain offline', () => {
  const now = Date.UTC(2027, 0, 1, 10, 0, 0);
  const freshTs = formatDubaiTimestamp(now - 20_000);
  const delayedTs = formatDubaiTimestamp(now - 180_000);
  const staleTs = formatDubaiTimestamp(now - 600_000);

  const online = classifyRiderTrackingStatus(
    { Duty_Status: 'ON_DUTY', Latitude: 25.2, Longitude: 55.27, Location_Timestamp: freshTs },
    { Duty_Status: 'ON_DUTY', Online_Status: 'ONLINE', GPS_Permission_Status: 'GRANTED', Push_Token_Status: 'REGISTERED', Last_Heartbeat: freshTs },
    now,
    DEFAULT_TRACKING_THRESHOLDS
  );
  assert.equal(online.color, 'GREEN');
  assert.equal(online.deviceStatus, 'ONLINE');
  assert.equal(online.uninstallSuspected, false);

  const delayed = classifyRiderTrackingStatus(
    { Duty_Status: 'ON_DUTY', Latitude: 25.2, Longitude: 55.27, Location_Timestamp: delayedTs },
    { Duty_Status: 'ON_DUTY', Online_Status: 'ONLINE', GPS_Permission_Status: 'GRANTED', Push_Token_Status: 'REGISTERED', Last_Heartbeat: freshTs },
    now,
    DEFAULT_TRACKING_THRESHOLDS
  );
  assert.equal(delayed.color, 'YELLOW');
  assert.equal(delayed.deviceStatus, 'DELAYED');

  const plainOffline = classifyRiderTrackingStatus(
    { Duty_Status: 'ON_DUTY', Latitude: 25.2, Longitude: 55.27, Location_Timestamp: staleTs },
    { Duty_Status: 'ON_DUTY', Online_Status: 'OFFLINE', GPS_Permission_Status: 'GRANTED', Push_Token_Status: 'REGISTERED', Last_Heartbeat: staleTs },
    now,
    DEFAULT_TRACKING_THRESHOLDS
  );
  assert.equal(plainOffline.color, 'RED');
  assert.equal(plainOffline.deviceStatus, 'UNREACHABLE');
  assert.equal(plainOffline.uninstallSuspected, false);

  const revokedUninstall = classifyRiderTrackingStatus(
    { Duty_Status: 'ON_DUTY', Latitude: 25.2, Longitude: 55.27, Location_Timestamp: staleTs },
    { Duty_Status: 'ON_DUTY', Online_Status: 'OFFLINE', GPS_Permission_Status: 'GRANTED', Push_Token_Status: 'UNREGISTERED', Last_Heartbeat: staleTs },
    now,
    DEFAULT_TRACKING_THRESHOLDS
  );
  assert.equal(revokedUninstall.color, 'RED');
  assert.equal(revokedUninstall.deviceStatus, 'MAYBE_UNINSTALLED');
  assert.equal(revokedUninstall.uninstallSuspected, true);
});

test('mergeAndDeduplicateOfflineQueue sorts chronologically and eliminates duplicate GPS points', () => {
  const merged = mergeAndDeduplicateOfflineQueue(
    [
      { latitude: 25.205, longitude: 55.271, timestamp: '2027-01-01 10:02:00', speedKmh: 30 },
    ],
    [
      { latitude: 25.204, longitude: 55.27, timestamp: '2027-01-01 10:01:00', speedKmh: 25 },
      { latitude: 25.205, longitude: 55.271, timestamp: '2027-01-01 10:02:00', speedKmh: 30 },
      { latitude: 0, longitude: 0, timestamp: '2027-01-01 10:03:00', speedKmh: 0 },
    ]
  );
  assert.equal(merged.length, 2);
  assert.equal(merged[0].timestamp, '2027-01-01 10:01:00');
  assert.equal(merged[1].timestamp, '2027-01-01 10:02:00');
});

test('shouldMoveTriggerUpdate respects battery-friendly interval & distance threshold', () => {
  const base = { latitude: 25.2, longitude: 55.27, timestampMs: 1_000_000 };
  assert.equal(
    shouldMoveTriggerUpdate(base, { latitude: 25.20001, longitude: 55.27001, timestampMs: 1_005_000 }, 20, 15_000),
    false
  );
  assert.equal(
    shouldMoveTriggerUpdate(base, { latitude: 25.20001, longitude: 55.27001, timestampMs: 1_016_000 }, 20, 15_000),
    true
  );
  assert.equal(
    shouldMoveTriggerUpdate(base, { latitude: 25.201, longitude: 55.27, timestampMs: 1_002_000 }, 20, 15_000),
    true
  );
});

test('summarizeRoutePoints calculates start/end, max/avg speed, duration and distance', () => {
  const summary = summarizeRoutePoints([
    { Latitude: 25.2, Longitude: 55.27, Speed: 20, Location_Timestamp: '2027-01-01 09:00:00' },
    { Latitude: 25.21, Longitude: 55.27, Speed: 44, Location_Timestamp: '2027-01-01 09:05:00' },
    { Latitude: 25.22, Longitude: 55.27, Speed: 32, Location_Timestamp: '2027-01-01 09:10:00' },
  ]);
  assert.equal(summary.pointCount, 3);
  assert.equal(summary.durationMinutes, 10);
  assert.equal(summary.maxSpeedKmh, 44);
  assert.ok(summary.totalDistanceKm > 2.1 && summary.totalDistanceKm < 2.3);
  assert.equal(summary.startPoint?.latitude, 25.2);
  assert.equal(summary.endPoint?.latitude, 25.22);
});

test('pruneLocationHistoryByRetention removes expired history and preserves recent records', () => {
  const now = Date.UTC(2027, 1, 15, 12, 0, 0);
  const recent = formatDubaiTimestamp(now - 2 * 24 * 60 * 60 * 1000);
  const old = formatDubaiTimestamp(now - 40 * 24 * 60 * 60 * 1000);
  const kept = pruneLocationHistoryByRetention(
    [
      { History_ID: 'H1', Location_Timestamp: recent },
      { History_ID: 'H2', Location_Timestamp: old },
    ],
    30,
    now
  );
  assert.equal(kept.length, 1);
  assert.equal(kept[0].History_ID, 'H1');
});

test('filterLiveRiders searches by Rider Name, ID, Bike Number, Mobile and applies status filters', () => {
  const riders: LiveRiderViewItem[] = [
    {
      Rider_ID: 'RID1001',
      Rider_Name: 'Ahmed Ali',
      Bike_Number: 'DXB-102',
      Mobile_Number: '0501234567',
      Duty_Status: 'ON_DUTY',
      Latitude: 25.2,
      Longitude: 55.27,
      classification: {
        color: 'GREEN',
        deviceStatus: 'ONLINE',
        label: 'Online & Live',
        statusReason: '',
        gpsAgeSeconds: 10,
        heartbeatAgeSeconds: 10,
        isUpdating: true,
        uninstallSuspected: false,
      },
    },
    {
      Rider_ID: 'RID1002',
      Rider_Name: 'Bilal Khan',
      Bike_Number: 'DXB-999',
      Mobile_Number: '0557654321',
      Duty_Status: 'ON_DUTY',
      Latitude: 25.21,
      Longitude: 55.28,
      classification: {
        color: 'YELLOW',
        deviceStatus: 'DELAYED',
        label: 'GPS Update Delayed',
        statusReason: '',
        gpsAgeSeconds: 200,
        heartbeatAgeSeconds: 10,
        isUpdating: false,
        uninstallSuspected: false,
      },
    },
    {
      Rider_ID: 'RID1003',
      Rider_Name: 'Usman Tariq',
      Bike_Number: 'DXB-333',
      Mobile_Number: '0529998888',
      Duty_Status: 'OFF_DUTY',
      Latitude: null,
      Longitude: null,
      classification: {
        color: 'RED',
        deviceStatus: 'OFFLINE',
        label: 'Offline',
        statusReason: '',
        gpsAgeSeconds: null,
        heartbeatAgeSeconds: null,
        isUpdating: false,
        uninstallSuspected: false,
      },
    },
  ];

  assert.equal(filterLiveRiders(riders, 'DXB-999', 'ALL').length, 1);
  assert.equal(filterLiveRiders(riders, '050123', 'ALL')[0].Rider_ID, 'RID1001');
  assert.equal(filterLiveRiders(riders, '', 'ONLINE').length, 1);
  assert.equal(filterLiveRiders(riders, '', 'OFFLINE').length, 1);
  assert.equal(filterLiveRiders(riders, '', 'ON_DUTY').length, 2);
  assert.equal(filterLiveRiders(riders, '', 'OFF_DUTY').length, 1);
  assert.equal(filterLiveRiders(riders, '', 'DELAYED').length, 1);
  assert.equal(filterLiveRiders(riders, '', 'UNAVAILABLE').length, 2);
  assert.equal(filterLiveRiders(riders, '', 'NOT_UPDATING').length, 2);
  assert.equal(buildTrackingAlertKey('DEVICE_OFFLINE', 'rid1001', '2027-01-01'), 'DEVICE_OFFLINE:RID1001:2027-01-01');
});

test('validateServerTrackingTimestamp handles empty, valid, malformed, far-future and expired timestamps', () => {
  const now = Date.UTC(2027, 0, 1, 10, 0, 0);

  const emptyRes = validateServerTrackingTimestamp('', now);
  assert.equal(emptyRes.ok, true);
  assert.equal(emptyRes.ms, now);

  const validRes = validateServerTrackingTimestamp(formatDubaiTimestamp(now - 10_000), now);
  assert.equal(validRes.ok, true);
  assert.equal(validRes.ms, now - 10_000);

  const malformed = validateServerTrackingTimestamp('not-a-timestamp', now);
  assert.equal(malformed.ok, false);
  assert.match(malformed.error || '', /Invalid/i);

  const farFuture = validateServerTrackingTimestamp(formatDubaiTimestamp(now + 10 * 60_000), now);
  assert.equal(farFuture.ok, false);
  assert.match(farFuture.error || '', /future/i);

  const tooOld = validateServerTrackingTimestamp(formatDubaiTimestamp(now - 40 * 86_400_000), now);
  assert.equal(tooOld.ok, false);
  assert.match(tooOld.error || '', /older/i);
});

test('isDuplicateHistoryPoint blocks exact and short-burst duplicates while allowing movement >5m', () => {
  const baseMs = Date.UTC(2027, 0, 1, 10, 0, 0);
  const baseTs = formatDubaiTimestamp(baseMs);
  const existing = [
    {
      Rider_ID: '1001',
      Latitude: 25.2048,
      Longitude: 55.2708,
      Location_Timestamp: baseTs,
    },
  ];

  // Exact match
  assert.equal(
    isDuplicateHistoryPoint(existing, {
      riderId: '1001',
      latitude: 25.2048,
      longitude: 55.2708,
      timestampMs: baseMs,
      timestampStr: baseTs,
    }),
    true
  );

  // Within 5s and <5m burst duplicate
  assert.equal(
    isDuplicateHistoryPoint(existing, {
      riderId: '1001',
      latitude: 25.20481,
      longitude: 55.27081,
      timestampMs: baseMs + 3_000,
      timestampStr: formatDubaiTimestamp(baseMs + 3_000),
    }),
    true
  );

  // Within 5s but moved >5m (~110m north) -> allowed
  assert.equal(
    isDuplicateHistoryPoint(existing, {
      riderId: '1001',
      latitude: 25.2058,
      longitude: 55.2708,
      timestampMs: baseMs + 3_000,
      timestampStr: formatDubaiTimestamp(baseMs + 3_000),
    }),
    false
  );

  // Different rider -> allowed
  assert.equal(
    isDuplicateHistoryPoint(existing, {
      riderId: '1002',
      latitude: 25.2048,
      longitude: 55.2708,
      timestampMs: baseMs,
      timestampStr: baseTs,
    }),
    false
  );
});

test('classifyRiderTrackingStatus tracks OFF_DUTY riders with granted permission and flags denied/unsupported as unavailable', () => {
  const now = Date.UTC(2027, 0, 1, 10, 0, 0);
  const freshTs = formatDubaiTimestamp(now - 15_000);
  const staleTs = formatDubaiTimestamp(now - 180_000);

  const offDutyLive = classifyRiderTrackingStatus(
    { Duty_Status: 'OFF_DUTY', Latitude: 25.2, Longitude: 55.27, Location_Timestamp: freshTs },
    { Duty_Status: 'OFF_DUTY', Online_Status: 'ONLINE', GPS_Permission_Status: 'GRANTED', Last_Heartbeat: freshTs },
    now,
    DEFAULT_TRACKING_THRESHOLDS
  );
  assert.equal(offDutyLive.color, 'GREEN');
  assert.equal(offDutyLive.isUpdating, true);
  assert.equal(offDutyLive.locationAvailable, true);
  assert.match(offDutyLive.label, /Off Duty/i);

  const denied = classifyRiderTrackingStatus(
    { Duty_Status: 'OFF_DUTY', Latitude: 25.2, Longitude: 55.27, Location_Timestamp: freshTs },
    { Duty_Status: 'OFF_DUTY', Online_Status: 'ONLINE', GPS_Permission_Status: 'DENIED', Last_Heartbeat: freshTs },
    now,
    DEFAULT_TRACKING_THRESHOLDS
  );
  assert.equal(denied.color, 'YELLOW');
  assert.equal(denied.locationAvailable, false);
  assert.match(denied.label, /Unavailable/i);

  const offDutyStale = classifyRiderTrackingStatus(
    { Duty_Status: 'OFF_DUTY', Latitude: 25.2, Longitude: 55.27, Location_Timestamp: staleTs },
    { Duty_Status: 'OFF_DUTY', Online_Status: 'ONLINE', GPS_Permission_Status: 'GRANTED', Last_Heartbeat: freshTs },
    now,
    DEFAULT_TRACKING_THRESHOLDS
  );
  assert.equal(offDutyStale.color, 'YELLOW');
  assert.equal(offDutyStale.isUpdating, false);
  assert.match(offDutyStale.label, /Delayed/i);

  const pendingSetup = classifyRiderTrackingStatus(
    null,
    { Duty_Status: 'OFF_DUTY', Online_Status: 'ONLINE', GPS_Permission_Status: 'PROMPT', Last_Heartbeat: freshTs },
    now,
    DEFAULT_TRACKING_THRESHOLDS
  );
  assert.equal(pendingSetup.color, 'YELLOW');
  assert.equal(pendingSetup.locationAvailable, false);
  assert.match(pendingSetup.label, /Setup Pending/i);
});
