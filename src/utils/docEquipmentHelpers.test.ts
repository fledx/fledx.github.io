import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BIKE_DOCUMENT_CATEGORY_LABELS,
  bikeMatchesDocument,
  buildExpiryAlertCandidates,
  computeBoxInventoryCounts,
  computeDocEquipmentDashboardCounts,
  computeHelmetInventoryCounts,
  computeSimInventoryCounts,
  evaluateDocumentExpiry,
  findActiveEquipmentAssignment,
  normalizeBikeDocCategory,
  normalizePlateKey,
  normalizeRiderDocCategory,
  normalizeSimType,
  validateBulkDocumentPayload,
} from './docEquipmentHelpers';

const REF_DATE = new Date('2026-06-15T10:00:00.000Z'); // 2026-06-15 in Asia/Dubai

test('category and SIM type normalization handles variants safely', () => {
  assert.equal(normalizeRiderDocCategory('Rider Permit'), 'RIDER_PERMIT');
  assert.equal(normalizeRiderDocCategory('Driving Licence'), 'DRIVING_LICENSE');
  assert.equal(normalizeRiderDocCategory('emiratesid'), 'EMIRATES_ID');
  assert.equal(normalizeRiderDocCategory('unknown_cat'), 'OTHER_DOCUMENTS');

  assert.equal(normalizeBikeDocCategory('Bike Permit'), 'BIKE_PERMIT');
  assert.equal(normalizeBikeDocCategory('Mulkiya'), 'BIKE_REGISTRATION');
  assert.equal(normalizeBikeDocCategory('Insurance'), 'BIKE_INSURANCE');
  assert.equal(normalizeBikeDocCategory('Inspection'), 'BIKE_INSPECTION');

  assert.equal(normalizeSimType('company_sim'), 'COMPANY SIM');
  assert.equal(normalizeSimType('Noon Food'), 'NOON FOOD SIM');
  assert.equal(normalizeSimType('personal sim'), 'PERSONAL SIM');
  assert.equal(normalizeSimType('etisalat custom'), 'OTHER');
  assert.equal(BIKE_DOCUMENT_CATEGORY_LABELS.BIKE_REGISTRATION, 'Mulkiya (Bike Registration)');
});

test('normalizePlateKey and bikeMatchesDocument match by Bike ID or normalized plate number', () => {
  assert.equal(normalizePlateKey(' ad - 12345 '), 'AD12345');
  assert.equal(normalizePlateKey('DXB/9876'), 'DXB9876');

  assert.equal(
    bikeMatchesDocument(
      { BikeID: 'BK-001', RegistrationNumber: 'AD 12345' },
      { Bike_ID: 'BK-001', Bike_Number: '' }
    ),
    true
  );
  assert.equal(
    bikeMatchesDocument(
      { BikeID: 'BK-001', RegistrationNumber: 'AD 12345' },
      { Bike_ID: 'BK-999', Bike_Number: 'ad-12345' }
    ),
    true
  );
  assert.equal(
    bikeMatchesDocument(
      { BikeID: 'BK-001', RegistrationNumber: 'AD 12345' },
      { Bike_ID: 'BK-002', Bike_Number: 'DXB 99999' }
    ),
    false
  );
});

test('evaluateDocumentExpiry flags ACTIVE, 30_DAYS, 7_DAYS, ON_EXPIRY, and EXPIRED correctly', () => {
  assert.equal(evaluateDocumentExpiry('', REF_DATE).status, 'MISSING');
  assert.equal(evaluateDocumentExpiry('2026-09-01', REF_DATE).status, 'ACTIVE');

  const d30 = evaluateDocumentExpiry('2026-07-10', REF_DATE);
  assert.equal(d30.status, 'EXPIRING_SOON');
  assert.equal(d30.milestone, '30_DAYS');

  const d7 = evaluateDocumentExpiry('2026-06-20', REF_DATE);
  assert.equal(d7.status, 'EXPIRING_SOON');
  assert.equal(d7.milestone, '7_DAYS');

  const d0 = evaluateDocumentExpiry('2026-06-15', REF_DATE);
  assert.equal(d0.status, 'EXPIRING_SOON');
  assert.equal(d0.milestone, 'ON_EXPIRY');
  assert.equal(d0.severity, 'CRITICAL');

  const exp = evaluateDocumentExpiry('2026-06-10', REF_DATE);
  assert.equal(exp.status, 'EXPIRED');
  assert.equal(exp.milestone, 'EXPIRED');
  assert.equal(exp.severity, 'CRITICAL');
});

test('buildExpiryAlertCandidates skips duplicates and replaced/deleted docs', () => {
  const riderDocs = [
    { Document_ID: 'RD-1', Rider_ID: 'R1', Rider_Name: 'Ali', Document_Category: 'RIDER_PERMIT', Expiry_Date: '2026-06-10' },
    { Document_ID: 'RD-2', Rider_ID: 'R2', Rider_Name: 'Omar', Document_Category: 'RIDER_PERMIT', Expiry_Date: '2026-06-20', Is_Replaced: 'TRUE' },
    { Document_ID: 'RD-3', Rider_ID: 'R3', Rider_Name: 'Zaid', Document_Category: 'VISA', Expiry_Date: '2026-06-15' },
  ];
  const bikeDocs = [
    { Document_ID: 'BD-1', Bike_ID: 'B1', Bike_Number: 'DXB-101', Document_Category: 'BIKE_PERMIT', Expiry_Date: '2026-07-05' },
  ];

  const firstRun = buildExpiryAlertCandidates(riderDocs, bikeDocs, new Set(), REF_DATE);
  assert.equal(firstRun.length, 3);

  const existingKeys = new Set(firstRun.map((a) => a.Alert_Key));
  const secondRun = buildExpiryAlertCandidates(riderDocs, bikeDocs, existingKeys, REF_DATE);
  assert.equal(secondRun.length, 0);
});

test('Helmet, Box, and SIM inventory counts stay strictly separate', () => {
  const helmets = [
    { Helmet_ID: 'H1', Status: 'AVAILABLE' },
    { Helmet_ID: 'H2', Status: 'ISSUED' },
    { Helmet_ID: 'H3', Status: 'DAMAGED' },
    { Helmet_ID: 'H4', Status: 'RETURNED' },
    { Helmet_ID: 'H5', Status: 'AVAILABLE', Is_Deleted: 'TRUE' },
  ];
  const boxes = [
    { Box_ID: 'BX1', Status: 'AVAILABLE' },
    { Box_ID: 'BX2', Status: 'ISSUED' },
    { Box_ID: 'BX3', Status: 'ISSUED' },
  ];
  const sims = [
    { SIM_ID: 'S1', SIM_Type: 'COMPANY SIM', Status: 'ISSUED' },
    { SIM_ID: 'S2', SIM_Type: 'NOON FOOD SIM', Status: 'AVAILABLE' },
    { SIM_ID: 'S3', SIM_Type: 'PERSONAL SIM', Status: 'ACTIVE' },
    { SIM_ID: 'S4', SIM_Type: 'COMPANY SIM', Status: 'DEACTIVATED' },
  ];

  assert.deepEqual(computeHelmetInventoryCounts(helmets), {
    totalHelmets: 4,
    availableHelmets: 1,
    issuedHelmets: 1,
    returnedHelmets: 1,
    damagedHelmets: 1,
  });

  assert.deepEqual(computeBoxInventoryCounts(boxes), {
    totalBoxes: 3,
    availableBoxes: 1,
    issuedBoxes: 2,
    returnedBoxes: 0,
    damagedBoxes: 0,
  });

  const simCounts = computeSimInventoryCounts(sims);
  assert.equal(simCounts.totalSims, 4);
  assert.equal(simCounts.availableSims, 1);
  assert.equal(simCounts.issuedSims, 1);
  assert.equal(simCounts.activeSims, 2);
  assert.equal(simCounts.deactivatedSims, 1);
  assert.equal(simCounts.byType['COMPANY SIM'], 2);
  assert.equal(simCounts.byType['NOON FOOD SIM'], 1);
  assert.equal(simCounts.byType['PERSONAL SIM'], 1);
});

test('findActiveEquipmentAssignment blocks duplicate active assignment for same equipment item', () => {
  const assignments = [
    { Assignment_ID: 'EQA-1', Equipment_Type: 'HELMET', Equipment_ID: 'H-100', Rider_ID: 'R1', Equipment_Status: 'ISSUED' },
    { Assignment_ID: 'EQA-2', Equipment_Type: 'BOX', Equipment_ID: 'B-200', Rider_ID: 'R2', Equipment_Status: 'RETURNED' },
  ];
  assert.ok(findActiveEquipmentAssignment(assignments, 'HELMET', 'h-100'));
  assert.equal(findActiveEquipmentAssignment(assignments, 'BOX', 'B-200'), null);
  assert.equal(findActiveEquipmentAssignment(assignments, 'SIM', 'H-100'), null);
});

test('computeDocEquipmentDashboardCounts returns all 15+ KPI figures cleanly', () => {
  const summary = computeDocEquipmentDashboardCounts({
    riderDocs: [
      { Document_ID: 'RD1', Document_Category: 'RIDER_PERMIT', Expiry_Date: '2026-09-01' },
      { Document_ID: 'RD2', Document_Category: 'RIDER_PERMIT', Expiry_Date: '2026-06-25' },
      { Document_ID: 'RD3', Document_Category: 'RIDER_PERMIT', Expiry_Date: '2026-05-01' },
      { Document_ID: 'RD4', Document_Category: 'PASSPORT', Expiry_Date: '2026-05-01' },
    ],
    bikeDocs: [
      { Document_ID: 'BD1', Document_Category: 'BIKE_PERMIT', Expiry_Date: '2026-10-01' },
      { Document_ID: 'BD2', Document_Category: 'BIKE_PERMIT', Expiry_Date: '2026-05-01' },
    ],
    helmets: [{ Helmet_ID: 'H1', Status: 'AVAILABLE' }],
    boxes: [{ Box_ID: 'B1', Status: 'ISSUED' }],
    sims: [{ SIM_ID: 'S1', SIM_Type: 'COMPANY SIM', Status: 'ISSUED' }],
    alerts: [{ Alert_ID: 'A1', Alert_Status: 'OPEN' }],
    refDate: REF_DATE,
  });

  assert.equal(summary.totalRiderPermits, 3);
  assert.equal(summary.activeRiderPermits, 1);
  assert.equal(summary.expiringRiderPermits, 1);
  assert.equal(summary.expiredRiderPermits, 1);
  assert.equal(summary.totalBikePermits, 2);
  assert.equal(summary.activeBikePermits, 1);
  assert.equal(summary.expiredBikePermits, 1);
  assert.equal(summary.helmets.availableHelmets, 1);
  assert.equal(summary.boxes.issuedBoxes, 1);
  assert.equal(summary.sims.issuedSims, 1);
  assert.equal(summary.openAlertsCount, 1);
});

test('validateBulkDocumentPayload enforces target IDs, valid date, and non-empty update', () => {
  assert.equal(
    validateBulkDocumentPayload({ targetType: 'RIDER', targetIds: [], category: 'RIDER_PERMIT', expiryDate: '2027-01-01' }).ok,
    false
  );
  assert.equal(
    validateBulkDocumentPayload({ targetType: 'BIKE', targetIds: ['B1'], category: 'BIKE_PERMIT', expiryDate: 'bad-date' }).ok,
    false
  );
  assert.equal(
    validateBulkDocumentPayload({ targetType: 'RIDER', targetIds: ['R1'], category: 'RIDER_PERMIT' }).ok,
    false
  );
  const valid = validateBulkDocumentPayload({
    targetType: 'RIDER',
    targetIds: ['R1', 'R1', 'R2'],
    category: 'RIDER_PERMIT',
    expiryDate: '2027-03-15',
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.deepEqual(valid.cleanIds, ['R1', 'R2']);
    assert.equal(valid.normalizedExpiry, '2027-03-15');
  }
});
