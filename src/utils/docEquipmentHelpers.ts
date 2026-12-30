/**
 * FLEDX Fleet Platform — Shared Pure Helpers for Document, Permit & Equipment Management
 * Safe for both browser React components and Node/server engines (no DOM or fs imports).
 */

export const RIDER_DOCUMENT_CATEGORIES = [
  'RIDER_PERMIT',
  'EMIRATES_ID',
  'PASSPORT',
  'VISA',
  'DRIVING_LICENSE',
  'PERSONAL_DOCUMENTS',
  'OTHER_DOCUMENTS',
] as const;
export type RiderDocumentCategory = (typeof RIDER_DOCUMENT_CATEGORIES)[number];

export const RIDER_DOCUMENT_CATEGORY_LABELS: Record<RiderDocumentCategory, string> = {
  RIDER_PERMIT: 'Rider Permit',
  EMIRATES_ID: 'Emirates ID',
  PASSPORT: 'Passport',
  VISA: 'Visa',
  DRIVING_LICENSE: 'Driving License',
  PERSONAL_DOCUMENTS: 'Personal Documents',
  OTHER_DOCUMENTS: 'Other Documents',
};

export const BIKE_DOCUMENT_CATEGORIES = [
  'BIKE_PERMIT',
  'BIKE_REGISTRATION',
  'BIKE_INSURANCE',
  'BIKE_INSPECTION',
  'OTHER_DOCUMENTS',
] as const;
export type BikeDocumentCategory = (typeof BIKE_DOCUMENT_CATEGORIES)[number];

export const BIKE_DOCUMENT_CATEGORY_LABELS: Record<BikeDocumentCategory, string> = {
  BIKE_PERMIT: 'Bike Permit',
  BIKE_REGISTRATION: 'Mulkiya (Bike Registration)',
  BIKE_INSURANCE: 'Bike Insurance',
  BIKE_INSPECTION: 'Bike Inspection',
  OTHER_DOCUMENTS: 'Other Documents',
};
export const RIDER_DOCUMENT_LABELS: Record<string, string> = RIDER_DOCUMENT_CATEGORY_LABELS;
export const BIKE_DOCUMENT_LABELS: Record<string, string> = BIKE_DOCUMENT_CATEGORY_LABELS;

export const EQUIPMENT_TYPES = ['HELMET', 'BOX', 'SIM'] as const;
export type EquipmentType = (typeof EQUIPMENT_TYPES)[number];

export const SIM_TYPES = [
  'COMPANY SIM',
  'NOON FOOD SIM',
  'PERSONAL SIM',
  'OTHER',
] as const;
export type SimType = (typeof SIM_TYPES)[number];

export const PERMIT_STATUSES = ['ACTIVE', 'EXPIRING_SOON', 'EXPIRED', 'MISSING'] as const;
export type DocumentExpiryState = (typeof PERMIT_STATUSES)[number];

export const EXPIRY_ALERT_MILESTONES = [
  '30_DAYS',
  '7_DAYS',
  'ON_EXPIRY',
  'EXPIRED',
] as const;
export type ExpiryAlertMilestone = (typeof EXPIRY_ALERT_MILESTONES)[number];

export interface DocumentExpiryEvaluation {
  expiryDate: string;
  daysToExpiry: number | null;
  status: DocumentExpiryState;
  milestone: ExpiryAlertMilestone | null;
  severity: 'OK' | 'WARNING' | 'URGENT' | 'CRITICAL' | 'NONE';
  label: string;
}

export interface DocumentAlertsCandidate {
  Alert_Key: string;
  Source_Sheet: 'Rider_Documents' | 'Bike_Documents';
  Document_ID: string;
  Entity_Type: 'RIDER' | 'BIKE';
  Entity_ID: string;
  Entity_Name: string;
  Document_Category: string;
  Document_Number: string;
  Expiry_Date: string;
  Days_To_Expiry: number;
  Milestone: ExpiryAlertMilestone;
  Severity: 'WARNING' | 'URGENT' | 'CRITICAL';
  Message: string;
}

export interface HelmetInventoryCounts {
  totalHelmets: number;
  availableHelmets: number;
  issuedHelmets: number;
  returnedHelmets: number;
  damagedHelmets: number;
}

export interface BoxInventoryCounts {
  totalBoxes: number;
  availableBoxes: number;
  issuedBoxes: number;
  returnedBoxes: number;
  damagedBoxes: number;
}

export interface SimInventoryCounts {
  totalSims: number;
  availableSims: number;
  issuedSims: number;
  activeSims: number;
  returnedSims: number;
  deactivatedSims: number;
  byType: Record<SimType, number>;
}

export interface DocEquipmentDashboardCounts {
  totalRiderPermits: number;
  activeRiderPermits: number;
  expiredRiderPermits: number;
  expiringRiderPermits: number;
  totalBikePermits: number;
  expiredBikePermits: number;
  expiringBikePermits: number;
  activeBikePermits: number;
  helmets: HelmetInventoryCounts;
  boxes: BoxInventoryCounts;
  sims: SimInventoryCounts;
  openAlertsCount: number;
}

export function getDubaiTodayYmd(refDate: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dubai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(refDate);
  const pick = (type: string) => parts.find((p) => p.type === type)?.value || '01';
  return `${pick('year')}-${pick('month')}-${pick('day')}`;
}

export function normalizeYmdDate(raw: unknown): string {
  const s = String(raw || '').trim();
  if (!s) return '';
  const iso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (iso) {
    const y = Number(iso[1]);
    const m = Number(iso[2]);
    const d = Number(iso[3]);
    const dt = new Date(Date.UTC(y, m - 1, d));
    if (dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d) {
      return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
    return '';
  }
  const dmy = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmy) {
    const d = Number(dmy[1]);
    const m = Number(dmy[2]);
    const y = Number(dmy[3]);
    const dt = new Date(Date.UTC(y, m - 1, d));
    if (dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d) {
      return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
  }
  return '';
}

export function normalizeRiderDocCategory(raw: unknown): RiderDocumentCategory {
  const key = String(raw || '').trim().toUpperCase().replace(/[\s-]+/g, '_');
  if (key === 'RIDER_PERMIT' || key === 'PERMIT') return 'RIDER_PERMIT';
  if (key === 'EMIRATES_ID' || key === 'EMIRATESID' || key === 'EID') return 'EMIRATES_ID';
  if (key === 'PASSPORT') return 'PASSPORT';
  if (key === 'VISA') return 'VISA';
  if (key === 'DRIVING_LICENSE' || key === 'DRIVING_LICENCE' || key === 'LICENSE' || key === 'LICENCE') {
    return 'DRIVING_LICENSE';
  }
  if (key === 'PERSONAL_DOCUMENTS' || key === 'PERSONAL_DOCUMENT' || key === 'PERSONAL') {
    return 'PERSONAL_DOCUMENTS';
  }
  return 'OTHER_DOCUMENTS';
}

export function normalizeBikeDocCategory(raw: unknown): BikeDocumentCategory {
  const key = String(raw || '').trim().toUpperCase().replace(/[\s-]+/g, '_');
  if (key === 'BIKE_PERMIT' || key === 'PERMIT') return 'BIKE_PERMIT';
  if (key === 'BIKE_REGISTRATION' || key === 'REGISTRATION' || key === 'MULKIYA') {
    return 'BIKE_REGISTRATION';
  }
  if (key === 'BIKE_INSURANCE' || key === 'INSURANCE') return 'BIKE_INSURANCE';
  if (key === 'BIKE_INSPECTION' || key === 'INSPECTION') return 'BIKE_INSPECTION';
  return 'OTHER_DOCUMENTS';
}

export function normalizeSimType(raw: unknown): SimType {
  const s = String(raw || '').trim().toUpperCase().replace(/\s+/g, ' ');
  if (s === 'COMPANY SIM' || s === 'COMPANY_SIM' || s === 'COMPANY') return 'COMPANY SIM';
  if (s === 'NOON FOOD SIM' || s === 'NOON_FOOD_SIM' || s === 'NOON' || s === 'NOON FOOD') {
    return 'NOON FOOD SIM';
  }
  if (s === 'PERSONAL SIM' || s === 'PERSONAL_SIM' || s === 'PERSONAL') return 'PERSONAL SIM';
  return 'OTHER';
}

export function normalizeEquipmentType(raw: unknown): EquipmentType | null {
  const s = String(raw || '').trim().toUpperCase();
  if (s === 'HELMET' || s === 'HELMETS') return 'HELMET';
  if (s === 'BOX' || s === 'BOXES' || s === 'DELIVERY_BOX') return 'BOX';
  if (s === 'SIM' || s === 'SIMS' || s === 'SIM_CARD') return 'SIM';
  return null;
}

export function normalizePlateKey(raw: unknown): string {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '');
}

export function bikeMatchesDocument(
  bike: { BikeID?: unknown; RegistrationNumber?: unknown; Bike_Number?: unknown } | null | undefined,
  doc: { Bike_ID?: unknown; BikeID?: unknown; Bike_Number?: unknown; RegistrationNumber?: unknown } | null | undefined
): boolean {
  if (!bike || !doc) return false;
  const bikeId = String(bike.BikeID || '').trim().toUpperCase();
  const docBikeId = String(doc.Bike_ID || doc.BikeID || '').trim().toUpperCase();
  if (bikeId && docBikeId && bikeId === docBikeId) return true;
  const bikePlate = normalizePlateKey(bike.RegistrationNumber || bike.Bike_Number || bike.BikeID);
  const docPlate = normalizePlateKey(doc.Bike_Number || doc.RegistrationNumber || doc.Bike_ID || doc.BikeID);
  if (bikePlate && docPlate && bikePlate === docPlate) return true;
  return false;
}

export function evaluateDocumentExpiry(
  expiryDateRaw: unknown,
  refDate: Date = new Date()
): DocumentExpiryEvaluation {
  const expiryDate = normalizeYmdDate(expiryDateRaw);
  if (!expiryDate) {
    return {
      expiryDate: '',
      daysToExpiry: null,
      status: 'MISSING',
      milestone: null,
      severity: 'NONE',
      label: 'No Expiry Date',
    };
  }
  const today = getDubaiTodayYmd(refDate);
  const [ty, tm, td] = today.split('-').map(Number);
  const [ey, em, ed] = expiryDate.split('-').map(Number);
  const daysToExpiry = Math.round((Date.UTC(ey, em - 1, ed) - Date.UTC(ty, tm - 1, td)) / 86400000);

  if (daysToExpiry < 0) {
    return {
      expiryDate,
      daysToExpiry,
      status: 'EXPIRED',
      milestone: 'EXPIRED',
      severity: 'CRITICAL',
      label: `Expired ${Math.abs(daysToExpiry)}d ago`,
    };
  }
  if (daysToExpiry === 0) {
    return {
      expiryDate,
      daysToExpiry: 0,
      status: 'EXPIRING_SOON',
      milestone: 'ON_EXPIRY',
      severity: 'CRITICAL',
      label: 'Expires Today',
    };
  }
  if (daysToExpiry <= 7) {
    return {
      expiryDate,
      daysToExpiry,
      status: 'EXPIRING_SOON',
      milestone: '7_DAYS',
      severity: 'URGENT',
      label: `${daysToExpiry}d left (Urgent)`,
    };
  }
  if (daysToExpiry <= 30) {
    return {
      expiryDate,
      daysToExpiry,
      status: 'EXPIRING_SOON',
      milestone: '30_DAYS',
      severity: 'WARNING',
      label: `${daysToExpiry}d left`,
    };
  }
  return {
    expiryDate,
    daysToExpiry,
    status: 'ACTIVE',
    milestone: null,
    severity: 'OK',
    label: `Active (${daysToExpiry}d left)`,
  };
}

export function isRowActive(row: Record<string, unknown>): boolean {
  const deleted = String(row.Is_Deleted || '').trim().toUpperCase() === 'TRUE';
  const replaced = String(row.Is_Replaced || row.IsReplaced || '').trim().toUpperCase() === 'TRUE';
  return !deleted && !replaced;
}

export function buildExpiryAlertCandidates(
  riderDocs: Array<Record<string, unknown>>,
  bikeDocs: Array<Record<string, unknown>>,
  existingAlertKeys: Set<string>,
  refDate: Date = new Date()
): DocumentAlertsCandidate[] {
  const out: DocumentAlertsCandidate[] = [];

  for (const row of riderDocs) {
    if (!isRowActive(row)) continue;
    const docId = String(row.Document_ID || row.DocumentID || '').trim();
    if (!docId) continue;
    const evalInfo = evaluateDocumentExpiry(row.Expiry_Date || row.ExpiryDate, refDate);
    if (!evalInfo.milestone || evalInfo.daysToExpiry === null) continue;
    const alertKey = `Rider_Documents:${docId}:${evalInfo.milestone}:${evalInfo.expiryDate}`;
    if (existingAlertKeys.has(alertKey)) continue;
    const cat = normalizeRiderDocCategory(row.Document_Category || row.DocumentType);
    const riderId = String(row.Rider_ID || row.RiderID || '').trim();
    const riderName = String(row.Rider_Name || row.RiderName || riderId).trim();
    const docNum = String(row.Permit_Number || row.Document_Number || '').trim();
    const label = RIDER_DOCUMENT_CATEGORY_LABELS[cat];
    const sev = evalInfo.severity === 'CRITICAL' ? 'CRITICAL' : evalInfo.severity === 'URGENT' ? 'URGENT' : 'WARNING';
    out.push({
      Alert_Key: alertKey,
      Source_Sheet: 'Rider_Documents',
      Document_ID: docId,
      Entity_Type: 'RIDER',
      Entity_ID: riderId,
      Entity_Name: riderName,
      Document_Category: cat,
      Document_Number: docNum,
      Expiry_Date: evalInfo.expiryDate,
      Days_To_Expiry: evalInfo.daysToExpiry,
      Milestone: evalInfo.milestone,
      Severity: sev,
      Message:
        evalInfo.milestone === 'EXPIRED'
          ? `${label} for ${riderName} (${riderId}) expired on ${evalInfo.expiryDate}.`
          : evalInfo.milestone === 'ON_EXPIRY'
          ? `${label} for ${riderName} (${riderId}) expires TODAY (${evalInfo.expiryDate}).`
          : `${label} for ${riderName} (${riderId}) expires in ${evalInfo.daysToExpiry} day(s) on ${evalInfo.expiryDate}.`,
    });
  }

  for (const row of bikeDocs) {
    if (!isRowActive(row)) continue;
    const docId = String(row.Document_ID || row.DocumentID || '').trim();
    if (!docId) continue;
    const evalInfo = evaluateDocumentExpiry(row.Expiry_Date || row.ExpiryDate, refDate);
    if (!evalInfo.milestone || evalInfo.daysToExpiry === null) continue;
    const alertKey = `Bike_Documents:${docId}:${evalInfo.milestone}:${evalInfo.expiryDate}`;
    if (existingAlertKeys.has(alertKey)) continue;
    const cat = normalizeBikeDocCategory(row.Document_Category || row.Document_Type);
    const bikeId = String(row.Bike_ID || row.BikeID || '').trim();
    const bikeNum = String(row.Bike_Number || row.RegistrationNumber || bikeId).trim();
    const docNum = String(row.Document_Number || '').trim();
    const label = BIKE_DOCUMENT_CATEGORY_LABELS[cat];
    const sev = evalInfo.severity === 'CRITICAL' ? 'CRITICAL' : evalInfo.severity === 'URGENT' ? 'URGENT' : 'WARNING';
    out.push({
      Alert_Key: alertKey,
      Source_Sheet: 'Bike_Documents',
      Document_ID: docId,
      Entity_Type: 'BIKE',
      Entity_ID: bikeId,
      Entity_Name: bikeNum,
      Document_Category: cat,
      Document_Number: docNum,
      Expiry_Date: evalInfo.expiryDate,
      Days_To_Expiry: evalInfo.daysToExpiry,
      Milestone: evalInfo.milestone,
      Severity: sev,
      Message:
        evalInfo.milestone === 'EXPIRED'
          ? `${label} for Bike ${bikeNum} (${bikeId}) expired on ${evalInfo.expiryDate}.`
          : evalInfo.milestone === 'ON_EXPIRY'
          ? `${label} for Bike ${bikeNum} (${bikeId}) expires TODAY (${evalInfo.expiryDate}).`
          : `${label} for Bike ${bikeNum} (${bikeId}) expires in ${evalInfo.daysToExpiry} day(s) on ${evalInfo.expiryDate}.`,
    });
  }

  return out;
}

export function computeHelmetInventoryCounts(
  rows: Array<Record<string, unknown>>
): HelmetInventoryCounts {
  const counts: HelmetInventoryCounts = {
    totalHelmets: 0,
    availableHelmets: 0,
    issuedHelmets: 0,
    returnedHelmets: 0,
    damagedHelmets: 0,
  };
  for (const r of rows) {
    if (String(r.Is_Deleted || '').trim().toUpperCase() === 'TRUE') continue;
    const st = String(r.Status || 'AVAILABLE').trim().toUpperCase();
    counts.totalHelmets += 1;
    if (st === 'AVAILABLE') counts.availableHelmets += 1;
    else if (st === 'ISSUED' || st === 'ASSIGNED') counts.issuedHelmets += 1;
    else if (st === 'RETURNED') counts.returnedHelmets += 1;
    else if (st === 'DAMAGED' || st === 'LOST') counts.damagedHelmets += 1;
  }
  return counts;
}

export function computeBoxInventoryCounts(
  rows: Array<Record<string, unknown>>
): BoxInventoryCounts {
  const counts: BoxInventoryCounts = {
    totalBoxes: 0,
    availableBoxes: 0,
    issuedBoxes: 0,
    returnedBoxes: 0,
    damagedBoxes: 0,
  };
  for (const r of rows) {
    if (String(r.Is_Deleted || '').trim().toUpperCase() === 'TRUE') continue;
    const st = String(r.Status || 'AVAILABLE').trim().toUpperCase();
    counts.totalBoxes += 1;
    if (st === 'AVAILABLE') counts.availableBoxes += 1;
    else if (st === 'ISSUED' || st === 'ASSIGNED') counts.issuedBoxes += 1;
    else if (st === 'RETURNED') counts.returnedBoxes += 1;
    else if (st === 'DAMAGED' || st === 'LOST') counts.damagedBoxes += 1;
  }
  return counts;
}

export function computeSimInventoryCounts(
  rows: Array<Record<string, unknown>>
): SimInventoryCounts {
  const byType: Record<SimType, number> = {
    'COMPANY SIM': 0,
    'NOON FOOD SIM': 0,
    'PERSONAL SIM': 0,
    OTHER: 0,
  };
  const counts: SimInventoryCounts = {
    totalSims: 0,
    availableSims: 0,
    issuedSims: 0,
    activeSims: 0,
    returnedSims: 0,
    deactivatedSims: 0,
    byType,
  };
  for (const r of rows) {
    if (String(r.Is_Deleted || '').trim().toUpperCase() === 'TRUE') continue;
    const st = String(r.Status || 'AVAILABLE').trim().toUpperCase();
    const simType = normalizeSimType(r.SIM_Type);
    counts.totalSims += 1;
    counts.byType[simType] += 1;
    if (st === 'AVAILABLE') counts.availableSims += 1;
    else if (st === 'ISSUED' || st === 'ASSIGNED') {
      counts.issuedSims += 1;
      counts.activeSims += 1;
    } else if (st === 'ACTIVE') counts.activeSims += 1;
    else if (st === 'RETURNED') counts.returnedSims += 1;
    else if (st === 'DEACTIVATED' || st === 'DAMAGED' || st === 'LOST') {
      counts.deactivatedSims += 1;
    }
  }
  return counts;
}

export function findActiveEquipmentAssignment(
  assignments: Array<Record<string, unknown>>,
  equipmentType: EquipmentType,
  equipmentId: string
): Record<string, unknown> | null {
  const targetType = normalizeEquipmentType(equipmentType);
  const targetId = String(equipmentId || '').trim().toUpperCase();
  if (!targetType || !targetId) return null;
  for (const a of assignments) {
    if (String(a.Is_Deleted || '').trim().toUpperCase() === 'TRUE') continue;
    const st = String(a.Equipment_Status || a.Status || '').trim().toUpperCase();
    if (st !== 'ISSUED' && st !== 'ACTIVE' && st !== 'ASSIGNED') continue;
    if (
      normalizeEquipmentType(a.Equipment_Type) === targetType &&
      String(a.Equipment_ID || '').trim().toUpperCase() === targetId
    ) {
      return a;
    }
  }
  return null;
}

export function computeDocEquipmentDashboardCounts(params: {
  riderDocs: Array<Record<string, unknown>>;
  bikeDocs: Array<Record<string, unknown>>;
  helmets: Array<Record<string, unknown>>;
  boxes: Array<Record<string, unknown>>;
  sims: Array<Record<string, unknown>>;
  alerts: Array<Record<string, unknown>>;
  refDate?: Date;
}): DocEquipmentDashboardCounts {
  const ref = params.refDate || new Date();
  let totalRiderPermits = 0;
  let activeRiderPermits = 0;
  let expiredRiderPermits = 0;
  let expiringRiderPermits = 0;

  for (const r of params.riderDocs) {
    if (!isRowActive(r)) continue;
    if (normalizeRiderDocCategory(r.Document_Category || r.DocumentType) !== 'RIDER_PERMIT') continue;
    totalRiderPermits += 1;
    const ev = evaluateDocumentExpiry(r.Expiry_Date || r.ExpiryDate, ref);
    if (ev.status === 'EXPIRED') expiredRiderPermits += 1;
    else if (ev.status === 'EXPIRING_SOON') expiringRiderPermits += 1;
    else if (ev.status === 'ACTIVE') activeRiderPermits += 1;
  }

  let totalBikePermits = 0;
  let activeBikePermits = 0;
  let expiredBikePermits = 0;
  let expiringBikePermits = 0;

  for (const b of params.bikeDocs) {
    if (!isRowActive(b)) continue;
    if (normalizeBikeDocCategory(b.Document_Category || b.Document_Type) !== 'BIKE_PERMIT') continue;
    totalBikePermits += 1;
    const ev = evaluateDocumentExpiry(b.Expiry_Date || b.ExpiryDate, ref);
    if (ev.status === 'EXPIRED') expiredBikePermits += 1;
    else if (ev.status === 'EXPIRING_SOON') expiringBikePermits += 1;
    else if (ev.status === 'ACTIVE') activeBikePermits += 1;
  }

  const openAlertsCount = params.alerts.filter(
    (a) =>
      String(a.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      String(a.Alert_Status || a.Status || 'OPEN').trim().toUpperCase() === 'OPEN'
  ).length;

  return {
    totalRiderPermits,
    activeRiderPermits,
    expiredRiderPermits,
    expiringRiderPermits,
    totalBikePermits,
    expiredBikePermits,
    expiringBikePermits,
    activeBikePermits,
    helmets: computeHelmetInventoryCounts(params.helmets),
    boxes: computeBoxInventoryCounts(params.boxes),
    sims: computeSimInventoryCounts(params.sims),
    openAlertsCount,
  };
}

export function validateBulkDocumentPayload(input: {
  targetType: 'RIDER' | 'BIKE';
  targetIds: string[];
  category: string;
  expiryDate?: string;
  hasFile?: boolean;
}): { ok: true; cleanIds: string[]; normalizedExpiry: string } | { ok: false; error: string } {
  const cleanIds = Array.from(
    new Set(
      (input.targetIds || [])
        .map((x) => String(x || '').trim())
        .filter(Boolean)
    )
  );
  if (cleanIds.length === 0) {
    return { ok: false, error: `Select at least one ${input.targetType === 'RIDER' ? 'Rider' : 'Bike'} to update.` };
  }
  if (!String(input.category || '').trim()) {
    return { ok: false, error: 'Document category is required.' };
  }
  const normalizedExpiry = input.expiryDate ? normalizeYmdDate(input.expiryDate) : '';
  if (input.expiryDate && !normalizedExpiry) {
    return { ok: false, error: 'Invalid expiry date format. Use YYYY-MM-DD.' };
  }
  if (!normalizedExpiry && !input.hasFile) {
    return { ok: false, error: 'Provide either a new expiry date or a document file to bulk update.' };
  }
  return { ok: true, cleanIds, normalizedExpiry };
}
