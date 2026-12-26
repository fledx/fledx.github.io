import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSyncVersionResponse, shouldApplyRealtimeServerEvent } from './useRealtimeSync.ts';
import {
  getInMemoryReadCache,
  invalidateFledxReadCache,
  setInMemoryReadCache,
} from '../utils/gasCache.ts';

test('local client BroadcastChannel mutation always triggers refresh without poisoning server version cursor', () => {
  const result = shouldApplyRealtimeServerEvent(
    { source: 'local-client', version: Date.now() },
    { bootId: 'boot_a', version: 5 }
  );
  assert.equal(result.apply, true);
  assert.equal(result.nextBootId, 'boot_a');
  assert.equal(result.nextVersion, 5);
});

test('server events advance monotonic version and ignore duplicate or older versions', () => {
  const fresh = shouldApplyRealtimeServerEvent(
    { source: 'server', bootId: 'boot_a', version: 6 },
    { bootId: 'boot_a', version: 5 }
  );
  assert.deepEqual(fresh, { apply: true, nextBootId: 'boot_a', nextVersion: 6 });

  const duplicate = shouldApplyRealtimeServerEvent(
    { source: 'server', bootId: 'boot_a', version: 6 },
    { bootId: 'boot_a', version: 6 }
  );
  assert.deepEqual(duplicate, { apply: false, nextBootId: 'boot_a', nextVersion: 6 });

  const stale = shouldApplyRealtimeServerEvent(
    { source: 'server', bootId: 'boot_a', version: 4 },
    { bootId: 'boot_a', version: 6 }
  );
  assert.deepEqual(stale, { apply: false, nextBootId: 'boot_a', nextVersion: 6 });
});

test('server restart (new bootId) resets cursor and triggers refresh even if version restarts at 1', () => {
  const restarted = shouldApplyRealtimeServerEvent(
    { source: 'server', bootId: 'boot_b', version: 1 },
    { bootId: 'boot_a', version: 42 }
  );
  assert.deepEqual(restarted, { apply: true, nextBootId: 'boot_b', nextVersion: 1 });
});

test('parseSyncVersionResponse parses GAS getSyncVersion payloads and detects unsupported endpoints', () => {
  const ok = parseSyncVersionResponse(
    JSON.stringify({
      success: true,
      message: 'Sync version ready.',
      data: { version: 1735200000000, updatedAt: '2026-12-26 12:00:00', module: 'Riders', action: 'APPEND' },
    })
  );
  assert.equal(ok.supported, true);
  assert.equal(ok.payload?.version, 1735200000000);
  assert.equal(ok.payload?.module, 'Riders');
  assert.equal(ok.payload?.source, 'server');

  const unsupported = parseSyncVersionResponse(
    JSON.stringify({ success: false, message: 'Unknown API action: getSyncVersion', data: null })
  );
  assert.equal(unsupported.supported, false);
  assert.equal(unsupported.payload, undefined);

  const malformed = parseSyncVersionResponse('<html>502 Bad Gateway</html>');
  assert.equal(malformed.supported, true);
  assert.equal(malformed.payload, undefined);
});

test('invalidateFledxReadCache clears cached GAS responses immediately so sync callbacks fetch fresh data', () => {
  const now = 1_000_000;
  setInMemoryReadCache('k1', { success: true, data: [{ RiderID: 'R1' }] }, 15_000, now);
  assert.deepEqual(getInMemoryReadCache('k1', now + 5_000), { success: true, data: [{ RiderID: 'R1' }] });
  invalidateFledxReadCache(false);
  assert.equal(getInMemoryReadCache('k1', now + 5_000), null);
});
