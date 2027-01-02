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

export const ACTION_TO_MODULE_MAP: Record<string, string> = {
  // Chat
  sendChatMessage: 'Chat_Messages',
  sendAdminMessage: 'Chat_Messages',
  markAdminConversationRead: 'Chat_Messages',
  // Notifications
  markNotificationRead: 'Notifications',
  markMechanicNotificationRead: 'Notifications',
  adminSendAlertNotification: 'Notifications',
  // Riders
  registerRider: 'Riders',
  approveRider: 'Riders',
  rejectRider: 'Riders',
  suspendRider: 'Riders',
  adminAddRider: 'Riders',
  adminUpdateRider: 'Riders',
  adminSetRiderAccountStatus: 'Riders',
  adminLogoutRiderAllDevices: 'Riders',
  adminForceRiderPasswordReset: 'Riders',
  adminApprovePasswordResetRequest: 'Riders',
  riderChangePassword: 'Riders',
  riderRequestPasswordReset: 'Riders',
  riderCompletePasswordReset: 'Riders',
  riderSelfResetPin: 'Riders',
  updateRiderProfile: 'Riders',
  uploadProfilePhoto: 'Riders',
  // Bikes & Assignments
  addBike: 'Bikes',
  updateBike: 'Bikes',
  submitParkingTransfer: 'Bikes',
  submitBikeDamageReport: 'Bikes',
  createHandover: 'Handover',
  createReceiving: 'Receiving',
  createBikeInspection: 'Bike_Inspections',
  resolveMaintenance: 'Maintenance_History',
  // Oil Change
  submitOilChangeRequest: 'Oil_Change',
  adminReviewOilRequest: 'Oil_Change',
  adminVerifyOilCompletion: 'Oil_Change',
  approveOilChange: 'Oil_Change',
  rejectOilChange: 'Oil_Change',
  attachOilChangeFiles: 'Oil_Change',
  adminAssignOilMechanic: 'Oil_Change',
  mechanicAcceptOilJob: 'Oil_Change',
  mechanicStartOilService: 'Oil_Change',
  mechanicCompleteOilService: 'Oil_Change',
  addOilBaseline: 'Oil_Baseline_KM',
  deleteOilBaseline: 'Oil_Baseline_KM',
  // Mechanics
  registerMechanic: 'Mechanics',
  adminApproveMechanic: 'Mechanics',
  adminCreateMechanic: 'Mechanics',
  adminToggleMechanicStatus: 'Mechanics',
  adminResetMechanicPassword: 'Mechanics',
  mechanicStartDuty: 'Mechanic_Duty',
  mechanicEndDuty: 'Mechanic_Duty',
  mechanicCheckIn: 'Mechanic_Attendance',
  mechanicCheckOut: 'Mechanic_Attendance',
  mechanicBreakToggle: 'Mechanic_Attendance',
  mechanicRequestOvertime: 'Mechanic_Overtime',
  adminReviewMechanicOvertime: 'Mechanic_Overtime',
  mechanicUpdateJob: 'Mechanic_Jobs',
  mechanicUpdateJobStatus: 'Mechanic_Jobs',
  adminAssignMechanicJob: 'Mechanic_Jobs',
  // Documents & Requests & Penalties
  uploadDocument: 'Documents',
  replaceDocument: 'Documents',
  reviewDocument: 'Documents',
  bulkUploadDocuments: 'Documents',
  submitRequest: 'Requests',
  reviewRequest: 'Requests',
  createPenalty: 'Penalty_Records',
  reviewPenalty: 'Penalty_Records',
  recordPenaltyPayment: 'Penalty_Records',
  updatePenaltyRecord: 'Penalty_Records',
  // Parts & Repairs
  adminSavePart: 'Oil_Change_Parts',
  adminTogglePartStatus: 'Oil_Change_Parts',
  submitPartRequest: 'Rider_Part_Requests',
  riderSubmitPartRequest: 'Rider_Part_Requests',
  adminReviewRiderPartRequest: 'Rider_Part_Requests',
  submitRepairRequest: 'Repair_Requests',
  riderSubmitRepairRequest: 'Repair_Requests',
  adminReviewRepairRequest: 'Repair_Requests',
  mechanicSubmitOtherPartRequest: 'Other_Part_Requests',
  adminReviewOtherPartRequest: 'Other_Part_Requests',
  // Fines
  adminCommitFineImport: 'Fine_Records',
  adminBulkFineAction: 'Fine_Records',
  adminResolveUnmatchedFine: 'Fine_Records',
  adminUpdateBlackPoints: 'Fine_Records',
  adminSaveFineSettings: 'Fine_Records',
  riderSubmitFinePayment: 'Fine_Payments',
  adminVerifyFinePayment: 'Fine_Payments',
  riderSubmitFineDispute: 'Fine_Disputes',
  adminReviewFineDispute: 'Fine_Disputes',
  // Emergency & Team & Settings & Admins
  submitEmergencyAlert: 'Emergency_Alerts',
  resolveEmergencyAlert: 'Emergency_Alerts',
  adminSaveTeamContact: 'Team_Contacts',
  adminDeleteTeamContact: 'Team_Contacts',
  manageAdminUser: 'Admin_Users',
  manageDropdowns: 'Projects',
  updateSettings: 'Settings',
  updateAppDownload: 'Settings',
  // Live GPS Tracking
  riderStartDuty: 'tracking',
  riderEndDuty: 'tracking',
  riderUpdateLiveLocation: 'tracking',
  riderBatchSyncLocations: 'tracking',
  riderSendHeartbeat: 'tracking',
  adminAcknowledgeTrackingAlert: 'tracking',
  adminUpdateTrackingRetentionPolicy: 'tracking',
  adminRunTrackingHealthSweep: 'tracking',
  TRACKING_HEALTH_SWEEP: 'tracking',
};

const ACTION_TO_MODULE_NORMALIZED_MAP: Record<string, string> = Object.fromEntries(
  Object.entries(ACTION_TO_MODULE_MAP).map(([k, v]) => [k.toLowerCase(), v])
);

export function inferModuleFromAction(action?: string, fallbackModule = 'general'): string {
  const clean = String(action || '').trim();
  if (!clean) return fallbackModule;
  if (ACTION_TO_MODULE_MAP[clean]) return ACTION_TO_MODULE_MAP[clean];
  const lower = clean.toLowerCase();
  if (ACTION_TO_MODULE_NORMALIZED_MAP[lower]) return ACTION_TO_MODULE_NORMALIZED_MAP[lower];
  if (MODULE_INVALIDATION_NORMALIZED_MAP[lower]) {
    for (const k of Object.keys(MODULE_INVALIDATION_MAP)) {
      if (k.toLowerCase() === lower) return k;
    }
  }
  return fallbackModule;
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
