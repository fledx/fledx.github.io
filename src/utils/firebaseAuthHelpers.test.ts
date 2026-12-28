import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractFirebaseAuthErrorCode,
  formatFirebaseAuthError,
  getKnownProjectDomains,
  shouldUseRedirectFallback,
  FIREBASE_PROJECT_ID,
  FIREBASE_AUTH_DOMAIN,
} from './firebaseAuthHelpers.ts';

test('extractFirebaseAuthErrorCode reads code property or parenthesized Firebase message', () => {
  assert.equal(
    extractFirebaseAuthErrorCode({ code: 'auth/unauthorized-domain', message: 'fail' }),
    'auth/unauthorized-domain'
  );
  assert.equal(
    extractFirebaseAuthErrorCode(new Error('Firebase: Error (auth/unauthorized-domain).')),
    'auth/unauthorized-domain'
  );
  assert.equal(
    extractFirebaseAuthErrorCode(new Error('Firebase: Error (auth/popup-blocked).')),
    'auth/popup-blocked'
  );
  assert.equal(extractFirebaseAuthErrorCode(new Error('Something else')), '');
});

test('formatFirebaseAuthError formats auth/unauthorized-domain with exact hostname and real Firebase project ID', () => {
  const diag = formatFirebaseAuthError(
    new Error('Firebase: Error (auth/unauthorized-domain).'),
    {
      hostname: 'ais-dev-gfbejxfum4f7x6coxtsskp-1008582889432.europe-west2.run.app',
      isIframe: false,
    }
  );
  assert.equal(diag.isUnauthorizedDomain, true);
  assert.equal(
    diag.unauthorizedHostname,
    'ais-dev-gfbejxfum4f7x6coxtsskp-1008582889432.europe-west2.run.app'
  );
  assert.equal(diag.projectId, 'gen-lang-client-0199480503');
  assert.equal(diag.authDomain, 'gen-lang-client-0199480503.firebaseapp.com');
  assert.match(diag.userMessage, /ais-dev-gfbejxfum4f7x6coxtsskp-1008582889432\.europe-west2\.run\.app/);
  assert.match(diag.userMessage, /Authorized domains/);
  assert.ok(diag.consoleGuideSteps.some((s) => s.includes('gen-lang-client-0199480503')));
  assert.ok(
    diag.consoleGuideSteps.some((s) =>
      s.includes('ais-dev-gfbejxfum4f7x6coxtsskp-1008582889432.europe-west2.run.app')
    )
  );
});

test('formatFirebaseAuthError handles popup-closed-by-user and operation-not-allowed cleanly', () => {
  const closed = formatFirebaseAuthError({ code: 'auth/popup-closed-by-user' }, { hostname: 'localhost' });
  assert.equal(closed.isUnauthorizedDomain, false);
  assert.match(closed.userMessage, /closed before completing sign-in/i);

  const disabled = formatFirebaseAuthError({ code: 'auth/operation-not-allowed' }, { hostname: 'localhost' });
  assert.equal(disabled.isUnauthorizedDomain, false);
  assert.match(disabled.userMessage, /Sign-in method -> Google/i);
  assert.ok(disabled.consoleGuideSteps.length >= 2);
});

test('shouldUseRedirectFallback only triggers in top-level window when popup is blocked and fallback enabled', () => {
  assert.equal(
    shouldUseRedirectFallback('auth/popup-blocked', { isIframe: false, allowRedirectFallback: true }),
    true
  );
  assert.equal(
    shouldUseRedirectFallback('auth/popup-blocked', { isIframe: true, allowRedirectFallback: true }),
    false
  );
  assert.equal(
    shouldUseRedirectFallback('auth/unauthorized-domain', { isIframe: false, allowRedirectFallback: true }),
    false
  );
  assert.equal(
    shouldUseRedirectFallback('auth/popup-blocked', { isIframe: false, allowRedirectFallback: false }),
    false
  );
});

test('getKnownProjectDomains deduplicates real project domains and skips localhost', () => {
  const list = getKnownProjectDomains('ais-dev-gfbejxfum4f7x6coxtsskp-1008582889432.europe-west2.run.app');
  assert.equal(FIREBASE_PROJECT_ID, 'gen-lang-client-0199480503');
  assert.equal(FIREBASE_AUTH_DOMAIN, 'gen-lang-client-0199480503.firebaseapp.com');
  assert.deepEqual(list, [
    'ais-dev-gfbejxfum4f7x6coxtsskp-1008582889432.europe-west2.run.app',
    'ais-dev-ujix2lx3n3dkskc3ltnd7u-1008582889432.europe-west2.run.app',
    'fledx.github.io',
  ]);
  const withCustom = getKnownProjectDomains('admin.example.com');
  assert.equal(withCustom[0], 'admin.example.com');
  assert.equal(getKnownProjectDomains('localhost').includes('localhost'), false);
});
