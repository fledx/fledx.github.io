import {
  GoogleAuthProvider,
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  type User,
  type UserCredential,
} from 'firebase/auth';
import { auth, ensureFirebaseAuthPersistence } from './firebaseClient.ts';
import {
  extractFirebaseAuthErrorCode,
  formatFirebaseAuthError,
  isEmbeddedIframe,
  shouldUseRedirectFallback,
  type FirebaseAuthDiagnostic,
} from '../utils/firebaseAuthHelpers.ts';

const GOOGLE_REDIRECT_PENDING_KEY = 'fledx_google_redirect_pending';

function createGoogleProvider(includeWorkspaceScopes: boolean): GoogleAuthProvider {
  const p = new GoogleAuthProvider();
  p.addScope('email');
  p.addScope('profile');
  if (includeWorkspaceScopes) {
    p.addScope('https://www.googleapis.com/auth/spreadsheets');
    p.addScope('https://www.googleapis.com/auth/drive');
  }
  p.setCustomParameters({ prompt: 'select_account' });
  return p;
}

export class FirebaseGoogleAuthError extends Error {
  readonly code: string;
  readonly diagnostic: FirebaseAuthDiagnostic;

  constructor(err: unknown, diagnostic: FirebaseAuthDiagnostic) {
    super(diagnostic.userMessage);
    this.name = 'FirebaseGoogleAuthError';
    this.code = diagnostic.code;
    this.diagnostic = diagnostic;
    if (err instanceof Error && err.stack) {
      this.stack = err.stack;
    }
  }
}

export interface GoogleAdminSignInResult {
  user: User;
  accessToken: string;
  idToken: string;
  firebaseIdToken: string;
  oauthIdToken: string;
}

let isSigningIn = false;
// Strictly in-memory OAuth token & metadata cache (never stored in localStorage/sessionStorage)
let cachedAccessToken: string | null = null;
let cachedIdToken: string | null = null;
let cachedTokenExpiresAt = 0;
let cachedUserEmail = '';

export function clearExpiredGoogleToken(): void {
  cachedAccessToken = null;
  cachedIdToken = null;
  cachedTokenExpiresAt = 0;
}

export function getGoogleUserEmail(): string {
  return auth.currentUser?.email || cachedUserEmail || '';
}

export function getRemainingGoogleTokenMinutes(): number {
  if (!cachedAccessToken || !cachedTokenExpiresAt) return 0;
  return Math.max(0, Math.floor((cachedTokenExpiresAt - Date.now()) / 60000));
}

export function isGoogleTokenValid(): boolean {
  const token = getGoogleAccessToken();
  return Boolean(token && cachedTokenExpiresAt && Date.now() < cachedTokenExpiresAt);
}

export function initGoogleAuth(
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (user.email) cachedUserEmail = user.email;
      const valid = isGoogleTokenValid();
      const token = valid ? getGoogleAccessToken() : null;
      if (token) {
        if (onAuthSuccess) onAuthSuccess(user, token);
      } else if (!isSigningIn) {
        clearExpiredGoogleToken();
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      clearExpiredGoogleToken();
      cachedUserEmail = '';
      if (!isSigningIn && onAuthFailure) onAuthFailure();
    }
  });
}

async function extractSignInTokens(
  result: UserCredential,
  requireWorkspaceAccessToken: boolean
): Promise<GoogleAdminSignInResult> {
  const credential = GoogleAuthProvider.credentialFromResult(result);
  const oauthAccessToken = String(credential?.accessToken || '').trim();
  const oauthIdToken = String(credential?.idToken || '').trim();
  const firebaseIdToken = String((await result.user.getIdToken()) || '').trim();

  if (requireWorkspaceAccessToken && !oauthAccessToken) {
    throw new Error(
      'Google did not grant Drive/Sheets access permission. Please click Sign in with Google again and allow requested permissions.'
    );
  }
  if (!firebaseIdToken && !oauthIdToken) {
    throw new Error('Google sign-in completed, but no verifiable ID token was returned.');
  }

  if (oauthAccessToken) {
    cachedAccessToken = oauthAccessToken;
    cachedTokenExpiresAt = Date.now() + 55 * 60 * 1000;
  }
  const effectiveIdToken = oauthIdToken || firebaseIdToken;
  cachedIdToken = effectiveIdToken;
  cachedUserEmail = result.user.email || '';

  return {
    user: result.user,
    accessToken: oauthAccessToken,
    idToken: effectiveIdToken,
    firebaseIdToken,
    oauthIdToken,
  };
}

function toFriendlyAuthError(err: unknown): FirebaseGoogleAuthError {
  if (err instanceof FirebaseGoogleAuthError) return err;
  const diagnostic = formatFirebaseAuthError(err, {
    hostname: typeof window !== 'undefined' ? window.location.hostname : '',
    isIframe: isEmbeddedIframe(),
  });
  return new FirebaseGoogleAuthError(err, diagnostic);
}

function markRedirectPending(pending: boolean): void {
  try {
    if (typeof sessionStorage === 'undefined') return;
    if (pending) {
      sessionStorage.setItem(GOOGLE_REDIRECT_PENDING_KEY, String(Date.now()));
    } else {
      sessionStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);
    }
  } catch {
    // Ignore storage restriction
  }
}

export async function consumeGoogleRedirectResult(): Promise<GoogleAdminSignInResult | null> {
  if (typeof window === 'undefined') return null;
  await ensureFirebaseAuthPersistence();
  let hadPendingFlag = false;
  try {
    hadPendingFlag = Boolean(
      typeof sessionStorage !== 'undefined' && sessionStorage.getItem(GOOGLE_REDIRECT_PENDING_KEY)
    );
  } catch {
    hadPendingFlag = false;
  }
  try {
    const result = await getRedirectResult(auth);
    markRedirectPending(false);
    if (!result) return null;
    return await extractSignInTokens(result, false);
  } catch (err) {
    markRedirectPending(false);
    if (!hadPendingFlag && !extractFirebaseAuthErrorCode(err)) {
      return null;
    }
    throw toFriendlyAuthError(err);
  }
}

export async function getCurrentFirebaseIdToken(forceRefresh = false): Promise<string> {
  await ensureFirebaseAuthPersistence();
  if (!auth.currentUser) return '';
  try {
    return await auth.currentUser.getIdToken(forceRefresh);
  } catch {
    return '';
  }
}

export async function googleSignIn(): Promise<{ user: User; accessToken: string }> {
  const res = await googleSignInForAdmin({
    includeWorkspaceScopes: true,
    requireWorkspaceAccessToken: true,
    allowRedirectFallback: false,
  });
  return { user: res.user, accessToken: res.accessToken };
}

export async function googleSignInForAdmin(options?: {
  allowRedirectFallback?: boolean;
  includeWorkspaceScopes?: boolean;
  requireWorkspaceAccessToken?: boolean;
}): Promise<GoogleAdminSignInResult> {
  const allowRedirectFallback = options?.allowRedirectFallback ?? false;
  const includeWorkspaceScopes = options?.includeWorkspaceScopes ?? false;
  const requireWorkspaceAccessToken = options?.requireWorkspaceAccessToken ?? false;

  await ensureFirebaseAuthPersistence();
  const provider = createGoogleProvider(includeWorkspaceScopes);

  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    return await extractSignInTokens(result, requireWorkspaceAccessToken);
  } catch (err) {
    const code = extractFirebaseAuthErrorCode(err);
    if (
      shouldUseRedirectFallback(code, {
        isIframe: isEmbeddedIframe(),
        allowRedirectFallback,
      })
    ) {
      markRedirectPending(true);
      await signInWithRedirect(auth, provider);
      throw toFriendlyAuthError({
        code: 'auth/redirect-initiated',
        message: 'Redirecting to Google Sign-In...',
      });
    }
    throw toFriendlyAuthError(err);
  } finally {
    isSigningIn = false;
  }
}

export function getGoogleAccessToken(): string | null {
  if (cachedAccessToken && cachedTokenExpiresAt && Date.now() >= cachedTokenExpiresAt) {
    clearExpiredGoogleToken();
    return null;
  }
  return cachedAccessToken;
}

export function getGoogleIdToken(): string | null {
  if (cachedIdToken && cachedTokenExpiresAt && Date.now() >= cachedTokenExpiresAt) {
    clearExpiredGoogleToken();
    return null;
  }
  return cachedIdToken;
}

export async function googleSignOut(): Promise<void> {
  markRedirectPending(false);
  try {
    await auth.signOut();
  } finally {
    clearExpiredGoogleToken();
    cachedUserEmail = '';
  }
}
