export const LONG_LIVED_READ_ACTIONS = new Set([
  'getDropdownData',
  'getPublicConfig',
  'getSettings',
  'getPartsCatalogue',
  'getChatCounterparty',
  'getAppDownloads',
]);

// Realtime messaging/alert endpoints should always stay fresh when explicitly fetched
export const REALTIME_UNCACHED_ACTIONS = new Set([
  'getMyConversation',
  'getAllConversations',
  'getUnreadMessageCount',
  'getMyNotifications',
  'getMechanicNotifications',
  'riderGetMyTrackingState',
  'adminGetLiveRiderTracking',
  'adminGetRiderTrackerProfile',
  'adminGetRiderLocationHistory',
  'adminGetTrackingAlerts',
]);

export const LONG_LIVED_TTL_MS = 10 * 60 * 1000; // 10 minutes
export const SHORT_GAS_READ_TTL_MS = 30 * 1000; // 30 seconds on Apps Script mode (invalidated immediately on mutations/sync events)
const MAX_MEMORY_CACHE_ENTRIES = 160;

export const ACTION_INVALIDATION_MAP: Record<string, string[]> = {
  // Chat
  sendChatMessage: ['getMyConversation', 'getAllConversations', 'getUnreadMessageCount'],
  sendAdminMessage: ['getAllConversations', 'getMyConversation', 'getUnreadMessageCount', 'getRiderDashboard'],
  markAdminConversationRead: ['getAllConversations', 'getUnreadMessageCount'],
  // Notifications
  markNotificationRead: ['getMyNotifications', 'getRiderDashboard'],
  markMechanicNotificationRead: ['getMechanicNotifications', 'getMechanicDashboard'],
  // Riders
  registerRider: ['getAllRiders', 'searchRiders', 'getAdminDashboard', 'adminGetRiderAccounts'],
  approveRider: ['getAllRiders', 'searchRiders', 'getAdminDashboard', 'getRiderDashboard', 'adminGetRiderAccounts'],
  rejectRider: ['getAllRiders', 'searchRiders', 'getAdminDashboard', 'getRiderDashboard', 'adminGetRiderAccounts'],
  suspendRider: ['getAllRiders', 'searchRiders', 'getAdminDashboard', 'getRiderDashboard', 'adminGetRiderAccounts'],
  adminAddRider: ['getAllRiders', 'searchRiders', 'getAdminDashboard', 'adminGetRiderAccounts'],
  adminUpdateRider: ['getAllRiders', 'searchRiders', 'getAdminDashboard', 'getRiderDashboard', 'adminGetRiderAccounts'],
  adminSetRiderAccountStatus: ['getAllRiders', 'searchRiders', 'getAdminDashboard', 'adminGetRiderAccounts'],
  updateRiderProfile: ['getAllRiders', 'searchRiders', 'getRiderDashboard', 'getRiderProfile'],
  uploadProfilePhoto: ['getAllRiders', 'getRiderDashboard', 'getRiderProfile'],
  // Bikes & Assignments
  addBike: ['getAllBikes', 'searchBikes', 'getAvailableBikes', 'getCompleteBikeInventory', 'getAdminDashboard'],
  updateBike: ['getAllBikes', 'searchBikes', 'getAvailableBikes', 'getCompleteBikeInventory', 'getLiveAssignments', 'getAdminDashboard', 'getRiderDashboard'],
  submitParkingTransfer: ['getAllBikes', 'searchBikes', 'getAvailableBikes', 'getCompleteBikeInventory', 'getAdminDashboard'],
  submitBikeDamageReport: ['getAllBikes', 'getCompleteBikeInventory', 'getMaintenanceHistory', 'getAdminDashboard'],
  createHandover: ['getLiveAssignments', 'getAllBikes', 'searchBikes', 'getAvailableBikes', 'getAllRiders', 'searchRiders', 'getCompleteBikeInventory', 'getAdminDashboard', 'getRiderDashboard'],
  createReceiving: ['getLiveAssignments', 'getAllBikes', 'searchBikes', 'getAvailableBikes', 'getAllRiders', 'searchRiders', 'getCompleteBikeInventory', 'getPenaltyRecords', 'getAdminDashboard', 'getRiderDashboard'],
  createBikeInspection: ['getBikeInspections', 'getMaintenanceHistory', 'getAllBikes', 'searchBikes', 'getAvailableBikes', 'getCompleteBikeInventory', 'getAdminDashboard'],
  resolveMaintenance: ['getMaintenanceHistory', 'getBikeInspections', 'getAllBikes', 'getAvailableBikes', 'getCompleteBikeInventory', 'getAdminDashboard'],
  // Oil change
  submitOilChangeRequest: ['getOilChangeRequests', 'getMyOilChangeRequests', 'getOilChangeStatus', 'getAdminDashboard', 'getRiderDashboard'],
  adminReviewOilRequest: ['getOilChangeRequests', 'getMechanicOilRequests', 'getMyOilChangeRequests', 'getOilChangeStatus', 'getAdminDashboard', 'getRiderDashboard', 'getMechanicDashboard'],
  adminVerifyOilCompletion: ['getOilChangeRequests', 'getOilChangeInvoices', 'getMechanicOilRequests', 'getMyOilChangeRequests', 'getOilChangeStatus', 'getAdminDashboard', 'getRiderDashboard', 'getMechanicDashboard'],
  approveOilChange: ['getOilChangeRequests', 'getMechanicOilRequests', 'getMyOilChangeRequests', 'getOilChangeStatus', 'getAdminDashboard', 'getRiderDashboard', 'getMechanicDashboard'],
  rejectOilChange: ['getOilChangeRequests', 'getMechanicOilRequests', 'getMyOilChangeRequests', 'getOilChangeStatus', 'getAdminDashboard', 'getRiderDashboard', 'getMechanicDashboard'],
  attachOilChangeFiles: ['getOilChangeRequests', 'getOilChangeInvoices', 'getDriveFilesRegistry', 'getMechanicOilRequests', 'getMyOilChangeRequests'],
  addOilBaseline: ['getOilBaselines', 'getOilChangeStatus', 'getAdminDashboard'],
  deleteOilBaseline: ['getOilBaselines', 'getOilChangeStatus', 'getAdminDashboard'],
  // Mechanics
  mechanicStartDuty: ['getMechanicDutyState', 'adminGetMechanicDutyRecords', 'getMechanicDashboard'],
  mechanicEndDuty: ['getMechanicDutyState', 'adminGetMechanicDutyRecords', 'getMechanicDashboard'],
  mechanicCheckIn: ['getMechanicAttendance', 'adminGetMechanicAttendance', 'getMechanicDashboard'],
  mechanicCheckOut: ['getMechanicAttendance', 'adminGetMechanicAttendance', 'getMechanicDashboard'],
  mechanicBreakToggle: ['getMechanicAttendance', 'adminGetMechanicAttendance', 'getMechanicDashboard'],
  mechanicRequestOvertime: ['getMechanicOvertime', 'adminGetMechanicOvertime', 'getMechanicDashboard'],
  mechanicUpdateJobStatus: ['getMechanicJobs', 'adminGetMechanicJobs', 'getMechanicDashboard', 'getAdminDashboard'],
  // Documents & Requests & Penalties
  uploadDocument: ['getAllDocuments', 'getDriveFilesRegistry', 'getMyDocuments', 'getAdminDashboard', 'getRiderDashboard'],
  replaceDocument: ['getAllDocuments', 'getDriveFilesRegistry', 'getMyDocuments', 'getAdminDashboard', 'getRiderDashboard'],
  reviewDocument: ['getAllDocuments', 'getMyDocuments', 'getAdminDashboard', 'getRiderDashboard'],
  bulkUploadDocuments: ['getAllDocuments', 'getDriveFilesRegistry', 'getMyDocuments', 'getAdminDashboard'],
  submitRequest: ['getAllRequests', 'getMyRequests', 'getAdminDashboard', 'getRiderDashboard'],
  reviewRequest: ['getAllRequests', 'getMyRequests', 'getAdminDashboard', 'getRiderDashboard'],
  createPenalty: ['getPenaltyRecords', 'getMyPenalties', 'getAdminDashboard', 'getRiderDashboard'],
  reviewPenalty: ['getPenaltyRecords', 'getMyPenalties', 'getAdminDashboard', 'getRiderDashboard'],
  recordPenaltyPayment: ['getPenaltyRecords', 'getMyPenalties', 'getAdminDashboard', 'getRiderDashboard'],
  updatePenaltyRecord: ['getPenaltyRecords', 'getMyPenalties', 'getAdminDashboard', 'getRiderDashboard'],
  // Parts & Repairs
  adminSavePart: ['getPartsCatalogue', 'adminGetPartsAndRepairRequests', 'getMyPartsAndRepairRequests'],
  adminTogglePartStatus: ['getPartsCatalogue', 'adminGetPartsAndRepairRequests', 'getMyPartsAndRepairRequests'],
  submitPartRequest: ['adminGetPartsAndRepairRequests', 'getMyPartsAndRepairRequests', 'getAdminDashboard'],
  submitRepairRequest: ['adminGetPartsAndRepairRequests', 'getMyPartsAndRepairRequests', 'getAdminDashboard'],
  // Fines
  riderSubmitFinePayment: ['adminGetFineDashboard', 'adminGetFines', 'adminGetFinePayments', 'riderGetMyFines', 'getRiderDashboard'],
  riderSubmitFineDispute: ['adminGetFineDashboard', 'adminGetFineDisputes', 'riderGetMyDisputes', 'riderGetMyFines'],
  adminVerifyFinePayment: ['adminGetFineDashboard', 'adminGetFines', 'adminGetFinePayments', 'riderGetMyFines', 'getRiderDashboard'],
  adminReviewFineDispute: ['adminGetFineDashboard', 'adminGetFineDisputes', 'riderGetMyDisputes', 'riderGetMyFines'],
  // Live GPS Tracking
  riderStartDuty: ['riderGetMyTrackingState', 'adminGetLiveRiderTracking', 'adminGetRiderTrackerProfile', 'adminGetTrackingAlerts'],
  riderEndDuty: ['riderGetMyTrackingState', 'adminGetLiveRiderTracking', 'adminGetRiderTrackerProfile', 'adminGetTrackingAlerts'],
  riderUpdateLiveLocation: ['riderGetMyTrackingState', 'adminGetLiveRiderTracking', 'adminGetRiderTrackerProfile', 'adminGetRiderLocationHistory'],
  riderBatchSyncLocations: ['riderGetMyTrackingState', 'adminGetLiveRiderTracking', 'adminGetRiderLocationHistory', 'adminGetTrackingAlerts'],
  riderSendHeartbeat: ['riderGetMyTrackingState', 'adminGetLiveRiderTracking', 'adminGetRiderTrackerProfile', 'adminGetTrackingAlerts'],
  adminAcknowledgeTrackingAlert: ['adminGetTrackingAlerts', 'adminGetLiveRiderTracking'],
  adminUpdateTrackingRetentionPolicy: ['adminGetTrackingAlerts', 'adminGetLiveRiderTracking', 'adminGetRiderLocationHistory'],
};

export const MODULE_INVALIDATION_MAP: Record<string, string[]> = {
  Riders: ['getAllRiders', 'searchRiders', 'getAdminDashboard', 'getRiderDashboard', 'adminGetRiderAccounts'],
  Bikes: ['getAllBikes', 'searchBikes', 'getAvailableBikes', 'getCompleteBikeInventory', 'getLiveAssignments', 'getAdminDashboard', 'getRiderDashboard'],
  Live_Assigned_Bikes: ['getLiveAssignments', 'getAllBikes', 'searchBikes', 'getAvailableBikes', 'getAdminDashboard', 'getRiderDashboard'],
  Handover: ['getLiveAssignments', 'getAllBikes', 'getAllRiders', 'getCompleteBikeInventory', 'getAdminDashboard', 'getRiderDashboard'],
  Receiving: ['getLiveAssignments', 'getAllBikes', 'getAllRiders', 'getCompleteBikeInventory', 'getAdminDashboard', 'getRiderDashboard'],
  Bike_Inspections: ['getBikeInspections', 'getMaintenanceHistory', 'getAllBikes', 'getAdminDashboard'],
  Maintenance_History: ['getMaintenanceHistory', 'getBikeInspections', 'getAllBikes', 'getAdminDashboard'],
  Oil_Change: ['getOilChangeRequests', 'getMechanicOilRequests', 'getMyOilChangeRequests', 'getOilChangeStatus', 'getOilChangeInvoices', 'getAdminDashboard', 'getRiderDashboard', 'getMechanicDashboard'],
  Oil_Baseline_KM: ['getOilBaselines', 'getOilChangeStatus', 'getAdminDashboard'],
  Oil_Change_Invoices: ['getOilChangeInvoices', 'getOilChangeRequests', 'getAdminDashboard'],
  Chat_Messages: ['getMyConversation', 'getAllConversations', 'getUnreadMessageCount', 'getRiderDashboard'],
  Notifications: ['getMyNotifications', 'getMechanicNotifications', 'getRiderDashboard', 'getMechanicDashboard'],
  Documents: ['getAllDocuments', 'getDriveFilesRegistry', 'getMyDocuments', 'getAdminDashboard', 'getRiderDashboard'],
  Drive_Files: ['getDriveFilesRegistry', 'getAllDocuments'],
  Requests: ['getAllRequests', 'getMyRequests', 'getAdminDashboard', 'getRiderDashboard'],
  Penalty_Records: ['getPenaltyRecords', 'getMyPenalties', 'getAdminDashboard', 'getRiderDashboard'],
  Mechanics: ['adminGetAllMechanics', 'getMechanicDashboard', 'getAdminDashboard'],
  Mechanic_Jobs: ['adminGetMechanicJobs', 'getMechanicJobs', 'getMechanicDashboard', 'getAdminDashboard'],
  Mechanic_Attendance: ['adminGetMechanicAttendance', 'getMechanicAttendance', 'getMechanicDashboard'],
  Mechanic_Duty: ['adminGetMechanicDutyRecords', 'getMechanicDutyState', 'getMechanicDashboard'],
  Mechanic_Overtime: ['adminGetMechanicOvertime', 'getMechanicOvertime', 'getMechanicDashboard'],
  Emergency_Alerts: ['getEmergencyAlerts', 'adminGetSentAlerts', 'getAdminDashboard'],
  Team_Contacts: ['adminGetTeamContacts', 'getTeamContacts'],
  Fine_Records: ['adminGetFineDashboard', 'adminGetFines', 'adminGetMonthlyFineReports', 'riderGetMyFines', 'getAdminDashboard', 'getRiderDashboard'],
  Fine_Payments: ['adminGetFinePayments', 'adminGetFineDashboard', 'adminGetFines', 'riderGetMyFines'],
  Fine_Disputes: ['adminGetFineDisputes', 'adminGetFineDashboard', 'riderGetMyDisputes', 'riderGetMyFines'],
  Oil_Change_Parts: ['getPartsCatalogue', 'adminGetPartsAndRepairRequests', 'getMyPartsAndRepairRequests'],
  Rider_Part_Requests: ['adminGetPartsAndRepairRequests', 'getMyPartsAndRepairRequests', 'getAdminDashboard'],
  Repair_Requests: ['adminGetPartsAndRepairRequests', 'getMyPartsAndRepairRequests', 'getAdminDashboard'],
  Projects: ['getDropdownData'],
  Rider_Live_Locations: ['adminGetLiveRiderTracking', 'adminGetRiderTrackerProfile', 'riderGetMyTrackingState'],
  Rider_Location_History: ['adminGetRiderLocationHistory', 'riderGetMyTrackingState'],
  Rider_Device_Status: ['adminGetLiveRiderTracking', 'adminGetRiderTrackerProfile', 'riderGetMyTrackingState'],
  Rider_Tracking_Alerts: ['adminGetTrackingAlerts', 'adminGetLiveRiderTracking'],
  tracking: ['adminGetLiveRiderTracking', 'adminGetRiderTrackerProfile', 'adminGetTrackingAlerts', 'riderGetMyTrackingState'],
  Bike_Brands: ['getDropdownData'],
  Bike_Owners: ['getDropdownData'],
  Work_Locations: ['getDropdownData'],
  Settings: ['getSettings', 'getAdminDashboard'],
};

const ACTION_INVALIDATION_NORMALIZED_MAP: Record<string, string[]> = Object.fromEntries(
  Object.entries(ACTION_INVALIDATION_MAP).map(([k, v]) => [k.toLowerCase(), v])
);
const MODULE_INVALIDATION_NORMALIZED_MAP: Record<string, string[]> = Object.fromEntries(
  Object.entries(MODULE_INVALIDATION_MAP).map(([k, v]) => [k.toLowerCase(), v])
);

function normalizeActionOrModuleKey(raw?: string): string {
  return String(raw || '')
    .trim()
    .replace(/[\s_-]+/g, '')
    .toLowerCase();
}

export function getTargetedInvalidationActions(action?: string, moduleName?: string): string[] | undefined {
  const cleanAction = String(action || '').trim();
  if (cleanAction) {
    if (ACTION_INVALIDATION_MAP[cleanAction]) return ACTION_INVALIDATION_MAP[cleanAction];
    const lower = cleanAction.toLowerCase();
    if (ACTION_INVALIDATION_NORMALIZED_MAP[lower]) return ACTION_INVALIDATION_NORMALIZED_MAP[lower];
    const compact = normalizeActionOrModuleKey(cleanAction);
    if (ACTION_INVALIDATION_NORMALIZED_MAP[compact]) return ACTION_INVALIDATION_NORMALIZED_MAP[compact];
    const alias: Record<string, string> = {
      add_rider: 'adminaddrider',
      add_rider_v2: 'adminaddrider',
      update_rider: 'adminupdaterider',
      set_rider_account_status: 'adminsetrideraccountstatus',
      reactivate_rider: 'suspendrider',
    };
    if (alias[lower] && ACTION_INVALIDATION_NORMALIZED_MAP[alias[lower]]) {
      return ACTION_INVALIDATION_NORMALIZED_MAP[alias[lower]];
    }
  }
  const cleanModule = String(moduleName || '').trim();
  if (cleanModule) {
    if (MODULE_INVALIDATION_MAP[cleanModule]) return MODULE_INVALIDATION_MAP[cleanModule];
    const lowerMod = cleanModule.toLowerCase();
    if (MODULE_INVALIDATION_NORMALIZED_MAP[lowerMod]) return MODULE_INVALIDATION_NORMALIZED_MAP[lowerMod];
    const compactMod = normalizeActionOrModuleKey(cleanModule);
    for (const [k, v] of Object.entries(MODULE_INVALIDATION_MAP)) {
      if (normalizeActionOrModuleKey(k) === compactMod) return v;
    }
  }
  return undefined;
}

const DROPDOWN_SESSION_PREFIX = 'fledx_ref_cache_v1:';
const inMemoryReadCache = new Map<string, { value: unknown; expiresAt: number }>();

export function getInMemoryReadCache<T = unknown>(key: string, now = Date.now()): T | null {
  const hit = inMemoryReadCache.get(key);
  if (!hit) return null;
  if (hit.expiresAt <= now) {
    inMemoryReadCache.delete(key);
    return null;
  }
  return hit.value as T;
}

export function setInMemoryReadCache<T = unknown>(
  key: string,
  value: T,
  ttlMs: number,
  now = Date.now()
): void {
  if (!key || ttlMs <= 0) return;
  if (inMemoryReadCache.size >= MAX_MEMORY_CACHE_ENTRIES) {
    for (const [k, entry] of inMemoryReadCache.entries()) {
      if (entry.expiresAt <= now) {
        inMemoryReadCache.delete(k);
      }
    }
    if (inMemoryReadCache.size >= MAX_MEMORY_CACHE_ENTRIES) {
      const oldestKey = inMemoryReadCache.keys().next().value;
      if (oldestKey) inMemoryReadCache.delete(oldestKey);
    }
  }
  inMemoryReadCache.set(key, { value, expiresAt: now + ttlMs });
}

export function invalidateFledxReadCache(
  clearSessionRef = false,
  onlyActions?: string[],
  preserveLongLived = false
): void {
  if (Array.isArray(onlyActions) && onlyActions.length > 0) {
    const targets = onlyActions.map((a) => `::${a}::`);
    for (const key of inMemoryReadCache.keys()) {
      if (targets.some((t) => key.includes(t))) {
        inMemoryReadCache.delete(key);
      }
    }
    if (clearSessionRef) {
      clearSessionRefCache();
    }
    return;
  }
  if (preserveLongLived) {
    const longLivedMarkers = Array.from(LONG_LIVED_READ_ACTIONS).map((a) => `::${a}::`);
    for (const key of inMemoryReadCache.keys()) {
      if (!longLivedMarkers.some((m) => key.includes(m))) {
        inMemoryReadCache.delete(key);
      }
    }
    return;
  }
  inMemoryReadCache.clear();
  if (clearSessionRef) {
    clearSessionRefCache();
  }
}

export interface CachedReadEntry<T = unknown> {
  value: T;
  expiresAt: number;
}

export function getReadCacheTtlMs(action: string, isExternalGas: boolean): number {
  if (REALTIME_UNCACHED_ACTIONS.has(action)) {
    return 0;
  }
  if (LONG_LIVED_READ_ACTIONS.has(action)) {
    return LONG_LIVED_TTL_MS;
  }
  return isExternalGas ? SHORT_GAS_READ_TTL_MS : 0;
}

export function buildReadCacheKey(
  endpoint: string,
  action: string,
  authScope: string,
  payload: Record<string, unknown>
): string {
  const sortedKeys = Object.keys(payload || {}).sort();
  const normalizedPayload: Record<string, unknown> = {};
  for (const k of sortedKeys) {
    if (k === 'token') continue;
    normalizedPayload[k] = payload[k];
  }
  return `${endpoint}::${authScope}::${action}::${JSON.stringify(normalizedPayload)}`;
}

export function readSessionRefCache<T = unknown>(key: string, now = Date.now()): T | null {
  if (typeof sessionStorage === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(DROPDOWN_SESSION_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedReadEntry<T>;
    if (!parsed || typeof parsed.expiresAt !== 'number' || parsed.expiresAt <= now) {
      sessionStorage.removeItem(DROPDOWN_SESSION_PREFIX + key);
      return null;
    }
    return parsed.value;
  } catch {
    return null;
  }
}

export function writeSessionRefCache<T = unknown>(
  key: string,
  value: T,
  ttlMs: number,
  now = Date.now()
): void {
  if (typeof sessionStorage === 'undefined' || ttlMs <= 0) return;
  try {
    const entry: CachedReadEntry<T> = { value, expiresAt: now + ttlMs };
    sessionStorage.setItem(DROPDOWN_SESSION_PREFIX + key, JSON.stringify(entry));
  } catch {
    // Ignore quota or restricted sessionStorage access
  }
}

export function clearSessionRefCache(): void {
  if (typeof sessionStorage === 'undefined') return;
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i);
      if (k && k.startsWith(DROPDOWN_SESSION_PREFIX)) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      sessionStorage.removeItem(k);
    }
  } catch {
    // Ignore restricted sessionStorage access
  }
}
