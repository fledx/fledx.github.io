import test from 'node:test';
import assert from 'node:assert/strict';
import firebaseConfig from '../../firebase-applet-config.json';
import { verifyFirebaseIdTokenServer, verifyGoogleIdTokenServer } from './googleAccessService.ts';

function fakeJwt(payloadObj: Record<string, unknown>): string {
  const h = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const p = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  return `${h}.${p}.sig`;
}

test('verifyFirebaseIdTokenServer verifies project-matched token via accounts:lookup', async () => {
  const token = fakeJwt({
    iss: `https://securetoken.google.com/${firebaseConfig.projectId}`,
    aud: firebaseConfig.projectId,
    exp: Math.floor(Date.now() / 1000) + 3600,
    sub: 'uid-admin-1',
  });
  const mockFetch: typeof fetch = async (url) => {
    assert.match(String(url), /identitytoolkit\.googleapis\.com\/v1\/accounts:lookup/);
    return new Response(
      JSON.stringify({
        users: [
          {
            localId: 'uid-admin-1',
            email: 'admin@fledx.ae',
            emailVerified: true,
            displayName: 'FLEDX Super Admin',
            disabled: false,
          },
        ],
      }),
      { status: 200 }
    );
  };
  const res = await verifyFirebaseIdTokenServer(token, mockFetch);
  assert.equal(res.ok, true);
  assert.equal(res.identity?.email, 'admin@fledx.ae');
  assert.equal(res.identity?.uid, 'uid-admin-1');
});

test('verifyFirebaseIdTokenServer rejects token issued for a different Firebase project', async () => {
  const wrongProjectToken = fakeJwt({
    iss: 'https://securetoken.google.com/other-random-project',
    aud: 'other-random-project',
    exp: Math.floor(Date.now() / 1000) + 3600,
  });
  const res = await verifyFirebaseIdTokenServer(wrongProjectToken, async () => {
    throw new Error('Should not call accounts:lookup for mismatched project claims');
  });
  assert.equal(res.ok, false);
  assert.match(res.error || '', /does not belong/i);
});

test('verifyGoogleIdTokenServer verifies OAuth idToken matching project client ID and rejects unrelated audience', async () => {
  const goodFetch: typeof fetch = async (url) => {
    assert.match(String(url), /oauth2\.googleapis\.com\/tokeninfo\?id_token=/);
    return new Response(
      JSON.stringify({
        iss: 'https://accounts.google.com',
        aud: firebaseConfig.oAuthClientId,
        exp: String(Math.floor(Date.now() / 1000) + 3600),
        email: 'Admin@FLEDX.ae',
        email_verified: 'true',
        name: 'Admin User',
        sub: 'google-sub-123',
      }),
      { status: 200 }
    );
  };
  const okRes = await verifyGoogleIdTokenServer('oauth-id-tok', '', goodFetch);
  assert.equal(okRes.ok, true);
  assert.equal(okRes.identity?.email, 'admin@fledx.ae');

  const wrongAudFetch: typeof fetch = async () =>
    new Response(
      JSON.stringify({
        iss: 'https://accounts.google.com',
        aud: '999999999999-unrelated.apps.googleusercontent.com',
        exp: String(Math.floor(Date.now() / 1000) + 3600),
        email: 'attacker@gmail.com',
        email_verified: 'true',
        sub: 'sub-2',
      }),
      { status: 200 }
    );
  const badRes = await verifyGoogleIdTokenServer('oauth-id-tok', '', wrongAudFetch);
  assert.equal(badRes.ok, false);
  assert.match(badRes.error || '', /does not belong|audience/i);
});
