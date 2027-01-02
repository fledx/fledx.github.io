import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LONG_LIVED_TTL_MS,
  SHORT_GAS_READ_TTL_MS,
  buildReadCacheKey,
  getInMemoryReadCache,
  getReadCacheTtlMs,
  getTargetedInvalidationActions,
  inferModuleFromAction,
  invalidateFledxReadCache,
  setInMemoryReadCache,
} from './gasCache';

test('getReadCacheTtlMs assigns long TTL to static reference actions, 0 to realtime chat/notifications, and short TTL to GAS reads', () => {
  assert.equal(getReadCacheTtlMs('getDropdownData', true), LONG_LIVED_TTL_MS);
  assert.equal(getReadCacheTtlMs('getDropdownData', false), LONG_LIVED_TTL_MS);
  assert.equal(getReadCacheTtlMs('getPartsCatalogue', true), LONG_LIVED_TTL_MS);
  assert.equal(getReadCacheTtlMs('getAllRiders', true), SHORT_GAS_READ_TTL_MS);
  assert.equal(getReadCacheTtlMs('getAllRiders', false), 0);
  assert.equal(getReadCacheTtlMs('getMyConversation', true), 0);
  assert.equal(getReadCacheTtlMs('getAllConversations', true), 0);
  assert.equal(getReadCacheTtlMs('getMyNotifications', true), 0);
  assert.equal(getReadCacheTtlMs('getMechanicNotifications', true), 0);
});

test('getTargetedInvalidationActions resolves action and module maps without wiping unrelated caches', () => {
  const riderTargets = getTargetedInvalidationActions('approveRider');
  assert.ok(riderTargets?.includes('getAllRiders'));
  assert.ok(riderTargets?.includes('getAdminDashboard'));
  assert.equal(riderTargets?.includes('getAllBikes'), false);

  const gasRegisterTargets = getTargetedInvalidationActions('REGISTER_RIDER', 'riders');
  assert.ok(gasRegisterTargets?.includes('getAllRiders'));
  assert.ok(gasRegisterTargets?.includes('getAdminDashboard'));
  assert.ok(gasRegisterTargets?.includes('adminGetRiderAccounts'));

  const gasModuleOnlyTargets = getTargetedInvalidationActions('MUTATION', 'riders');
  assert.ok(gasModuleOnlyTargets?.includes('getAllRiders'));
  assert.ok(gasModuleOnlyTargets?.includes('adminGetRiderAccounts'));

  const oilTargets = getTargetedInvalidationActions(undefined, 'Oil_Change');
  assert.ok(oilTargets?.includes('getOilChangeRequests'));
  assert.ok(oilTargets?.includes('getMechanicOilRequests'));
  assert.equal(oilTargets?.includes('getAllDocuments'), false);

  assert.equal(getTargetedInvalidationActions('unknownAction', 'unknownModule'), undefined);

  const now = 5_000_000;
  setInMemoryReadCache('https://gas/exec::admin::getAllRiders::{}', { success: true }, 30_000, now);
  setInMemoryReadCache('https://gas/exec::admin::getAllBikes::{}', { success: true }, 30_000, now);
  invalidateFledxReadCache(false, riderTargets, false);
  assert.equal(getInMemoryReadCache('https://gas/exec::admin::getAllRiders::{}', now + 1000), null);
  assert.deepEqual(getInMemoryReadCache('https://gas/exec::admin::getAllBikes::{}', now + 1000), { success: true });
  invalidateFledxReadCache(true);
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

test('inferModuleFromAction maps API actions to canonical sheet module names for cross-app sync', () => {
  assert.equal(inferModuleFromAction('approveRider'), 'Riders');
  assert.equal(inferModuleFromAction('registerRider'), 'Riders');
  assert.equal(inferModuleFromAction('createHandover'), 'Handover');
  assert.equal(inferModuleFromAction('sendChatMessage'), 'Chat_Messages');
  assert.equal(inferModuleFromAction('adminAssignOilMechanic'), 'Oil_Change');
  assert.equal(inferModuleFromAction('mechanicUpdateJob'), 'Mechanic_Jobs');
  assert.equal(inferModuleFromAction('riderUpdateLiveLocation'), 'tracking');
  assert.equal(inferModuleFromAction('riderStartDuty'), 'tracking');
  assert.equal(inferModuleFromAction('riders'), 'Riders');
  assert.equal(inferModuleFromAction('completelyUnknownAction'), 'general');
  assert.equal(inferModuleFromAction('', 'system'), 'system');
});

