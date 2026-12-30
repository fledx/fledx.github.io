export type FledxAppMode = 'rider' | 'admin' | 'forms' | 'mechanic' | 'code';

export const SHARED_CLOUD_RUN_ORIGIN =
  'https://ais-dev-ujix2lx3n3dkskc3ltnd7u-1008582889432.europe-west2.run.app';

export const PUBLIC_APPS_SCRIPT_ENDPOINT =
  'https://script.google.com/macros/s/AKfycbwltUiC965itXwiTvRmnIvX5Yk9SAa84qPEL1zCUxKsJYNfM-GNcNQBNJo4LPWyO7Cg/exec';

export function resolveStandaloneApp(
  pathname: string,
  hash = '',
  search = ''
): { app: FledxAppMode; mechDefaultTab: 'dashboard' | 'oil' } {
  const path = String(pathname || '/').toLowerCase();
  const h = String(hash || '').toLowerCase();
  const params = new URLSearchParams(String(search || ''));
  const mode = (params.get('app') || '').toLowerCase();
  const tabParam = (params.get('tab') || '').toLowerCase();

  // Match either root (/admin/) or repo-prefixed GitHub Pages paths (/my-repo/admin/)
  const hasSegment = (seg: string) =>
    new RegExp(`(^|/)${seg}(/|$)`).test(path) ||
    h.startsWith(`#/${seg}`) ||
    h.startsWith(`#${seg}`) ||
    mode === seg;

  if (hasSegment('forms')) {
    return { app: 'forms', mechDefaultTab: 'dashboard' };
  }
  if (hasSegment('admin')) {
    return { app: 'admin', mechDefaultTab: 'dashboard' };
  }
  if (hasSegment('oil-mechanic')) {
    return { app: 'mechanic', mechDefaultTab: 'oil' };
  }
  if (hasSegment('mechanic')) {
    return { app: 'mechanic', mechDefaultTab: tabParam === 'oil' ? 'oil' : 'dashboard' };
  }
  if (hasSegment('code') || hasSegment('setup')) {
    return { app: 'code', mechDefaultTab: 'dashboard' };
  }
  return { app: 'rider', mechDefaultTab: 'dashboard' };
}

export function normalizeBasePath(baseUrl?: string): string {
  const raw = String(baseUrl || '/').trim();
  if (!raw || raw === '/' || raw === './') return '/';
  const withLeading = raw.startsWith('/') ? raw : `/${raw}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

export function withBasePath(subpath: string, baseUrl?: string): string {
  const base = normalizeBasePath(baseUrl);
  const cleanSub = String(subpath || '').replace(/^\/+/, '');
  if (!cleanSub) return base;
  return `${base}${cleanSub}`;
}

export function isStaticNoServerHost(hostname?: string): boolean {
  const host = String(hostname || '').trim().toLowerCase();
  if (!host) return false;
  return host.endsWith('.github.io');
}

export function isCloudPreviewHost(hostname?: string): boolean {
  const host = String(hostname || '').trim().toLowerCase();
  if (!host) return false;
  return /^ais-(dev|pre)-[^.]+\.[^.]+\.run\.app$/.test(host);
}

export function isGasManagedHost(hostname?: string): boolean {
  return isStaticNoServerHost(hostname) || isCloudPreviewHost(hostname);
}

export function resolveServerApiUrl(
  apiPath: string,
  hostname?: string,
  remoteOrigin = SHARED_CLOUD_RUN_ORIGIN
): string {
  const cleanPath = apiPath.startsWith('/') ? apiPath : `/${apiPath}`;
  if (isStaticNoServerHost(hostname)) {
    return `${remoteOrigin.replace(/\/+$/, '')}${cleanPath}`;
  }
  return cleanPath;
}

const RETIRED_APPS_SCRIPT_URLS = new Set([
  'https://script.google.com/macros/s/AKfycbySCEichfbGBjnLzETaku0tTK6ukA7ytHUfX5lLCICTRjf4N_4hlPPCYHb6ACaemE07/exec',
  'https://script.google.com/macros/s/AKfycbzYUM4aQKuKVTOWkDH6oXhRMyr3PoJPwTeY7W2y0BjaIicD8-AuwDq3e_bQa-8rRKalDw/exec',
  'https://script.google.com/macros/s/AKfycbzz0LPYvQdbQiljD5BrZaGu68UydUmkoWS6HyOT7UkUinGu4g-H9C3WFU8HgbdCt6-J/exec',
  'https://script.google.com/macros/s/AKfycby3zndwLmyC93G4JMQO7lzWswkdf2Dhh3AKTAcGgIGogcM06nt7K6BFEXdBPgsRJp3A/exec',
  'https://script.google.com/macros/s/AKfycbxuhtitPc_u4C_ROO-amZN5rEFMItgk7A37GJh0kzDQ6RP8_zcCTFV-f7JgfZLD0jIB/exec',
]);

export function resolveDefaultApiEndpoint(
  hostname?: string,
  storedEndpoint?: string,
  remoteOrigin = SHARED_CLOUD_RUN_ORIGIN,
  publicAppsScriptEndpoint = PUBLIC_APPS_SCRIPT_ENDPOINT
): string {
  const cleanStored = String(storedEndpoint || '').trim();
  const isRetiredStored = RETIRED_APPS_SCRIPT_URLS.has(cleanStored);
  const isGasStored = /^https:\/\/script\.google\.com\//i.test(cleanStored) && !isRetiredStored;

  if (isGasManagedHost(hostname) && publicAppsScriptEndpoint) {
    return isGasStored ? cleanStored : publicAppsScriptEndpoint;
  }
  if (cleanStored && !isRetiredStored) return cleanStored;
  return resolveServerApiUrl('/api/fledx', hostname, remoteOrigin);
}

export function isStaticOrExternalGasBackend(
  hostname?: string,
  storedEndpoint?: string
): boolean {
  if (isGasManagedHost(hostname)) return true;
  let cleanStored = String(storedEndpoint || '').trim();
  if (!cleanStored && typeof localStorage !== 'undefined') {
    try {
      cleanStored = localStorage.getItem('fledx_api_endpoint') || '';
    } catch {
      cleanStored = '';
    }
  }
  return /^https:\/\/script\.google\.com\//i.test(cleanStored);
}
