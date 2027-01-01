import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const originalCwd = process.cwd();
const adminGsSource = fs.readFileSync(path.join(originalCwd, 'google_apps_script/Admin.gs'), 'utf8');
const masterGasSource = fs.readFileSync(path.join(originalCwd, 'google_apps_script/FledxMasterScript.gs'), 'utf8');
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fledx-oil-mech-test-'));

test.before(() => {
  process.chdir(tmpDir);
});

test.after(async () => {
  await new Promise((r) => setTimeout(r, 200));
  process.chdir(originalCwd);
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('adminReviewOilRequest and adminAssignOilMechanic accept active WORKSHOP_MECHANIC and adminUpdateMechanicRole updates role', async () => {
  const { dispatchFledxAction } = await import('./fledxEngine.ts');

  const adminLogin = await dispatchFledxAction({
    action: 'adminLogin',
    AdminEmail: 'admin@fledx.ae',
    Password: process.env.FLEDX_ADMIN_PASSWORD || 'FledxAdmin@2026',
  });
  assert.equal(adminLogin.success, true);
  const adminToken = (adminLogin.data as { token: string }).token;

  // Create Mechanic 1001 with WORKSHOP_MECHANIC role
  const createMech = await dispatchFledxAction({
    action: 'adminCreateMechanic',
    token: adminToken,
    MechanicID: '1001',
    FullName: 'Workshop Mechanic 1001',
    Mobile: '+971500001001',
    Password: 'MechPassword123',
    Role: 'WORKSHOP_MECHANIC',
  });
  assert.equal(createMech.success, true);

  // Create rider + bike + handover + oil request
  const addRider = await dispatchFledxAction({
    action: 'adminAddRider',
    token: adminToken,
    RiderID: 'RDR-1001',
    FullName: 'Oil Test Rider',
    Mobile: '+971500009001',
    Nationality: 'Pakistan',
    EmiratesID: '784199012345678',
    PassportNumber: 'P9001',
    Project: 'Noon Food',
    WorkLocation: 'Abu Dhabi',
    PIN: '1234',
  });
  assert.equal(addRider.success, true);

  const addBike = await dispatchFledxAction({
    action: 'addBike',
    token: adminToken,
    BikeID: 'BIKE-1001',
    RegistrationNumber: 'AD-1001',
    BikeBrand: 'Honda 150',
    BikeModel: '2025',
    BikeOwner: 'FLEDX Delivery Service',
    WorkLocation: 'Abu Dhabi',
    CurrentKM: 1000,
    LastOilChangeKM: 1000,
  });
  assert.equal(addBike.success, true);

  const handover = await dispatchFledxAction({
    action: 'createHandover',
    token: adminToken,
    RiderID: 'RDR-1001',
    BikeID: 'BIKE-1001',
    HandoverKM: 1000,
    HandoverDate: '2026-12-30',
  });
  assert.equal(handover.success, true);

  const riderLogin = await dispatchFledxAction({
    action: 'loginRider',
    RiderID: 'RDR-1001',
    PIN: '1234',
  });
  assert.equal(riderLogin.success, true, riderLogin.message);
  const riderToken = (riderLogin.data as { token: string }).token;

  const submitOil = await dispatchFledxAction({
    action: 'submitOilChangeRequest',
    token: riderToken,
    Submitted_Current_KM: 2600,
  });
  assert.equal(submitOil.success, true);
  const reqId = (submitOil.data as { Request_ID: string }).Request_ID;

  // Assign WORKSHOP_MECHANIC 1001 during Stage 1 approval (previously threw OIL_CHANGE_MECHANIC role error)
  const approveOil = await dispatchFledxAction({
    action: 'adminReviewOilRequest',
    token: adminToken,
    Request_ID: reqId,
    Decision: 'ACCEPT',
    Mechanic_ID: '1001',
  });
  assert.equal(approveOil.success, true, approveOil.message);

  // Create a second mechanic and verify adminAssignOilMechanic reassign works for WORKSHOP_MECHANIC too
  const createMech2 = await dispatchFledxAction({
    action: 'adminCreateMechanic',
    token: adminToken,
    MechanicID: '1002',
    FullName: 'Workshop Mechanic 1002',
    Mobile: '+971500001002',
    Password: 'MechPassword123',
    Role: 'WORKSHOP_MECHANIC',
  });
  assert.equal(createMech2.success, true);

  const reassignOil = await dispatchFledxAction({
    action: 'adminAssignOilMechanic',
    token: adminToken,
    Request_ID: reqId,
    Mechanic_ID: '1002',
  });
  assert.equal(reassignOil.success, true, reassignOil.message);

  // Verify adminUpdateMechanicRole toggles role cleanly
  const toOil = await dispatchFledxAction({
    action: 'adminUpdateMechanicRole',
    token: adminToken,
    MechanicID: '1001',
    Role: 'OIL_CHANGE_MECHANIC',
  });
  assert.equal(toOil.success, true);
  assert.equal((toOil.data as { Role: string }).Role, 'OIL_CHANGE_MECHANIC');

  const toWorkshop = await dispatchFledxAction({
    action: 'adminUpdateMechanicRole',
    token: adminToken,
    MechanicID: '1001',
    Role: 'WORKSHOP_MECHANIC',
  });
  assert.equal(toWorkshop.success, true);
  assert.equal((toWorkshop.data as { Role: string }).Role, 'WORKSHOP_MECHANIC');
});

test('GAS Admin.gs and FledxMasterScript.gs allow WORKSHOP_MECHANIC in oil assignment and parse cleanly', () => {
  assert.doesNotMatch(adminGsSource, /does not have the OIL_CHANGE_MECHANIC role/);
  assert.doesNotMatch(masterGasSource, /does not have the OIL_CHANGE_MECHANIC role/);
  assert.match(masterGasSource, /case 'adminUpdateMechanicRole':/);
  new vm.Script(masterGasSource);
});
