import test from 'node:test';
import assert from 'node:assert/strict';
import { handleDocEquipmentAction, type DocEquipmentEngineContext } from './docEquipmentEngine.ts';

function makeContext(db: Record<string, any>) {
  let idSeq = 1;
  let saved = 0;
  let synced = 0;
  const ctx = {
    storageRoot: '/tmp',
    loadDb: () => db,
    saveDb: () => { saved++; },
    withLock: <T,>(fn: () => T) => fn(),
    generateId: (prefix: string) => `${prefix}-${idSeq++}`,
    nowDubai: () => '2026-12-30 12:00:00',
    todayDubaiYmd: () => '2026-12-30',
    ok: (message: string, data: unknown = null) => ({ success: true, message, data }),
    err: (message: string, data: unknown = null) => ({ success: false, message, data }),
    requireAdmin: (_db: Record<string, any>, token: string) => {
      if (token !== 'adm-tok') throw new Error('UNAUTHORIZED: Admin required');
      return { admin: { AdminID: 'ADM-1', AdminEmail: 'admin@fledx.test', Role: 'SUPER_ADMIN' } };
    },
    requireRider: (_db: Record<string, any>, token: string) => {
      if (token === 'rdr-1-tok') return { rider: db.Riders[0] };
      if (token === 'rdr-2-tok') return { rider: db.Riders[1] };
      throw new Error('UNAUTHORIZED: Rider required');
    },
    requireMechanicOrAdmin: (_db: Record<string, any>, token: string) => {
      if (token === 'mech-tok') return { actorType: 'MECHANIC' as const, actorId: 'MECH-1', actorName: 'Workshop' };
      throw new Error('UNAUTHORIZED: Mechanic required');
    },
    savePrivateFileWithDriveSync: async () => ({ fileId: 'mock-file' }),
    logActivity: () => {},
    triggerSync: () => { synced++; },
  } as unknown as DocEquipmentEngineContext;
  return { ctx, stats: () => ({ saved, synced }) };
}

function seedDb(): Record<string, any> {
  return {
    Riders: [
      { RiderID: 'RDR-101', FullName: 'Ali Hassan', Status: 'ACTIVE', BikeID: 'BK-01' },
      { RiderID: 'RDR-102', FullName: 'Omar Khan', Status: 'ACTIVE' },
    ],
    Bikes: [
      { BikeID: 'BK-01', RegistrationNumber: 'AD 45821', Status: 'ASSIGNED', CurrentRiderID: 'RDR-101' },
      { BikeID: 'BK-02', RegistrationNumber: 'DXB 99123', Status: 'AVAILABLE' },
    ],
    Live_Assigned_Bikes: [
      { RiderID: 'RDR-101', BikeID: 'BK-01', RegistrationNumber: 'AD 45821', AssignmentStatus: 'ACTIVE' },
    ],
    Rider_Documents: [],
    Bike_Documents: [],
    Documents: [
      { DocumentID: 'DOC-OLD-1', RiderID: 'RDR-101', DocumentType: 'EMIRATES_ID', DriveFileID: '', File_ID: '', IsReplaced: 'FALSE' },
    ],
    Document_Alerts: [],
    Notifications: [],
    File_Registry: [
      { File_ID: 'f-eid-101', Drive_File_ID: 'f-eid-101', File_Name: 'RDR-101_emirates_id.pdf', File_Type: 'Rider Documents' },
      { File_ID: 'f-permit-101', Drive_File_ID: 'f-permit-101', File_Name: 'RDR-101_rider_permit_2027-05-01.pdf', File_Type: 'Rider Permits' },
      { File_ID: 'f-permit-102', Drive_File_ID: 'f-permit-102', File_Name: 'RDR-102_rider_permit.pdf', File_Type: 'Rider Permits' },
      { File_ID: 'f-mulk-bk1', Drive_File_ID: 'f-mulk-bk1', File_Name: 'AD-45821_mulkiya_2027-08-10.jpg', File_Type: 'Mulkiya_Documents' },
      { File_ID: 'f-insp-bk2', Drive_File_ID: 'f-insp-bk2', File_Name: 'DXB-99123_inspection.pdf', File_Type: 'Bike Documents' },
      { File_ID: 'f-mystery', Drive_File_ID: 'f-mystery', File_Name: 'random_unmatched_scan.pdf', File_Type: 'Other_Documents' },
    ],
    Files: {},
  };
}

test('admin syncDriveDocuments links legacy Documents row and imports rider/bike files without duplicates', async () => {
  const db = seedDb();
  const { ctx, stats } = makeContext(db);
  const res = await handleDocEquipmentAction(ctx, 'syncDriveDocuments', { token: 'adm-tok', scope: 'ALL' });
  assert.ok(res && res.success);
  assert.equal((res.data as any).linkedCount, 1);
  assert.equal((res.data as any).importedCount, 4);
  assert.equal((res.data as any).unmatchedCount, 1);
  assert.equal(db.Documents[0].DriveFileID, 'f-eid-101');
  assert.equal(db.Bikes[0].MulkiyaFileID, 'f-mulk-bk1');
  assert.equal(stats().saved, 1);

  const second = await handleDocEquipmentAction(ctx, 'syncDriveDocuments', { token: 'adm-tok', scope: 'ALL' });
  assert.ok(second && second.success);
  assert.equal((second.data as any).linkedCount, 0);
  assert.equal((second.data as any).importedCount, 0);
});

test('mechanicSyncBikeDriveDocuments syncs only Bike docs and hides unmatched/rider files', async () => {
  const db = seedDb();
  const { ctx } = makeContext(db);
  const res = await handleDocEquipmentAction(ctx, 'mechanicSyncBikeDriveDocuments', { token: 'mech-tok' });
  assert.ok(res && res.success);
  const data = res.data as any;
  assert.equal(data.importedCount, 2);
  assert.equal(data.unmatchedCount, 0);
  assert.equal(data.unmatchedFiles.length, 0);
  assert.equal(db.Rider_Documents.length, 0);
  assert.equal(db.Documents[0].DriveFileID, '');
  assert.equal(db.Bike_Documents.length, 2);
});

test('riderSyncMyDriveDocuments strictly scopes to authenticated rider and assigned bike only', async () => {
  const db = seedDb();
  const { ctx } = makeContext(db);
  const res = await handleDocEquipmentAction(ctx, 'riderSyncMyDriveDocuments', { token: 'rdr-1-tok' });
  assert.ok(res && res.success);
  const data = res.data as any;
  assert.equal(data.linkedCount, 1);
  assert.equal(data.importedCount, 2);
  assert.equal(data.unmatchedCount, 0);
  assert.equal(data.unmatchedFiles.length, 0);
  assert.equal((db.Rider_Documents as Array<Record<string, unknown>>).length, 1);
  assert.equal((db.Rider_Documents as Array<Record<string, unknown>>)[0].Rider_ID, 'RDR-101');
  assert.equal((db.Bike_Documents as Array<Record<string, unknown>>).length, 1);
  assert.equal((db.Bike_Documents as Array<Record<string, unknown>>)[0].Bike_ID, 'BK-01');
});
