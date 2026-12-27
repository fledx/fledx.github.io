import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const originalCwd = process.cwd();
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fledx-duty-test-'));

test.before(() => {
  process.chdir(tmpDir);
});

test.after(async () => {
  await new Promise((r) => setTimeout(r, 250));
  process.chdir(originalCwd);
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('Mechanic Duty end-to-end engine lifecycle, validation, idempotency, isolation & Admin summary', async () => {
  const { dispatchFledxAction } = await import('./fledxEngine.ts');

  // 1. Admin login + create a second workshop mechanic MECH-102 for isolation check
  const adminLogin = await dispatchFledxAction({
    action: 'adminLogin',
    AdminEmail: 'admin@fledx.ae',
    Password: process.env.FLEDX_ADMIN_PASSWORD || 'FledxAdmin@2026',
  });
  assert.equal(adminLogin.success, true);
  const adminToken = (adminLogin.data as { token: string }).token;

  const regMech2 = await dispatchFledxAction({
    action: 'registerMechanic',
    MechanicID: 'MECH-102',
    FullName: 'Salim Khan',
    Mobile: '+971509991112',
    PIN: '5678',
  });
  assert.equal(regMech2.success, true);
  const approveMech2 = await dispatchFledxAction({
    action: 'adminApproveMechanic',
    token: adminToken,
    MechanicID: 'MECH-102',
    Status: 'APPROVED',
  });
  assert.equal(approveMech2.success, true);

  const loginMech1 = await dispatchFledxAction({ action: 'loginMechanic', MechanicID: 'MECH-101', PIN: '1234' });
  assert.equal(loginMech1.success, true);
  const mech1Token = (loginMech1.data as { token: string }).token;

  const loginMech2 = await dispatchFledxAction({ action: 'loginMechanic', MechanicID: 'MECH-102', PIN: '5678' });
  assert.equal(loginMech2.success, true);
  const mech2Token = (loginMech2.data as { token: string }).token;

  // 2. Prevent END DUTY if duty has not started
  const endBeforeStart = await dispatchFledxAction({ action: 'mechanicEndDuty', token: mech1Token });
  assert.equal(endBeforeStart.success, false);
  assert.match(endBeforeStart.message, /no active ON DUTY session/i);

  // 3. START DUTY succeeds and returns ON DUTY record with server timestamp
  const clientStartKey = 'START-MECH-101-key1';
  const startRes = await dispatchFledxAction({
    action: 'mechanicStartDuty',
    token: mech1Token,
    ClientRequestId: clientStartKey,
  });
  assert.equal(startRes.success, true);
  const startedDuty = (startRes.data as { duty: Record<string, unknown> }).duty;
  assert.equal(startedDuty.Mechanic_ID, 'MECH-101');
  assert.equal(startedDuty.Duty_Status, 'ON DUTY');
  assert.ok(String(startedDuty.Duty_ID).startsWith('DUTY-'));
  assert.ok(String(startedDuty.Duty_Start_Timestamp).endsWith('Z'));

  // 4. Idempotent retry with same ClientRequestId succeeds without creating duplicate row
  const retrySameKey = await dispatchFledxAction({
    action: 'mechanicStartDuty',
    token: mech1Token,
    ClientRequestId: clientStartKey,
  });
  assert.equal(retrySameKey.success, true);
  assert.equal((retrySameKey.data as { duty: Record<string, unknown> }).duty.Duty_ID, startedDuty.Duty_ID);

  // 5. Duplicate START DUTY click with a new key is rejected while ON DUTY
  const dupStart = await dispatchFledxAction({
    action: 'mechanicStartDuty',
    token: mech1Token,
    ClientRequestId: 'START-MECH-101-key2',
  });
  assert.equal(dupStart.success, false);
  assert.match(dupStart.message, /already have an active ON DUTY/i);

  // 6. getMechanicDutyState exposes activeDuty for MECH-101, and isolates from MECH-102
  const mech1State = await dispatchFledxAction({ action: 'getMechanicDutyState', token: mech1Token });
  assert.equal(mech1State.success, true);
  assert.equal((mech1State.data as { activeDuty: Record<string, unknown> }).activeDuty.Duty_ID, startedDuty.Duty_ID);
  assert.equal((mech1State.data as { history: unknown[] }).history.length, 1);

  const mech2State = await dispatchFledxAction({ action: 'getMechanicDutyState', token: mech2Token });
  assert.equal(mech2State.success, true);
  assert.equal((mech2State.data as { activeDuty: unknown }).activeDuty, null);
  assert.equal((mech2State.data as { history: unknown[] }).history.length, 0);

  // 7. Second mechanic can start their own independent duty session (with offline start timestamp 45m ago)
  const mech2Start = await dispatchFledxAction({
    action: 'mechanicStartDuty',
    token: mech2Token,
    OfflineStartTimestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    ClientRequestId: 'START-MECH-102-key1',
  });
  assert.equal(mech2Start.success, true);

  // 8. END DUTY completes session, sets OFF DUTY, computes duration, and prevents duplicate END
  const endKey = 'END-MECH-101-key1';
  const endRes = await dispatchFledxAction({
    action: 'mechanicEndDuty',
    token: mech1Token,
    Duty_ID: startedDuty.Duty_ID,
    ClientRequestId: endKey,
  });
  assert.equal(endRes.success, true);
  const endedDuty = (endRes.data as { duty: Record<string, unknown> }).duty;
  assert.equal(endedDuty.Duty_ID, startedDuty.Duty_ID);
  assert.equal(endedDuty.Duty_Status, 'OFF DUTY');
  assert.ok(String(endedDuty.Duty_End_Date).length === 10);
  assert.ok(String(endedDuty.Duty_End_Timestamp).endsWith('Z'));
  assert.equal(typeof endedDuty.Total_Duty_Minutes, 'number');

  // Idempotent retry of END DUTY succeeds cleanly
  const retryEnd = await dispatchFledxAction({
    action: 'mechanicEndDuty',
    token: mech1Token,
    Duty_ID: startedDuty.Duty_ID,
    ClientRequestId: endKey,
  });
  assert.equal(retryEnd.success, true);

  // Calling END DUTY again with new key after already ended fails cleanly
  const secondEnd = await dispatchFledxAction({
    action: 'mechanicEndDuty',
    token: mech1Token,
    ClientRequestId: 'END-MECH-101-key2',
  });
  assert.equal(secondEnd.success, false);

  // 9. Admin panel endpoint returns all mechanics' records & totals
  const adminDutyRes = await dispatchFledxAction({ action: 'adminGetMechanicDutyRecords', token: adminToken });
  assert.equal(adminDutyRes.success, true);
  const adminData = adminDutyRes.data as {
    records: Array<Record<string, unknown>>;
    summary: { totalSessions: number; activeNowCount: number; byMechanic: Array<{ mechanicId: string }> };
  };
  assert.equal(adminData.records.length, 2);
  assert.equal(adminData.summary.totalSessions, 2);
  assert.equal(adminData.summary.activeNowCount, 1);
  assert.equal(adminData.summary.byMechanic.length, 2);
});
