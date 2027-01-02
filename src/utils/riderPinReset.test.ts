import assert from 'node:assert/strict';
import test from 'node:test';
import {
  evaluateSelfResetRateLimit,
  maskEmailAddress,
  validateNewRiderPin,
  verifyRiderSelfResetIdentity,
} from './riderPinReset.ts';

test('validateNewRiderPin enforces 4-12 numeric digits and matching confirmation', () => {
  assert.deepEqual(validateNewRiderPin('4321', '4321'), { ok: true, pin: '4321' });
  assert.equal(validateNewRiderPin('123', '123').ok, false);
  assert.equal(validateNewRiderPin('abcd', 'abcd').ok, false);
  assert.equal(validateNewRiderPin('4321', '9999').ok, false);
  assert.equal(validateNewRiderPin('1234567890123', '1234567890123').ok, false);
});

test('verifyRiderSelfResetIdentity matches email or bike plate with normalized phone', () => {
  const rider = {
    RiderID: 'FLD-1001',
    Mobile: '+971 50 123 4567',
    Email: 'Rider.One@Example.ae',
    BikeNumber: 'DXB-12345',
  };

  assert.deepEqual(
    verifyRiderSelfResetIdentity(rider, 'AUH 9988', {
      riderId: ' fld-1001 ',
      mobile: '0501234567',
      verificationValue: 'rider.one@example.ae',
    }),
    { ok: true, matchedBy: 'EMAIL' }
  );

  assert.deepEqual(
    verifyRiderSelfResetIdentity(rider, 'AUH 9988', {
      riderId: 'FLD-1001',
      mobile: '501234567',
      verificationValue: 'dxb 12345',
    }),
    { ok: true, matchedBy: 'BIKE_NUMBER' }
  );

  assert.deepEqual(
    verifyRiderSelfResetIdentity(rider, 'AUH-9988', {
      riderId: 'FLD-1001',
      mobile: '0501234567',
      verificationValue: 'auh9988',
    }),
    { ok: true, matchedBy: 'BIKE_NUMBER' }
  );

  // Wrong 3rd factor -> generic MISMATCH
  assert.deepEqual(
    verifyRiderSelfResetIdentity(rider, 'AUH-9988', {
      riderId: 'FLD-1001',
      mobile: '0501234567',
      verificationValue: 'wrong@example.ae',
    }),
    { ok: false, reason: 'MISMATCH' }
  );

  // Neither email nor bike plate registered -> NEEDS_ADMIN_CODE
  assert.deepEqual(
    verifyRiderSelfResetIdentity(
      { RiderID: 'FLD-2002', Mobile: '0509998888', Email: '', BikeNumber: '' },
      '',
      { riderId: 'FLD-2002', mobile: '0509998888', verificationValue: 'anything' }
    ),
    { ok: false, reason: 'NEEDS_ADMIN_CODE' }
  );
});

test('maskEmailAddress hides local part safely', () => {
  assert.equal(maskEmailAddress('abdulrehman@gmail.com'), 'ab***@gmail.com');
  assert.equal(maskEmailAddress('a@example.com'), 'a***@example.com');
  assert.equal(maskEmailAddress(''), '');
});

test('evaluateSelfResetRateLimit enforces max 5 attempts per 15 minutes', () => {
  const now = 1_000_000_000;
  const recent = [now - 60_000, now - 120_000, now - 180_000, now - 240_000, now - 300_000];
  const blocked = evaluateSelfResetRateLimit(recent, now);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remainingAttempts, 0);
  assert.ok(blocked.retryAfterMinutes >= 1);

  const expired = [now - 20 * 60_000];
  const allowed = evaluateSelfResetRateLimit(expired, now);
  assert.equal(allowed.allowed, true);
  assert.equal(allowed.activeAttempts.length, 0);
  assert.equal(allowed.remainingAttempts, 5);
});
