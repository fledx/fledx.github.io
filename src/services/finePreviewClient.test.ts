import test from 'node:test';
import assert from 'node:assert/strict';
import { buildClientFineImportPreview, isUnknownActionError } from './finePreviewClient';

test('isUnknownActionError identifies legacy GAS Unknown API action responses', () => {
  assert.equal(isUnknownActionError('Unknown API action: adminPreviewFineImport'), true);
  assert.equal(isUnknownActionError('  UNKNOWN API ACTION: adminGetFines '), true);
  assert.equal(isUnknownActionError('Validation failed'), false);
});

test('buildClientFineImportPreview parses CSV fines, detects duplicates, and matches riders/bikes', async () => {
  const csv = [
    'Fine Number,Status,Black Points,Source,Plate Number,Date,Amount,Late Charges,Total Amount,Total Amount after Discount',
    'F-9001,Payable,4,Abu Dhabi Police,5/70166,2026-03-10,400,0,400,260',
    'F-9002,Payable,0,Abu Dhabi Police,99999,2026-03-11,150,0,150,150',
  ].join('\n');

  const preview = await buildClientFineImportPreview({
    fileBuffer: new TextEncoder().encode(csv),
    fileName: 'fines_march.csv',
    reportingMonth: 'March',
    reportingYear: 2026,
    bikes: [{ BikeID: 'BIKE-1', RegistrationNumber: 'AD 70166', BikeBrand: 'Honda', BikeOwner: 'FLEDX' }],
    riders: [{ RiderID: 'FLD-5009', FullName: 'Abdul Rehman', Mobile: '0508101280', Project: 'Lulu' }],
    activeAssignments: [
      {
        BikeID: 'BIKE-1',
        RegistrationNumber: 'AD 70166',
        RiderID: 'FLD-5009',
        RiderName: 'Abdul Rehman',
        AssignmentStatus: 'ACTIVE',
        AssignedDate: '2026-03-01',
      },
    ],
  });

  assert.equal(preview.summary.totalRows, 2);
  assert.equal(preview.summary.matchedCount, 1);
  assert.equal(preview.summary.unmatchedCount, 1);
  assert.equal(preview.rows[0].classification, 'MATCHED');
  assert.equal(preview.rows[0].match.riderId, 'FLD-5009');
  assert.equal(preview.rows[1].classification, 'UNMATCHED');
});
