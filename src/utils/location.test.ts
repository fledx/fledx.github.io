import test from 'node:test';
import assert from 'node:assert/strict';
import {
  requestResilientPosition,
  type GeolocationLike,
} from './location';

function makePos(lat: number, lng: number, accuracy = 25): GeolocationPosition {
  return {
    coords: {
      latitude: lat,
      longitude: lng,
      accuracy,
      altitude: null,
      altitudeAccuracy: null,
      heading: null,
      speed: null,
      toJSON: () => ({}),
    },
    timestamp: Date.now(),
    toJSON: () => ({}),
  } as GeolocationPosition;
}

function makeErr(code: number): GeolocationPositionError {
  return {
    code,
    message: `err-${code}`,
    PERMISSION_DENIED: 1,
    POSITION_UNAVAILABLE: 2,
    TIMEOUT: 3,
  };
}

test('requestResilientPosition returns GPS immediately when high-accuracy succeeds', async () => {
  const calls: PositionOptions[] = [];
  const geo: GeolocationLike = {
    getCurrentPosition(ok, _err, opts) {
      calls.push(opts || {});
      ok(makePos(25.2048, 55.2708, 12));
    },
  };

  const res = await requestResilientPosition(geo, { preferHighAccuracy: true });
  assert.equal(res.source, 'GPS');
  assert.equal(res.errorCode, null);
  assert.equal(res.pos?.coords.latitude, 25.2048);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].enableHighAccuracy, true);
});

test('requestResilientPosition falls back to NETWORK when high-accuracy times out', async () => {
  const calls: PositionOptions[] = [];
  const geo: GeolocationLike = {
    getCurrentPosition(ok, err, opts) {
      calls.push(opts || {});
      if (calls.length === 1) {
        err?.(makeErr(3)); // TIMEOUT
      } else {
        ok(makePos(25.1972, 55.2744, 65));
      }
    },
  };

  const res = await requestResilientPosition(geo, { preferHighAccuracy: true });
  assert.equal(res.source, 'NETWORK');
  assert.equal(res.errorCode, null);
  assert.equal(res.pos?.coords.longitude, 55.2744);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].enableHighAccuracy, true);
  assert.equal(calls[1].enableHighAccuracy, false);
});

test('requestResilientPosition falls back to CACHED when GPS and NETWORK are unavailable', async () => {
  const calls: PositionOptions[] = [];
  const geo: GeolocationLike = {
    getCurrentPosition(ok, err, opts) {
      calls.push(opts || {});
      if (calls.length < 3) {
        err?.(makeErr(calls.length === 1 ? 3 : 2));
      } else {
        ok(makePos(24.4539, 54.3773, 120));
      }
    },
  };

  const res = await requestResilientPosition(geo, { preferHighAccuracy: true });
  assert.equal(res.source, 'CACHED');
  assert.equal(res.errorCode, null);
  assert.equal(calls.length, 3);
  assert.equal(calls[2].maximumAge, 300000);
});

test('requestResilientPosition stops immediately on PERMISSION_DENIED without retrying', async () => {
  let count = 0;
  const geo: GeolocationLike = {
    getCurrentPosition(_ok, err) {
      count++;
      err?.(makeErr(1));
    },
  };

  const res = await requestResilientPosition(geo, { preferHighAccuracy: true });
  assert.equal(res.pos, null);
  assert.equal(res.source, null);
  assert.equal(res.errorCode, 1);
  assert.equal(count, 1);
  assert.match(res.errorMessage, /permission denied/i);
});

test('requestResilientPosition reports clean timeout error when all stages fail', async () => {
  let count = 0;
  const geo: GeolocationLike = {
    getCurrentPosition(_ok, err) {
      count++;
      err?.(makeErr(3));
    },
  };

  const res = await requestResilientPosition(geo, { preferHighAccuracy: true });
  assert.equal(res.pos, null);
  assert.equal(res.errorCode, 3);
  assert.equal(count, 3);
  assert.match(res.errorMessage, /timed out/i);
});
