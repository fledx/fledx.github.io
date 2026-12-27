import firebaseConfig from '../../firebase-applet-config.json';
import { SHARED_CLOUD_RUN_ORIGIN } from './appRouting.ts';

export const FIREBASE_PROJECT_ID = String(firebaseConfig.projectId || 'gen-lang-client-0199480503');
export const FIREBASE_AUTH_DOMAIN = String(
  firebaseConfig.authDomain || `${FIREBASE_PROJECT_ID}.firebaseapp.com`
);

export const DEPLOYED_DEV_HOSTNAME =
  'ais-dev-gfbejxfum4f7x6coxtsskp-1008582889432.europe-west2.run.app';
export const DEPLOYED_SHARED_HOSTNAME = new URL(SHARED_CLOUD_RUN_ORIGIN).hostname;
export const DEPLOYED_GITHUB_PAGES_HOSTNAME = 'fledx.github.io';

export interface FirebaseAuthDiagnostic {
  code: string;
  userMessage: string;
  isUnauthorizedDomain: boolean;
  unauthorizedHostname: string;
  projectId: string;
  authDomain: string;
  consoleGuideSteps: string[];
}

export function extractFirebaseAuthErrorCode(err: unknown): string {
  if (err && typeof err === 'object' && 'code' in err) {
    const raw = String((err as { code?: unknown }).code || '').trim();
    if (raw.startsWith('auth/')) return raw;
  }
  const msg = err instanceof Error ? err.message : String(err || '');
  const parenMatch = msg.match(/\((auth\/[a-z0-9-]+)\)/i);
  if (parenMatch) return parenMatch[1].toLowerCase();
  const bareMatch = msg.match(/\b(auth\/[a-z0-9-]+)\b/i);
  if (bareMatch) return bareMatch[1].toLowerCase();
  return '';
}

export function isEmbeddedIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function shouldUseRedirectFallback(
  errorCode: string,
  options?: { isIframe?: boolean; allowRedirectFallback?: boolean }
): boolean {
  if (!options?.allowRedirectFallback) return false;
  if (options.isIframe) return false;
  return errorCode === 'auth/popup-blocked';
}

export function getKnownProjectDomains(currentHostname = ''): string[] {
  const candidates = [
    String(currentHostname || '').trim().toLowerCase(),
    DEPLOYED_DEV_HOSTNAME,
    DEPLOYED_SHARED_HOSTNAME,
    DEPLOYED_GITHUB_PAGES_HOSTNAME,
  ];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const c of candidates) {
    if (!c || c === 'localhost' || c === '127.0.0.1' || seen.has(c)) continue;
    seen.add(c);
    out.push(c);
  }
  return out;
}

export function formatFirebaseAuthError(
  err: unknown,
  context?: {
    hostname?: string;
    isIframe?: boolean;
    projectId?: string;
    authDomain?: string;
  }
): FirebaseAuthDiagnostic {
  const code = extractFirebaseAuthErrorCode(err);
  const projectId = context?.projectId || FIREBASE_PROJECT_ID;
  const authDomain = context?.authDomain || FIREBASE_AUTH_DOMAIN;
  const hostname =
    String(
      context?.hostname ||
        (typeof window !== 'undefined' ? window.location.hostname : '')
    )
      .trim()
      .toLowerCase() || '(unknown-domain)';
  const inIframe = context?.isIframe ?? isEmbeddedIframe();

  if (code === 'auth/unauthorized-domain') {
    const steps = [
      `Open Firebase Console and select project "${projectId}".`,
      'Go to Authentication -> Sign-in method -> ensure Google is Enabled.',
      'Open Authentication -> Settings -> Authorized domains -> click Add domain.',
      `Add "${hostname}" and save, then reload this page and click Sign in with Google again.`,
    ];
    if (inIframe) {
      steps.push(
        'If you are viewing inside an embedded preview frame, you can also open the Admin Panel directly in a new top-level browser tab after authorizing the domain.'
      );
    }
    return {
      code,
      userMessage: `Domain "${hostname}" is not authorized in Firebase Authentication (${projectId}). Add "${hostname}" under Authentication -> Settings -> Authorized domains in Firebase Console.`,
      isUnauthorizedDomain: true,
      unauthorizedHostname: hostname,
      projectId,
      authDomain,
      consoleGuideSteps: steps,
    };
  }

  if (code === 'auth/operation-not-allowed') {
    return {
      code,
      userMessage: `Google Sign-In is disabled in Firebase Console for project "${projectId}". Enable it under Authentication -> Sign-in method -> Google.`,
      isUnauthorizedDomain: false,
      unauthorizedHostname: '',
      projectId,
      authDomain,
      consoleGuideSteps: [
        `Open Firebase Console -> project "${projectId}" -> Authentication -> Sign-in method.`,
        'Click Google -> toggle Enable -> select support email -> Save.',
      ],
    };
  }

  if (code === 'auth/popup-blocked') {
    return {
      code,
      userMessage: inIframe
        ? 'Your browser blocked the Google sign-in popup inside this preview frame. Allow popups for this site or open the Admin Panel in a dedicated browser tab.'
        : 'Your browser blocked the Google sign-in popup. Allow popups for this site and click Sign in with Google again.',
      isUnauthorizedDomain: false,
      unauthorizedHostname: '',
      projectId,
      authDomain,
      consoleGuideSteps: [],
    };
  }

  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return {
      code,
      userMessage: 'Google sign-in popup was closed before completing sign-in. Click Sign in with Google to try again.',
      isUnauthorizedDomain: false,
      unauthorizedHostname: '',
      projectId,
      authDomain,
      consoleGuideSteps: [],
    };
  }

  if (code === 'auth/network-request-failed') {
    return {
      code,
      userMessage: 'Network error while reaching Google Authentication. Check your internet connection and try again.',
      isUnauthorizedDomain: false,
      unauthorizedHostname: '',
      projectId,
      authDomain,
      consoleGuideSteps: [],
    };
  }

  if (code === 'auth/user-disabled') {
    return {
      code,
      userMessage: 'This Google account is disabled in Firebase Authentication. Contact your Super Admin.',
      isUnauthorizedDomain: false,
      unauthorizedHostname: '',
      projectId,
      authDomain,
      consoleGuideSteps: [],
    };
  }

  const rawMsg = err instanceof Error ? err.message : String(err || '');
  return {
    code,
    userMessage: rawMsg || 'Google sign-in failed. Please try again.',
    isUnauthorizedDomain: false,
    unauthorizedHostname: '',
    projectId,
    authDomain,
    consoleGuideSteps: [],
  };
}
