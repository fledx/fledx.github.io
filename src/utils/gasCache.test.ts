import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LONG_LIVED_TTL_MS,
  SHORT_GAS_READ_TTL_MS,
  buildReadCacheKey,
  getReadCacheTtlMs,
} from './gasCache';

test('getReadCacheTtlMs assigns long TTL to static reference actions and short TTL to GAS reads', () => {
  assert.equal(getReadCacheTtlMs('getDropdownData', true), LONG_LIVED_TTL_MS);
  assert.equal(getReadCacheTtlMs('getDropdownData', false), LONG_LIVED_TTL_MS);
  assert.equal(getReadCacheTtlMs('getPartsCatalogue', true), LONG_LIVED_TTL_MS);
  assert.equal(getReadCacheTtlMs('getAllRiders', true), SHORT_GAS_READ_TTL_MS);
  assert.equal(getReadCacheTtlMs('getAllRiders', false), 0);
});

test('buildReadCacheKey normalizes key ordering and strips token', () => {
  const k1 = buildReadCacheKey('https://gas/exec', 'searchRiders', 'admin', {
    token: 'secret-1',
    b: 2,
    a: 1,
  });
  const k2 = buildReadCacheKey('https://gas/exec', 'searchRiders', 'admin', {
    a: 1,
    b: 2,
    token: 'secret-2',
  });
  assert.equal(k1, k2);
  assert.equal(k1.includes('secret'), false);
});
