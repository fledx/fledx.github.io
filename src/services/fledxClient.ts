import { readScopedToken, writeScopedToken, type FledxAuthScope } from '../utils/sessionTokenStore.ts';
import { isGasManagedHost, resolveDefaultApiEndpoint, resolveServerApiUrl } from '../utils/appRouting.ts';
import {
  classifyStartupFailure,
  isSafeReadAction,
  isTransientRetryableStatus,
} from '../utils/startupResilience.ts';
import { broadcastLocalSyncEvent } from '../hooks/useRealtimeSync.ts';
import {
  LONG_LIVED_READ_ACTIONS,
  buildReadCacheKey,
  getInMemoryReadCache,
  getReadCacheTtlMs,
  getTargetedInvalidationActions,
  inferModuleFromAction,
  invalidateFledxReadCache,
  readSessionRefCache,
  setInMemoryReadCache,
  writeSessionRefCache,
} from '../utils/gasCache.ts';

export { invalidateFledxReadCache };

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
}

const DEFAULT_API_TIMEOUT_MS = 35_000;
const UPLOAD_API_TIMEOUT_MS = 60_000;

const ENDPOINT_STORAGE_KEY = 'fledx_api_endpoint';
let endpointMemory = '';
const lastUnauthorizedAt: Partial<Record<FledxAuthScope, number>> = {};
let inFlightAdminRefresh: Promise<boolean> | null = null;
let inFlightFormsRefresh: Promise<boolean> | null = null;

const MAX_CONCURRENT_GAS_REQUESTS = 8;
let activeGasRequests = 0;
const gasWaitQueue: Array<() => void> = [];

const inFlightReadMap = new Map<string, Promise<ApiResponse<unknown>>>();

async function runWithGasLimit<R>(fn: () => Promise<R>, priority = false): Promise<R> {
  if (activeGasRequests >= MAX_CONCURRENT_GAS_REQUESTS) {
    await new Promise<void>((resolve) => {
      if (priority) {
        gasWaitQueue.unshift(resolve);
      } else {
        gasWaitQueue.push(resolve);
      }
    });
  }
  activeGasRequests++;
  try {
    return await fn();
  } finally {
    activeGasRequests--;
    const next = gasWaitQueue.shift();
    if (next) next();
  }
}

function notifyUnauthorized(scope: FledxAuthScope, message: string) {
  try {
    if (typeof window !== 'undefined') {
      const now = Date.now();
      const prev = lastUnauthorizedAt[scope] || 0;
      if (now - prev < 1500) return;
      lastUnauthorizedAt[scope] = now;
      window.dispatchEvent(new CustomEvent('fledx-unauthorized', { detail: { scope, message } }));
    }
  } catch {
    // Ignore custom event dispatch failures
  }
}

function notifyNetworkState(state: 'healthy' | 'degraded', message = '') {
  try {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('fledx-network-status', { detail: { state, message } }));
    }
  } catch {
    // Ignore event dispatch errors
  }
}

export function getBackendApiUrl(apiPath: string): string {
  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
  return resolveServerApiUrl(apiPath, hostname);
}

export function getHealthCheckUrl(): string {
  const endpoint = getApiEndpoint();
  if (/^https:\/\/script\.google\.com\//i.test(endpoint)) {
    return endpoint;
  }
  return getBackendApiUrl('/api/health');
}

export function isUsingAppsScriptBackend(): boolean {
  return /^https:\/\/script\.google\.com\//i.test(getApiEndpoint());
}

export function getApiEndpoint(): string {
  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
  if (endpointMemory) return endpointMemory;
  try {
    const stored = localStorage.getItem(ENDPOINT_STORAGE_KEY) || '';
    return resolveDefaultApiEndpoint(hostname, stored);
  } catch {
    return resolveDefaultApiEndpoint(hostname);
  }
}

export function setApiEndpoint(url: string) {
  const clean = url.trim();
  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
  const defaultRemote = getBackendApiUrl('/api/fledx');
  const isGasUrl = /^https:\/\/script\.google\.com\//i.test(clean);
  if (isGasManagedHost(hostname) && !isGasUrl) {
    endpointMemory = '';
  } else {
    endpointMemory = !clean || clean === '/api/fledx' || clean === defaultRemote ? '' : clean;
  }
  try {
    if (!endpointMemory) {
      localStorage.removeItem(ENDPOINT_STORAGE_KEY);
    } else {
      localStorage.setItem(ENDPOINT_STORAGE_KEY, endpointMemory);
    }
  } catch {
    // Ignore blocked storage access
  }
}

export function getRiderToken(): string {
  return readScopedToken('rider');
}

export function setRiderToken(token: string) {
  writeScopedToken('rider', token);
}

export function getAdminToken(): string {
  return readScopedToken('admin');
}

export function setAdminToken(token: string) {
  writeScopedToken('admin', token);
}

export function getFormsToken(): string {
  return readScopedToken('forms');
}

export function setFormsToken(token: string) {
  writeScopedToken('forms', token);
}

export function getMechanicToken(): string {
  return readScopedToken('mechanic');
}

export function setMechanicToken(token: string) {
  writeScopedToken('mechanic', token);
}

export function getOilMechanicToken(): string {
  return readScopedToken('oil-mechanic');
}

export function setOilMechanicToken(token: string) {
  writeScopedToken('oil-mechanic', token);
}

function resolveRequestTimeoutMs(action: string, payload: Record<string, unknown>): number {
  if (
    action === 'adminCommitFineImport' ||
    action === 'adminPreviewFineImport' ||
    action === 'bulkImportData' ||
    action === 'bulkUploadDocuments' ||
    action === 'uploadDocument' ||
    action === 'uploadProfilePhoto' ||
    Boolean(payload.Base64Data) ||
    Array.isArray(payload.AttachedFiles)
  ) {
    return UPLOAD_API_TIMEOUT_MS;
  }
  return DEFAULT_API_TIMEOUT_MS;
}

async function executeFledxFetch<T = unknown>(
  endpoint: string,
  action: string,
  sanitizedPayload: Record<string, unknown>,
  token: string,
  authScope: 'rider' | 'admin' | 'forms' | 'mechanic' | 'oil-mechanic' | 'none'
): Promise<{ json?: ApiResponse<T>; rawError?: string; httpStatus?: number; retryable?: boolean }> {
  const isExternalGas = endpoint.startsWith('http');
  const sendTokenInBody = Boolean(token && (isExternalGas || authScope !== 'oil-mechanic'));
  const body = {
    action,
    ...(sendTokenInBody ? { token } : {}),
    ...sanitizedPayload,
  };
  const headers: Record<string, string> = isExternalGas
    ? {
        // Keep this a CORS simple request so Google Apps Script never fails an OPTIONS preflight
        'Content-Type': 'text/plain;charset=utf-8',
      }
    : {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      };
  if (token && !isExternalGas) {
    headers.Authorization = `Bearer ${token}`;
  }

  const executeOnce = async (): Promise<{
    json?: ApiResponse<T>;
    rawError?: string;
    httpStatus?: number;
    retryable?: boolean;
  }> => {
    const controller = new AbortController();
    const timeoutMs = resolveRequestTimeoutMs(action, sanitizedPayload);
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        ...(isExternalGas ? {} : { cache: 'no-store' as RequestCache }),
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      const text = await res.text();
      try {
        const parsed = JSON.parse(text) as ApiResponse<T>;
        notifyNetworkState('healthy');
        return { json: parsed, httpStatus: res.status };
      } catch {
        const info = classifyStartupFailure(null, res.status);
        notifyNetworkState('degraded', info.guidance);
        return {
          httpStatus: res.status,
          retryable: isTransientRetryableStatus(res.status),
          rawError:
            res.status === 404
              ? 'API endpoint not found (404). Please verify backend status.'
              : info.guidance,
        };
      }
    } catch (err) {
      const info = classifyStartupFailure(err);
      notifyNetworkState('degraded', info.guidance);
      return {
        rawError: info.guidance,
        retryable: info.retryable,
      };
    } finally {
      clearTimeout(timer);
    }
  };

  const isPriorityGasAction =
    !isSafeReadAction(action) ||
    action === 'getMyConversation' ||
    action === 'getAllConversations' ||
    action === 'getAdminDashboard' ||
    action === 'getRiderDashboard' ||
    action === 'getMechanicDashboard' ||
    action === 'getMechanicDutyState' ||
    action === 'getOilChangeStatus' ||
    action === 'getMyOilChangeRequests' ||
    action === 'getAllRiders' ||
    action === 'getAllBikes' ||
    action === 'getLiveAssignments' ||
    action === 'searchRiders' ||
    action === 'searchBikes' ||
    action === 'getDropdownData' ||
    action === 'validateAdminSession' ||
    action === 'validateSession' ||
    action === 'validateRiderSession' ||
    action === 'validateMechanicSession';

  return isExternalGas ? runWithGasLimit(executeOnce, isPriorityGasAction) : executeOnce();
}

export async function refreshAdminSessionClient(): Promise<boolean> {
  const token = getAdminToken();
  if (!token) return false;
  if (inFlightAdminRefresh) return inFlightAdminRefresh;

  inFlightAdminRefresh = (async () => {
    try {
      const endpoint = getApiEndpoint();
      const deviceInfo = typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 120) : 'Admin Web';
      const out = await executeFledxFetch<{ token?: string }>(
        endpoint,
        'refreshAdminSession',
        { DeviceInfo: deviceInfo },
        token,
        'admin'
      );
      if (out.json?.success) {
        if (out.json.data?.token) {
          setAdminToken(out.json.data.token);
        }
        return true;
      }
      return false;
    } catch {
      return false;
    } finally {
      inFlightAdminRefresh = null;
    }
  })();

  return inFlightAdminRefresh;
}

export async function refreshFormsSessionClient(): Promise<boolean> {
  const token = getFormsToken();
  if (!token) return false;
  if (inFlightFormsRefresh) return inFlightFormsRefresh;

  inFlightFormsRefresh = (async () => {
    try {
      const endpoint = getApiEndpoint();
      const deviceInfo = typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 120) : 'Forms Web';
      const out = await executeFledxFetch<{ token?: string }>(
        endpoint,
        'refreshAdminSession',
        { DeviceInfo: deviceInfo },
        token,
        'forms'
      );
      if (out.json?.success) {
        if (out.json.data?.token) {
          setFormsToken(out.json.data.token);
        }
        return true;
      }
      return false;
    } catch {
      return false;
    } finally {
      inFlightFormsRefresh = null;
    }
  })();

  return inFlightFormsRefresh;
}

export async function callFledxApi<T = unknown>(
  action: string,
  payload: Record<string, unknown> = {},
  authScope: 'rider' | 'admin' | 'forms' | 'mechanic' | 'oil-mechanic' | 'none' = 'none',
  options?: { bypassCache?: boolean }
): Promise<ApiResponse<T>> {
  const endpoint = getApiEndpoint();
  const payloadToken = typeof payload.token === 'string' ? payload.token.trim() : '';
  const scopedToken =
    authScope === 'rider'
      ? getRiderToken()
      : authScope === 'admin'
      ? getAdminToken()
      : authScope === 'forms'
      ? getFormsToken()
      : authScope === 'mechanic'
      ? getMechanicToken()
      : authScope === 'oil-mechanic'
      ? getOilMechanicToken()
      : '';
  const token = scopedToken || payloadToken;

  if (authScope !== 'none' && !token) {
    const msg = `UNAUTHORIZED: Missing ${authScope === 'admin' ? 'admin' : authScope} session. Please sign in again.`;
    notifyUnauthorized(authScope, msg);
    return {
      success: false,
      message: msg,
      data: null as T,
    };
  }

  const sanitizedPayload = { ...payload };
  if ('token' in sanitizedPayload && !String(sanitizedPayload.token || '').trim()) {
    delete sanitizedPayload.token;
  }

  const isExternalGas = endpoint.startsWith('http');
  const isSafeRead = isSafeReadAction(action);
  const cacheTtlMs = isSafeRead ? getReadCacheTtlMs(action, isExternalGas) : 0;
  const cacheKey = isSafeRead ? buildReadCacheKey(endpoint, action, authScope, sanitizedPayload) : '';
  const bypassCache = Boolean(options?.bypassCache);

  if (isSafeRead && !bypassCache && cacheTtlMs > 0) {
    const now = Date.now();
    const memHit = getInMemoryReadCache<ApiResponse<T>>(cacheKey, now);
    if (memHit) {
      return memHit;
    }
    if (LONG_LIVED_READ_ACTIONS.has(action)) {
      const sessHit = readSessionRefCache<ApiResponse<T>>(cacheKey, now);
      if (sessHit && sessHit.success) {
        setInMemoryReadCache(cacheKey, sessHit, cacheTtlMs, now);
        return sessHit;
      }
    }
  }

  if (isSafeRead && !bypassCache && cacheKey) {
    const existingFlight = inFlightReadMap.get(cacheKey);
    if (existingFlight) {
      return existingFlight as Promise<ApiResponse<T>>;
    }
  }

  const runRequest = async (): Promise<ApiResponse<T>> => {
    try {
      let first = await executeFledxFetch<T>(endpoint, action, sanitizedPayload, token, authScope);

      // Automatically retry safe read/auth-check actions once on cold-start 502/503/timeout (never retry mutations)
      if (!first.json && first.retryable && isSafeRead) {
        await new Promise((resolve) => setTimeout(resolve, 350));
        first = await executeFledxFetch<T>(endpoint, action, sanitizedPayload, token, authScope);
      }

      if (!first.json) {
        return {
          success: false,
          message: first.rawError || 'Server is temporarily unavailable. Please retry.',
          data: null as T,
        };
      }

      let json = first.json;
      const isUnauthorized = Boolean(!json.success && json.message && json.message.toUpperCase().includes('UNAUTHORIZED'));
      const isExplicitlyRevoked = Boolean(
        json.message && /revoked|signed out|inactive/i.test(json.message)
      );

      if (
        isUnauthorized &&
        !isExplicitlyRevoked &&
        (authScope === 'admin' || authScope === 'forms') &&
        action !== 'refreshAdminSession' &&
        action !== 'adminLogout' &&
        action !== 'adminLogin'
      ) {
        const recovered = authScope === 'forms'
          ? await refreshFormsSessionClient()
          : await refreshAdminSessionClient();
        if (recovered) {
          const retryToken = (authScope === 'forms' ? getFormsToken() : getAdminToken()) || token;
          const retry = await executeFledxFetch<T>(endpoint, action, sanitizedPayload, retryToken, authScope);
          if (retry.json) {
            json = retry.json;
          }
        }
      }

      if (!json.success && json.message && json.message.toUpperCase().includes('UNAUTHORIZED')) {
        if (authScope !== 'none') {
          writeScopedToken(authScope, '');
          notifyUnauthorized(authScope, json.message);
        }
      }
      if (json.success && !isSafeRead) {
        const clearsLongRef =
          action === 'manageDropdowns' ||
          action === 'updateSettings' ||
          action === 'adminSavePart' ||
          action === 'adminTogglePartStatus';
        const targetedActions = getTargetedInvalidationActions(action);
        invalidateFledxReadCache(clearsLongRef, targetedActions, !clearsLongRef && !targetedActions);
        if (
          action !== 'markNotificationRead' &&
          action !== 'markAdminConversationRead' &&
          action !== 'markMechanicNotificationRead'
        ) {
          broadcastLocalSyncEvent({
            module: inferModuleFromAction(action),
            action,
            sourceApp: authScope,
          });
        }
      } else if (json.success && isSafeRead && cacheTtlMs > 0 && cacheKey) {
        const now = Date.now();
        setInMemoryReadCache(cacheKey, json, cacheTtlMs, now);
        if (LONG_LIVED_READ_ACTIONS.has(action)) {
          writeSessionRefCache(cacheKey, json, cacheTtlMs, now);
        }
      }
      return json;
    } catch (err) {
      const info = classifyStartupFailure(err);
      return {
        success: false,
        message: info.guidance,
        data: null as T,
      };
    }
  };

  if (isSafeRead && cacheKey) {
    const promise = runRequest().finally(() => {
      if (inFlightReadMap.get(cacheKey) === promise) {
        inFlightReadMap.delete(cacheKey);
      }
    });
    inFlightReadMap.set(cacheKey, promise as Promise<ApiResponse<unknown>>);
    return promise;
  }

  return runRequest();
}

export function getSecureFileUrl(
  fileId: string,
  scope: 'rider' | 'admin' | 'forms' | 'mechanic' | 'oil-mechanic',
  options?: { download?: boolean }
): string {
  const token =
    scope === 'rider'
      ? getRiderToken()
      : scope === 'forms'
      ? getFormsToken()
      : scope === 'mechanic'
      ? getMechanicToken()
      : scope === 'oil-mechanic'
      ? getOilMechanicToken()
      : getAdminToken();
  const dlParam = options?.download ? '&download=1' : '';
  return getBackendApiUrl(`/api/files/${encodeURIComponent(fileId)}?token=${encodeURIComponent(token)}${dlParam}`);
}

function inferClientMimeType(rawMimeType: string, fileName?: string): string {
  let mime = String(rawMimeType || '').split(';')[0].trim().toLowerCase();
  if (mime === 'image/jpg') mime = 'image/jpeg';
  if (!mime || mime === 'application/octet-stream') {
    const name = String(fileName || '').trim().toLowerCase();
    if (/\.pdf$/.test(name)) return 'application/pdf';
    if (/\.png$/.test(name)) return 'image/png';
    if (/\.webp$/.test(name)) return 'image/webp';
    if (/\.jpe?g$/.test(name)) return 'image/jpeg';
  }
  return mime || 'application/octet-stream';
}

export async function fetchSecureFileBlobWithMeta(
  fileId: string,
  scope: 'rider' | 'admin' | 'forms' | 'mechanic' | 'oil-mechanic',
  options?: { download?: boolean }
): Promise<{ blobUrl: string; mimeType: string; fileName?: string; driveFileId?: string; uploadDate?: string }> {
  const cleanId = String(fileId || '').trim();
  if (!cleanId) {
    throw new Error('Document file ID is missing. Please refresh or re-upload the document.');
  }
  if (isUsingAppsScriptBackend()) {
    const res = await callFledxApi<{
      DocumentID?: string;
      FileID?: string;
      DriveFileID?: string;
      FileName?: string;
      MimeType?: string;
      UploadDate?: string;
      Base64Data?: string;
    }>('getDocumentSecurely', { DocumentID: cleanId, FileID: cleanId }, scope);

    if (!res.success || !res.data?.Base64Data) {
      throw new Error(
        res.message || 'Unable to access protected document file. Check your session or assignment permissions.'
      );
    }

    const rawBase64 = String(res.data.Base64Data || '').trim();
    const cleanBase64 = (rawBase64.includes(',') ? rawBase64.split(',')[1] : rawBase64).replace(/\s+/g, '');
    const binary = atob(cleanBase64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const fileName = res.data.FileName ? String(res.data.FileName) : undefined;
    const mimeType = inferClientMimeType(String(res.data.MimeType || ''), fileName);
    const blob = new Blob([bytes], { type: mimeType });
    return {
      blobUrl: URL.createObjectURL(blob),
      mimeType,
      fileName,
      driveFileId: res.data.DriveFileID ? String(res.data.DriveFileID) : undefined,
      uploadDate: res.data.UploadDate ? String(res.data.UploadDate) : undefined,
    };
  }

  const token =
    scope === 'rider'
      ? getRiderToken()
      : scope === 'forms'
      ? getFormsToken()
      : scope === 'mechanic'
      ? getMechanicToken()
      : scope === 'oil-mechanic'
      ? getOilMechanicToken()
      : getAdminToken();
  const url = getBackendApiUrl(`/api/files/${encodeURIComponent(fileId)}${options?.download ? '?download=1' : ''}`);
  const res = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    throw new Error('Unable to access protected document file. Check your session or assignment permissions.');
  }
  const blob = await res.blob();
  const contentType = res.headers.get('content-type') || blob.type || 'application/octet-stream';
  const disposition = res.headers.get('content-disposition') || '';
  const match = disposition.match(/filename="([^"]+)"/i);
  return {
    blobUrl: URL.createObjectURL(blob),
    mimeType: contentType.split(';')[0].trim(),
    fileName: match ? match[1] : undefined,
  };
}

export async function fetchSecureFileBlobUrl(
  fileId: string,
  scope: 'rider' | 'admin' | 'forms' | 'mechanic' | 'oil-mechanic'
): Promise<string> {
  const { blobUrl } = await fetchSecureFileBlobWithMeta(fileId, scope);
  return blobUrl;
}

export async function downloadSecureFile(
  fileId: string,
  scope: 'rider' | 'admin' | 'forms' | 'mechanic' | 'oil-mechanic',
  fallbackFileName?: string
): Promise<void> {
  const dl = await fetchSecureFileBlobWithMeta(fileId, scope, { download: true });
  const a = document.createElement('a');
  a.href = dl.blobUrl;
  a.download = dl.fileName || fallbackFileName || `${fileId}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(dl.blobUrl), 2500);
}

export interface FileServerMeta {
  fileId: string;
  fileName: string;
  mimeType: string;
  driveFileId: string;
  driveSyncStatus: string;
  uploadError: string;
  fileUrl: string;
  uploadDate: string;
  bikeNumber: string;
  riderId: string;
  oilChangeRecordId: string;
  hasLocalDiskFile: boolean;
  driveAccess: {
    checked: boolean;
    accessible: boolean;
    error?: string;
    mimeType?: string;
  };
}

export async function fetchFileServerMeta(
  fileId: string,
  scope: 'rider' | 'admin' | 'forms' | 'mechanic' | 'oil-mechanic'
): Promise<FileServerMeta | null> {
  if (isUsingAppsScriptBackend()) {
    return null;
  }
  const token =
    scope === 'rider'
      ? getRiderToken()
      : scope === 'forms'
      ? getFormsToken()
      : scope === 'mechanic'
      ? getMechanicToken()
      : scope === 'oil-mechanic'
      ? getOilMechanicToken()
      : getAdminToken();
  try {
    const res = await fetch(getBackendApiUrl(`/api/files/${encodeURIComponent(fileId)}/meta`), {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.success && json.data ? (json.data as FileServerMeta) : null;
  } catch {
    return null;
  }
}

export function fileToBase64(file: File): Promise<{ base64: string; mimeType: string; fileName: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve({
        base64,
        mimeType: inferClientMimeType(file.type, file.name),
        fileName: file.name,
      });
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}
