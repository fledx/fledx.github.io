import test from 'node:test';
import assert from 'node:assert/strict';
import {
  handleTrackingAction,
  runTrackingHealthSweep,
  type TrackingEngineContext,
} from './trackingEngine.ts';
import { formatDubaiDateKey, formatDubaiTimestamp } from '../utils/riderTracking.ts';

function createTestContext(initialDb: Record<string, any> = {}): {
  ctx: TrackingEngineContext;
  db: Record<string, any>;
} {
  let idSeq = 1;
  const db: Record<string, any> = {
    Riders: [
      {
        RiderID: '1001',
        FullName: 'Ahmed Khan',
        Mobile: '+971501112222',
        Company_Number: '+971520001111',
        Personal_Number: '+971501112222',
        SIM_Type: 'COMPANY SIM',
        Helmet_Brand: 'LS2',
        Box_Brand: 'NOON',
        ProfilePhotoFileID: 'FILE-PHOTO-1001',
        Status: 'APPROVED',
        Account_Status: 'Active',
        Project: 'Noon Food',
        WorkLocation: 'Al Quoz',
        BikeNumber: 'DXB-55412',
      },
      {
        RiderID: '1002',
        FullName: 'Bilal Raza',
        Mobile: '+971503334444',
        Status: 'APPROVED',
        Account_Status: 'Active',
      },
    ],
    Bikes: [
      {
        BikeID: 'BIKE-1001',
        BikeBrand: 'Honda 150',
        BikeModel: 'Unicorn',
        RegistrationNumber: 'DXB-55412',
        CurrentKM: 12450,
        BikeStatus: 'ASSIGNED',
        MulkiyaExpiry: '2028-05-01',
        MulkiyaFileID: 'FILE-MULK-1001',
      },
    ],
    Live_Assigned_Bikes: [
      {
        AssignmentID: 'ASN-1',
        RiderID: '1001',
        BikeID: 'BIKE-1001',
        RegistrationNumber: 'DXB-55412',
        AssignmentStatus: 'ACTIVE',
      },
    ],
    Rider_Documents: [
      {
        Document_ID: 'RDOC-1',
        Rider_ID: '1001',
        Rider_Name: 'Ahmed Khan',
        Document_Category: 'RIDER_PERMIT',
        Permit_Number: 'PRM-7788',
        Expiry_Date: '2028-01-01',
        File_ID: 'FILE-RPERM-1',
        Is_Replaced: 'FALSE',
        Is_Deleted: 'FALSE',
      },
    ],
    Bike_Documents: [
      {
        Document_ID: 'BDOC-1',
        Bike_ID: 'BIKE-1001',
        Bike_Number: 'DXB-55412',
        Document_Category: 'BIKE_PERMIT',
        Document_Number: 'BPRM-9900',
        Expiry_Date: '2028-02-01',
        File_ID: 'FILE-BPERM-1',
        Is_Replaced: 'FALSE',
        Is_Deleted: 'FALSE',
      },
    ],
    Documents: [],
    Equipment_Assignments: [
      {
        Assignment_ID: 'EQA-1',
        Rider_ID: '1001',
        Equipment_Type: 'HELMET',
        Equipment_ID: 'HLM-01',
        Brand: 'LS2',
        Equipment_Status: 'ASSIGNED',
      },
      {
        Assignment_ID: 'EQA-2',
        Rider_ID: '1001',
        Equipment_Type: 'BOX',
        Equipment_ID: 'BOX-02',
        Brand: 'NOON FOOD',
        Equipment_Status: 'ISSUED',
      },
    ],
    Settings: [],
    Notifications: [],
    Activity_Logs: [],
    ...initialDb,
  };

  const ctx: TrackingEngineContext = {
    loadDb: () => db,
    saveDb: () => {},
    withLock: async (fn) => fn(),
    nowDubai: () => formatDubaiTimestamp(),
    generateId: (prefix) => `${prefix}-${idSeq++}`,
    hashSecret: (p) => `hash:${p}`,
    verifySecret: (p, h) => h === `hash:${p}`,
    requireRider: (_d, tok) => {
      if (tok === 'rider-1001') return { rider: db.Riders[0], session: { type: 'RIDER', subjectId: '1001' } };
      if (tok === 'rider-1002') return { rider: db.Riders[1], session: { type: 'RIDER', subjectId: '1002' } };
      throw new Error('UNAUTHORIZED: Rider session required.');
    },
    requireAdmin: (_d, tok) => {
      if (tok === 'admin-tok') {
        return { admin: { AdminID: 'ADM-1', AdminEmail: 'admin@fledx.ae', Role: 'SUPER_ADMIN' }, session: { type: 'ADMIN', subjectId: 'ADM-1' } };
      }
      throw new Error('UNAUTHORIZED: Admin session required.');
    },
    createSession: () => ({ token: 'tok', expiresAt: Date.now() + 10000 }),
    purgeSubjectSessions: () => {},
    logActivity: (d, userType, userId, action, description) => {
      d.Activity_Logs.push({ UserType: userType, UserID: userId, Action: action, Description: description });
    },
    addNotification: (d, riderId, title, message, type, dedupeKey) => {
      d.Notifications.push({ RiderID: riderId, Title: title, Message: message, Type: type, DedupeKey: dedupeKey });
    },
    triggerSync: () => {},
    ok: (message, data = null) => ({ success: true, message, data }),
    err: (message, data = null) => ({ success: false, message, data }),
    getActiveBikeForRider: (_d, riderId) => {
      if (riderId.toUpperCase() === '1001') {
        return {
          BikeID: 'BIKE-1001',
          BikeBrand: 'Honda 150',
          BikeModel: 'Unicorn',
          RegistrationNumber: 'DXB-55412',
          CurrentKM: 12450,
          BikeStatus: 'ASSIGNED',
          MulkiyaExpiry: '2028-05-01',
          MulkiyaFileID: 'FILE-MULK-1001',
        };
      }
      return null;
    },
  };

  return { ctx, db };
}

test('Duty start -> live location -> offline batch sync -> duty end lifecycle works cleanly', async () => {
  const { ctx, db } = createTestContext();

  const startRes = await handleTrackingAction(ctx, 'riderStartDuty', {
    token: 'rider-1001',
    latitude: 25.1972,
    longitude: 55.2744,
    accuracy: 8,
    speed: 10,
    speedUnit: 'mps',
    gpsPermission: 'GRANTED',
    platform: 'Android PWA',
  });
  assert.equal(startRes.success, true);
  assert.equal(startRes.data.dutyStatus, 'ON_DUTY');
  assert.equal(startRes.data.classification.color, 'GREEN');
  assert.equal(db.Rider_Live_Locations.length, 1);
  assert.equal(db.Rider_Location_History.length, 1);
  assert.equal(db.Rider_Location_History[0].Point_Type, 'DUTY_START');

  const moveRes = await handleTrackingAction(ctx, 'riderUpdateLiveLocation', {
    token: 'rider-1001',
    latitude: 25.2048,
    longitude: 55.2708,
    accuracy: 6,
    speed: 12,
    speedUnit: 'mps',
  });
  assert.equal(moveRes.success, true);
  assert.equal(moveRes.data.liveLocation.Speed, 43.2);

  const futureTs = formatDubaiTimestamp(Date.now() + 20_000);
  const batchRes = await handleTrackingAction(ctx, 'riderBatchSyncLocations', {
    token: 'rider-1001',
    points: [
      { latitude: 25.21, longitude: 55.275, speedKmh: 38, timestamp: futureTs, pointType: 'OFFLINE_SYNC' },
      { latitude: 25.21, longitude: 55.275, speedKmh: 38, timestamp: futureTs, pointType: 'OFFLINE_SYNC' }, // duplicate
    ],
  });
  assert.equal(batchRes.success, true);
  assert.equal(batchRes.data.syncedCount, 1);
  assert.equal(batchRes.data.skippedCount, 1);

  const endRes = await handleTrackingAction(ctx, 'riderEndDuty', {
    token: 'rider-1001',
    latitude: 25.212,
    longitude: 55.278,
  });
  assert.equal(endRes.success, true);
  assert.equal(endRes.data.dutyStatus, 'OFF_DUTY');
  assert.equal(endRes.data.liveLocation.Speed, 0);
});

test('GPS permission denied and offline timeout create alerts and resolve on recovery without false uninstall', async () => {
  const { ctx, db } = createTestContext();

  await handleTrackingAction(ctx, 'riderStartDuty', {
    token: 'rider-1001',
    gpsPermission: 'DENIED',
  });
  assert.equal(db.Rider_Tracking_Alerts.length, 1);
  assert.equal(db.Rider_Tracking_Alerts[0].Alert_Type, 'GPS_DISABLED');
  assert.equal(db.Rider_Tracking_Alerts[0].Alert_Status, 'OPEN');

  // Re-grant permission and send live GPS -> auto-resolves GPS_DISABLED alert
  await handleTrackingAction(ctx, 'riderUpdateLiveLocation', {
    token: 'rider-1001',
    latitude: 25.2,
    longitude: 55.27,
    speed: 5,
    speedUnit: 'mps',
  });
  assert.equal(db.Rider_Tracking_Alerts[0].Alert_Status, 'RESOLVED');

  // Simulate heartbeat timeout while Push_Token_Status is REGISTERED -> OFFLINE_TIMEOUT only, NOT POSSIBLE_UNINSTALL
  db.Rider_Device_Status[0].Push_Token_Status = 'REGISTERED';
  db.Rider_Device_Status[0].Last_Heartbeat = formatDubaiTimestamp(Date.now() - 450_000);
  db.Rider_Live_Locations[0].Location_Timestamp = formatDubaiTimestamp(Date.now() - 450_000);

  const sweep = runTrackingHealthSweep(db, Date.now(), ctx.generateId, ctx.addNotification);
  assert.equal(sweep.alertsCreated, 1);
  const offlineAlert = db.Rider_Tracking_Alerts.find((a: any) => a.Alert_Type === 'OFFLINE_TIMEOUT');
  assert.ok(offlineAlert);
  assert.equal(
    db.Rider_Tracking_Alerts.some((a: any) => a.Alert_Type === 'POSSIBLE_UNINSTALL'),
    false
  );

  // Heartbeat recovers -> OFFLINE_TIMEOUT auto-resolves
  await handleTrackingAction(ctx, 'riderSendHeartbeat', {
    token: 'rider-1001',
    gpsPermission: 'GRANTED',
    pushTokenStatus: 'REGISTERED',
  });
  assert.equal(offlineAlert.Alert_Status, 'RESOLVED');

  // Revoked push token + expired heartbeat -> POSSIBLE_UNINSTALL
  db.Rider_Device_Status[0].Push_Token_Status = 'REVOKED';
  db.Rider_Device_Status[0].Last_Heartbeat = formatDubaiTimestamp(Date.now() - 450_000);
  db.Rider_Live_Locations[0].Location_Timestamp = formatDubaiTimestamp(Date.now() - 450_000);
  runTrackingHealthSweep(db, Date.now(), ctx.generateId, ctx.addNotification);
  assert.equal(
    db.Rider_Tracking_Alerts.some((a: any) => a.Alert_Type === 'POSSIBLE_UNINSTALL' && a.Alert_Status === 'OPEN'),
    true
  );
});

test('Admin live map, complete tracker profile, route history, retention policy, and RBAC work cleanly', async () => {
  const { ctx, db } = createTestContext();

  // RBAC: rider cannot access admin tracking endpoints
  await assert.rejects(async () => {
    await handleTrackingAction(ctx, 'adminGetLiveRiderTracking', { token: 'rider-1001' });
  }, /UNAUTHORIZED/);

  const nowMs = Date.now();
  const t1 = formatDubaiTimestamp(nowMs - 120_000);
  const t2 = formatDubaiTimestamp(nowMs - 30_000);
  await handleTrackingAction(ctx, 'riderStartDuty', {
    token: 'rider-1001',
    latitude: 25.1972,
    longitude: 55.2744,
    timestamp: t1,
    gpsPermission: 'GRANTED',
  });
  await handleTrackingAction(ctx, 'riderUpdateLiveLocation', {
    token: 'rider-1001',
    latitude: 25.2072,
    longitude: 55.2744,
    speed: 14,
    speedUnit: 'mps',
    timestamp: t2,
  });

  // Add an expired 40-day-old point
  db.Rider_Location_History.push({
    History_ID: 'TRKH-OLD',
    Rider_ID: '1001',
    Bike_Number: 'DXB-55412',
    Latitude: 25.1,
    Longitude: 55.2,
    Speed: 20,
    Duty_Status: 'ON_DUTY',
    Location_Timestamp: formatDubaiTimestamp(nowMs - 40 * 86_400_000),
    Date_Key: formatDubaiDateKey(nowMs - 40 * 86_400_000),
    Point_Type: 'TRACK',
  });

  const liveRes = await handleTrackingAction(ctx, 'adminGetLiveRiderTracking', {
    token: 'admin-tok',
    search: 'DXB-55412',
    filterMode: 'ONLINE',
  });
  assert.equal(liveRes.success, true);
  assert.equal(liveRes.data.riders.length, 1);
  assert.equal(liveRes.data.riders[0].Rider_ID, '1001');
  assert.equal(liveRes.data.summary.onDutyCount, 1);

  const profRes = await handleTrackingAction(ctx, 'adminGetRiderTrackerProfile', {
    token: 'admin-tok',
    riderId: '1001',
  });
  assert.equal(profRes.success, true);
  assert.equal(profRes.data.rider.Company_Number, '+971520001111');
  assert.equal(profRes.data.permits.riderPermit.Permit_Number, 'PRM-7788');
  assert.equal(profRes.data.permits.bikePermit.Document_Number, 'BPRM-9900');
  assert.equal(profRes.data.equipment.helmet.Equipment_ID, 'HLM-01');
  assert.equal(profRes.data.equipment.box.Equipment_ID, 'BOX-02');
  assert.equal(profRes.data.assignedBike.RegistrationNumber, 'DXB-55412');

  const histRes = await handleTrackingAction(ctx, 'adminGetRiderLocationHistory', {
    token: 'admin-tok',
    bikeNumber: 'DXB-55412',
    dateKey: 'TODAY',
  });
  assert.equal(histRes.success, true);
  assert.equal(histRes.data.points.length, 2);
  assert.ok(histRes.data.summary.totalDistanceKm > 1.0);

  const policyRes = await handleTrackingAction(ctx, 'adminUpdateTrackingRetentionPolicy', {
    token: 'admin-tok',
    retentionDays: 30,
    delayedGpsSeconds: 90,
    offlineHeartbeatSeconds: 240,
  });
  assert.equal(policyRes.success, true);
  assert.equal(policyRes.data.prunedCount, 1);
});

test('Chronological guard, server timestamp validation, off-duty tracking, PENDING riders and pagination work', async () => {
  const { ctx, db } = createTestContext();
  db.Riders.push({
    RiderID: '1003',
    FullName: 'Pending Rider',
    Mobile: '+971509998877',
    Status: 'PENDING',
    Account_Status: 'Pending Approval',
  });

  // Reject malformed and far-future timestamps
  const badTs = await handleTrackingAction(ctx, 'riderUpdateLiveLocation', {
    token: 'rider-1001',
    latitude: 25.2,
    longitude: 55.27,
    timestamp: 'not-a-date',
  });
  assert.equal(badTs.success, false);
  assert.match(badTs.message, /Invalid/i);

  const futureTs = await handleTrackingAction(ctx, 'riderUpdateLiveLocation', {
    token: 'rider-1001',
    latitude: 25.2,
    longitude: 55.27,
    timestamp: formatDubaiTimestamp(Date.now() + 15 * 60_000),
  });
  assert.equal(futureTs.success, false);
  assert.match(futureTs.message, /future/i);

  // Off-duty rider sends valid newer GPS fix -> becomes GREEN online & live (off-duty)
  const nowMs = Date.now();
  const newerTs = formatDubaiTimestamp(nowMs - 5_000);
  const olderTs = formatDubaiTimestamp(nowMs - 60_000);
  const offDutyUpdate = await handleTrackingAction(ctx, 'riderUpdateLiveLocation', {
    token: 'rider-1001',
    latitude: 25.215,
    longitude: 55.285,
    accuracy: 7,
    speed: 4,
    speedUnit: 'mps',
    gpsPermission: 'GRANTED',
    timestamp: newerTs,
  });
  assert.equal(offDutyUpdate.success, true);
  assert.equal(offDutyUpdate.data.liveLocation.Duty_Status, 'OFF_DUTY');
  assert.equal(offDutyUpdate.data.classification.color, 'GREEN');

  // Older timestamp point goes to history but MUST NOT overwrite newer Rider_Live_Locations
  const staleRes = await handleTrackingAction(ctx, 'riderUpdateLiveLocation', {
    token: 'rider-1001',
    latitude: 25.18,
    longitude: 55.25,
    accuracy: 9,
    speed: 2,
    speedUnit: 'mps',
    timestamp: olderTs,
  });
  assert.equal(staleRes.success, true);
  assert.equal(db.Rider_Live_Locations[0].Latitude, 25.215);
  assert.equal(db.Rider_Live_Locations[0].Location_Timestamp, newerTs);
  assert.equal(db.Rider_Location_History.length, 2);

  // Burst duplicate within 5s & <=5m is suppressed from history
  const dupTs = formatDubaiTimestamp(nowMs - 3_000);
  await handleTrackingAction(ctx, 'riderUpdateLiveLocation', {
    token: 'rider-1001',
    latitude: 25.21501,
    longitude: 55.28501,
    timestamp: dupTs,
  });
  assert.equal(db.Rider_Location_History.length, 2);

  // Admin live tracking includes APPROVED and PENDING non-rejected riders
  const liveAll = await handleTrackingAction(ctx, 'adminGetLiveRiderTracking', {
    token: 'admin-tok',
  });
  assert.equal(liveAll.success, true);
  assert.equal(liveAll.data.riders.length, 3);
  const pendingRow = liveAll.data.riders.find((r: any) => r.Rider_ID === '1003');
  assert.ok(pendingRow);
  assert.equal(pendingRow.Approval_Status, 'PENDING');
  assert.ok('Last_Seen' in pendingRow);

  // Add a 3rd history point >20s later and verify pagination
  const thirdTs = formatDubaiTimestamp(nowMs - 2_000);
  await handleTrackingAction(ctx, 'riderUpdateLiveLocation', {
    token: 'rider-1001',
    latitude: 25.225,
    longitude: 55.295,
    timestamp: thirdTs,
  });

  const page1 = await handleTrackingAction(ctx, 'adminGetRiderLocationHistory', {
    token: 'admin-tok',
    riderId: '1001',
    dateKey: 'ALL',
    page: 1,
    pageSize: 2,
  });
  assert.equal(page1.success, true);
  assert.equal(page1.data.points.length, 2);
  assert.equal(page1.data.pagination.totalPoints, 3);
  assert.equal(page1.data.pagination.totalPages, 2);
  assert.equal(page1.data.pagination.hasMore, true);

  const page2 = await handleTrackingAction(ctx, 'adminGetRiderLocationHistory', {
    token: 'admin-tok',
    riderId: '1001',
    dateKey: 'ALL',
    page: 2,
    pageSize: 2,
  });
  assert.equal(page2.success, true);
  assert.equal(page2.data.points.length, 1);
  assert.equal(page2.data.pagination.hasMore, false);
});

test('One-time tracking setup, stopped locations, permission/GPS/network alerts, recovery alert, and adaptive intervals work', async () => {
  const { ctx, db } = createTestContext();

  // One-time setup with initial GPS fix
  const setupRes = await handleTrackingAction(ctx, 'riderCompleteTrackingSetup', {
    token: 'rider-1001',
    gpsPermission: 'GRANTED',
    latitude: 25.1972,
    longitude: 55.2744,
    accuracy: 10,
    speed: 0,
    platform: 'Android PWA',
  });
  assert.equal(setupRes.success, true);
  assert.equal(setupRes.data.classification.detailedStatus, 'LOCATION_UPDATING');
  assert.equal(db.Rider_Location_History[0].Point_Type, 'INITIAL_SETUP');
  assert.ok(
    db.Rider_Tracking_Alerts.some(
      (a: any) => a.Alert_Type === 'TRACKING_SETUP_COMPLETED' && a.Rider_ID === '1001'
    )
  );

  // Heartbeat reporting GPS permission revoked
  await handleTrackingAction(ctx, 'riderSendHeartbeat', {
    token: 'rider-1001',
    gpsPermission: 'DENIED',
    errorMessage: 'Permission denied',
  });
  assert.ok(
    db.Rider_Tracking_Alerts.some(
      (a: any) => a.Alert_Type === 'GPS_PERMISSION_REVOKED' && a.Alert_Status === 'OPEN'
    )
  );

  // Live location recovery auto-resolves alert and creates LOCATION_SHARING_RESTORED
  const recoverRes = await handleTrackingAction(ctx, 'riderUpdateLiveLocation', {
    token: 'rider-1001',
    latitude: 25.19721,
    longitude: 55.27441,
    accuracy: 12,
    speed: 0,
    speedUnit: 'kmh',
    timestamp: formatDubaiTimestamp(Date.now() - 2_000),
  });
  assert.equal(recoverRes.success, true);
  assert.ok(recoverRes.data.thresholds.movingIntervalSeconds >= 10);
  assert.equal(
    db.Rider_Tracking_Alerts.find((a: any) => a.Alert_Type === 'GPS_PERMISSION_REVOKED').Alert_Status,
    'RESOLVED'
  );
  assert.ok(
    db.Rider_Tracking_Alerts.some((a: any) => a.Alert_Type === 'LOCATION_SHARING_RESTORED')
  );

  // Network unavailable & GPS disabled heartbeats
  await handleTrackingAction(ctx, 'riderSendHeartbeat', {
    token: 'rider-1001',
    gpsPermission: 'GRANTED',
    backgroundMode: 'GPS_OFF',
    errorMessage: 'GPS_DISABLED',
  });
  assert.ok(
    db.Rider_Tracking_Alerts.some((a: any) => a.Alert_Type === 'GPS_DISABLED' && a.Alert_Status === 'OPEN')
  );
  await handleTrackingAction(ctx, 'riderSendHeartbeat', {
    token: 'rider-1001',
    gpsPermission: 'GRANTED',
    backgroundMode: 'NETWORK_UNAVAILABLE',
    errorMessage: 'NETWORK_UNAVAILABLE',
  });
  assert.ok(
    db.Rider_Tracking_Alerts.some((a: any) => a.Alert_Type === 'NETWORK_UNAVAILABLE' && a.Alert_Status === 'OPEN')
  );

  // Update policy with adaptive intervals & stop detection rules
  const polRes = await handleTrackingAction(ctx, 'adminUpdateTrackingRetentionPolicy', {
    token: 'admin-tok',
    retentionDays: 45,
    delayedGpsSeconds: 150,
    offlineHeartbeatSeconds: 360,
    movingIntervalSeconds: 25,
    stationaryIntervalSeconds: 100,
    stopRadiusMeters: 40,
    minStopMinutes: 3,
    maxAccuracyMeters: 50,
  });
  assert.equal(polRes.success, true);
  assert.equal(polRes.data.thresholds.movingIntervalSeconds, 25);
  assert.equal(polRes.data.thresholds.stationaryIntervalSeconds, 100);
  assert.equal(polRes.data.thresholds.stopRadiusMeters, 40);

  // Stopped location detection in adminGetRiderLocationHistory
  const today = formatDubaiDateKey();
  const baseMs = Date.now() - 25 * 60_000;
  db.Rider_Location_History = [
    { History_ID: 'S1', Rider_ID: '1001', Bike_Number: 'DXB-55412', Latitude: 25.2000, Longitude: 55.2700, Accuracy_M: 10, Speed: 0, Location_Timestamp: formatDubaiTimestamp(baseMs), Date_Key: today },
    { History_ID: 'S2', Rider_ID: '1001', Bike_Number: 'DXB-55412', Latitude: 25.20005, Longitude: 55.27005, Accuracy_M: 12, Speed: 0, Location_Timestamp: formatDubaiTimestamp(baseMs + 5 * 60_000), Date_Key: today },
    { History_ID: 'S3', Rider_ID: '1001', Bike_Number: 'DXB-55412', Latitude: 25.2080, Longitude: 55.2800, Accuracy_M: 8, Speed: 35, Location_Timestamp: formatDubaiTimestamp(baseMs + 9 * 60_000), Date_Key: today },
  ];
  const histStops = await handleTrackingAction(ctx, 'adminGetRiderLocationHistory', {
    token: 'admin-tok',
    riderId: '1001',
    dateKey: today,
  });
  assert.equal(histStops.success, true);
  assert.equal(histStops.data.stops.length, 1);
  assert.ok(histStops.data.stops[0].durationMinutes >= 5);
});
