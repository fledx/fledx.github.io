import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractExpiryDateFromFileName,
  filenameContainsExactCode,
  findBestDriveFileForRecord,
  findMatchingEntityForDriveFile,
  inferScopeAndCategoryFromDriveMeta,
} from './driveMatchHelpers.ts';

test('filenameContainsExactCode avoids partial false positives', () => {
  assert.equal(filenameContainsExactCode('RDR-001_permit.pdf', 'RDR-001'), true);
  assert.equal(filenameContainsExactCode('RDR001_permit.pdf', 'RDR-001'), true);
  assert.equal(filenameContainsExactCode('RDR-0010_permit.pdf', 'RDR-001'), false);
  assert.equal(filenameContainsExactCode('CAR1_permit.pdf', 'R1'), false);
  assert.equal(filenameContainsExactCode('AD-45821_mulkiya.jpg', 'AD 45821'), true);
});

test('extractExpiryDateFromFileName parses valid ISO and DMY dates only', () => {
  assert.equal(extractExpiryDateFromFileName('RDR-001_permit_2027-03-15.pdf'), '2027-03-15');
  assert.equal(extractExpiryDateFromFileName('AD12345_mulkiya_31-12-2026.png'), '2026-12-31');
  assert.equal(extractExpiryDateFromFileName('BK-001_AD98765_permit.pdf'), '');
  assert.equal(extractExpiryDateFromFileName('RDR-001_2026-13-40.pdf'), '');
});

test('inferScopeAndCategoryFromDriveMeta classifies folder and filename keywords accurately', () => {
  assert.deepEqual(
    inferScopeAndCategoryFromDriveMeta({ fileName: 'RDR-01.pdf', folderName: 'Rider Permits' }),
    { scope: 'RIDER', category: 'RIDER_PERMIT' }
  );
  assert.deepEqual(
    inferScopeAndCategoryFromDriveMeta({ fileName: 'AD45821.pdf', folderName: 'Bike Permits' }),
    { scope: 'BIKE', category: 'BIKE_PERMIT' }
  );
  assert.deepEqual(
    inferScopeAndCategoryFromDriveMeta({ fileName: 'AD45821_mulkiya_2027.jpg', folderName: 'Bike Documents' }),
    { scope: 'BIKE', category: 'BIKE_REGISTRATION' }
  );
  assert.deepEqual(
    inferScopeAndCategoryFromDriveMeta({ fileName: 'RDR-01_emirates_id.png', folderName: 'Rider Documents' }),
    { scope: 'RIDER', category: 'EMIRATES_ID' }
  );
});

test('findMatchingEntityForDriveFile matches by RiderID, BikeID, Plate, or unique FullName', () => {
  const riders = [
    { RiderID: 'RDR-101', FullName: 'Ali Hassan' },
    { RiderID: 'RDR-102', FullName: 'Omar Khan' },
  ];
  const bikes = [
    { BikeID: 'BK-01', RegistrationNumber: 'AD 45821' },
    { BikeID: 'BK-02', RegistrationNumber: 'DXB 99123' },
  ];

  const mRider = findMatchingEntityForDriveFile({
    candidate: { fileId: 'f1', fileName: 'RDR-101_permit.pdf', folderName: 'Rider Permits' },
    riders,
    bikes,
  });
  assert.equal(mRider?.scope, 'RIDER');
  assert.equal(mRider?.entityId, 'RDR-101');

  const mPlate = findMatchingEntityForDriveFile({
    candidate: { fileId: 'f2', fileName: 'AD-45821_mulkiya.jpg', folderName: 'Mulkiya_Documents' },
    riders,
    bikes,
  });
  assert.equal(mPlate?.scope, 'BIKE');
  assert.equal(mPlate?.entityId, 'BK-01');
  assert.equal(mPlate?.bikeNumber, 'AD 45821');

  const mName = findMatchingEntityForDriveFile({
    candidate: { fileId: 'f3', fileName: 'Omar Khan permit 2027-01-01.pdf', folderName: 'Rider Permits' },
    riders,
    bikes,
  });
  assert.equal(mName?.scope, 'RIDER');
  assert.equal(mName?.entityId, 'RDR-102');
});

test('findBestDriveFileForRecord prioritizes permit number and matching category', () => {
  const candidates = [
    { fileId: 'f1', fileName: 'RDR-101_visa.pdf', folderName: 'Rider Documents' },
    { fileId: 'f2', fileName: 'RDR-101_PRM-8899_permit.pdf', folderName: 'Rider Permits' },
    { fileId: 'f3', fileName: 'AD-45821_bike_permit.pdf', folderName: 'Bike Permits' },
  ];

  const riderHit = findBestDriveFileForRecord({
    scope: 'RIDER',
    entityId: 'RDR-101',
    entityName: 'Ali Hassan',
    permitNumber: 'PRM-8899',
    category: 'RIDER_PERMIT',
    candidates,
  });
  assert.equal(riderHit?.candidate.fileId, 'f2');

  const bikeHit = findBestDriveFileForRecord({
    scope: 'BIKE',
    entityId: 'BK-01',
    bikeNumber: 'AD 45821',
    category: 'BIKE_PERMIT',
    candidates,
  });
  assert.equal(bikeHit?.candidate.fileId, 'f3');

  const skipUsed = findBestDriveFileForRecord({
    scope: 'BIKE',
    entityId: 'BK-01',
    bikeNumber: 'AD 45821',
    category: 'BIKE_PERMIT',
    candidates,
    alreadyUsedFileIds: new Set(['f3']),
  });
  assert.equal(skipUsed, null);
});
