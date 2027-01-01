import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildDashboardFallbackSummary,
  hasFallbackFleetData,
  normalizeDashboardSummary,
} from './adminDashboardHelpers.ts';

test('normalizeDashboardSummary supplies safe defaults for partial GAS payloads', () => {
  const norm = normalizeDashboardSummary({
    riderStats: { total: 12, approved: 10 },
    bikeStats: { total: 8, assigned: 5 },
    reports: { ridersByProject: { Noon: 6 } },
  });

  assert.equal(norm.riderStats.total, 12);
  assert.equal(norm.riderStats.pending, 0);
  assert.equal(norm.bikeStats.damaged, 0);
  assert.equal(norm.mulkiyaStats.valid, 0);
  assert.equal(norm.operationsStats.pendingOilRequests, 0);
  assert.equal(norm.reports.ridersByProject.Noon, 6);
  assert.deepEqual(norm.reports.bikesByBrand, {});
  assert.deepEqual(norm.currentAssignments, []);
});

test('hasFallbackFleetData detects when loaded fleet lists can power dashboard fallback', () => {
  assert.equal(
    hasFallbackFleetData({
      riders: [],
      bikes: [],
      assignmentsData: { active: [], handovers: [], receivings: [] },
    }),
    false
  );
  assert.equal(
    hasFallbackFleetData({
      riders: [{ RiderID: 'FLD-1001', Status: 'APPROVED' }],
      bikes: [],
      assignmentsData: { active: [], handovers: [], receivings: [] },
    }),
    true
  );
});

test('buildDashboardFallbackSummary excludes deleted rows and computes exact live counts', () => {
  const summary = buildDashboardFallbackSummary({
    riders: [
      { RiderID: 'FLD-1', Status: 'APPROVED', Project: 'Noon Food', WorkLocation: 'Dubai' },
      { RiderID: 'FLD-2', Status: 'PENDING', Project: 'Keeta', WorkLocation: 'Abu Dhabi' },
      { RiderID: 'FLD-3', Status: 'APPROVED', Is_Deleted: 'TRUE', Project: 'Noon Food' },
    ],
    bikes: [
      { BikeID: 'BK-1', BikeStatus: 'ASSIGNED', BikeBrand: 'Honda 150', WorkLocation: 'Dubai', Mulkiya_Status: 'VALID' },
      { BikeID: 'BK-2', BikeStatus: 'PARKING', BikeBrand: 'Saniya', WorkLocation: 'Sharjah', ParkingLocation: 'Yard A', Mulkiya_Status: 'EXPIRED' },
      { BikeID: 'BK-3', BikeStatus: 'AVAILABLE', Is_Deleted: 'TRUE' },
    ],
    assignmentsData: {
      active: [{ RiderID: 'FLD-1', BikeID: 'BK-1', AssignmentStatus: 'ACTIVE' }],
      handovers: [{ HandoverID: 'HO-1' }],
      receivings: [{ ReceivingID: 'RC-1' }, { ReceivingID: 'RC-2' }],
    },
  });

  assert.equal(summary.riderStats.total, 2);
  assert.equal(summary.riderStats.approved, 1);
  assert.equal(summary.riderStats.pending, 1);
  assert.equal(summary.riderStats.active, 1);
  assert.equal(summary.bikeStats.total, 2);
  assert.equal(summary.bikeStats.assigned, 1);
  assert.equal(summary.bikeStats.parking, 1);
  assert.equal(summary.mulkiyaStats.valid, 1);
  assert.equal(summary.mulkiyaStats.expired, 1);
  assert.equal(summary.operationsStats.totalHandovers, 1);
  assert.equal(summary.operationsStats.totalReceivings, 2);
  assert.equal(summary.reports.bikesByParking['Yard A'], 1);
});
