/**
 * FLEDX Fleet Platform — Pure Helpers for Auto-Matching Google Drive Files
 * to Rider/Bike Permits & Documents (safe for both Node.js and browser).
 */

import {
  normalizeBikeDocCategory,
  normalizePlateKey,
  normalizeRiderDocCategory,
  type BikeDocumentCategory,
  type RiderDocumentCategory,
} from './docEquipmentHelpers.ts';

export interface DriveFileCandidate {
  fileId: string;
  fileName: string;
  mimeType?: string;
  folderName?: string;
  fileUrl?: string;
  relatedRiderId?: string;
  relatedBikeId?: string;
  fileType?: string;
}

export interface RiderRef {
  RiderID?: unknown;
  FullName?: unknown;
  Is_Deleted?: unknown;
}

export interface BikeRef {
  BikeID?: unknown;
  RegistrationNumber?: unknown;
  Is_Deleted?: unknown;
}

export interface EntityMatchResult {
  scope: 'RIDER' | 'BIKE';
  entityId: string;
  entityName: string;
  bikeNumber?: string;
  matchReason: 'RIDER_ID' | 'RIDER_NAME' | 'BIKE_ID' | 'BIKE_PLATE' | 'RELATED_ID';
  score: number;
}

export interface DriveDocMatchResult {
  candidate: DriveFileCandidate;
  score: number;
  reason: string;
}

/**
 * Normalizes a string into uppercase alphanumeric tokens split on non-alphanumeric separators.
 */
export function tokenizeAlphaNum(raw: unknown): string[] {
  return String(raw || '')
    .toUpperCase()
    .split(/[^A-Z0-9]+/)
    .map((t) => t.trim())
    .filter(Boolean);
}

/**
 * Checks whether an identifier (like RDR-001, FLX102, BK-01) appears as a distinct
 * identifier in a filename — preventing R1 from falsely matching R10 or CAR1.
 */
export function filenameContainsExactCode(fileName: string, rawCode: string): boolean {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code || code.length < 2) return false;
  const escaped = code.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(^|[^A-Z0-9])${escaped}([^A-Z0-9]|$)`, 'i');
  if (re.test(fileName)) return true;

  // Allow separator differences (e.g., AD-45821 vs AD 45821 or RDR001 vs RDR-001)
  // while keeping strict alphanumeric start/end boundaries
  const parts = tokenizeAlphaNum(code);
  const compactLen = parts.join('').length;
  if (parts.length > 0 && compactLen >= 4) {
    const flexPattern = parts
      .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('[^A-Z0-9]*');
    const flexRe = new RegExp(`(^|[^A-Z0-9])${flexPattern}([^A-Z0-9]|$)`, 'i');
    if (flexRe.test(fileName)) return true;
  }
  return false;
}

/**
 * Extracts a valid calendar expiry date (YYYY-MM-DD or DD-MM-YYYY) from a filename if present.
 * Only accepts years between 2020 and 2040 so plate numbers/phone numbers are never mistaken for dates.
 */
export function extractExpiryDateFromFileName(fileName: string): string {
  const clean = String(fileName || '').replace(/\.[^.]+$/, '');
  const isoMatch = clean.match(/(?:^|[^0-9])(20[2-3][0-9])[-_.]?(0[1-9]|1[0-2])[-_.]?(0[1-9]|[12][0-9]|3[01])(?:[^0-9]|$)/);
  if (isoMatch) {
    const y = Number(isoMatch[1]);
    const m = Number(isoMatch[2]);
    const d = Number(isoMatch[3]);
    const dt = new Date(Date.UTC(y, m - 1, d));
    if (dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d) {
      return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
  }
  const dmyMatch = clean.match(/(?:^|[^0-9])(0[1-9]|[12][0-9]|3[01])[-_.](0[1-9]|1[0-2])[-_.](20[2-3][0-9])(?:[^0-9]|$)/);
  if (dmyMatch) {
    const d = Number(dmyMatch[1]);
    const m = Number(dmyMatch[2]);
    const y = Number(dmyMatch[3]);
    const dt = new Date(Date.UTC(y, m - 1, d));
    if (dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d) {
      return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
  }
  return '';
}

/**
 * Infers whether a file is a RIDER or BIKE document and its canonical category
 * from folder name, fileType metadata, and filename keywords.
 */
export function inferScopeAndCategoryFromDriveMeta(params: {
  fileName: string;
  folderName?: string;
  fileType?: string;
  preferredScope?: 'RIDER' | 'BIKE';
}): { scope: 'RIDER' | 'BIKE'; category: RiderDocumentCategory | BikeDocumentCategory } {
  const folder = String(params.folderName || '').toLowerCase();
  const name = String(params.fileName || '').toLowerCase();
  const type = String(params.fileType || '').toLowerCase();
  const combined = `${folder} ${type} ${name}`;

  const isBikeFolder =
    folder.includes('bike') ||
    folder.includes('mulkiya') ||
    folder.includes('registration') ||
    folder.includes('insurance') ||
    folder.includes('inspection');
  const isRiderFolder = folder.includes('rider');

  // Strong category keywords
  if (combined.includes('mulkiya') || type === 'mulkiya' || type === 'bike_registration') {
    return { scope: 'BIKE', category: 'BIKE_REGISTRATION' };
  }
  if (combined.includes('bike_permit') || combined.includes('bike permit') || (combined.includes('permit') && (isBikeFolder || params.preferredScope === 'BIKE'))) {
    return { scope: 'BIKE', category: 'BIKE_PERMIT' };
  }
  if (combined.includes('rider_permit') || combined.includes('rider permit') || (combined.includes('permit') && (isRiderFolder || params.preferredScope === 'RIDER'))) {
    return { scope: 'RIDER', category: 'RIDER_PERMIT' };
  }
  if (combined.includes('emirates') || /\beid\b/.test(combined) || type === 'emirates_id') {
    return { scope: 'RIDER', category: 'EMIRATES_ID' };
  }
  if (combined.includes('passport')) {
    return { scope: 'RIDER', category: 'PASSPORT' };
  }
  if (combined.includes('visa')) {
    return { scope: 'RIDER', category: 'VISA' };
  }
  if (combined.includes('driving') || combined.includes('license') || combined.includes('licence')) {
    return { scope: 'RIDER', category: 'DRIVING_LICENSE' };
  }
  if (combined.includes('insurance')) {
    return { scope: 'BIKE', category: 'BIKE_INSURANCE' };
  }
  if (combined.includes('inspection')) {
    return { scope: 'BIKE', category: 'BIKE_INSPECTION' };
  }
  if (combined.includes('registration') && (isBikeFolder || params.preferredScope === 'BIKE')) {
    return { scope: 'BIKE', category: 'BIKE_REGISTRATION' };
  }
  if (combined.includes('personal')) {
    return { scope: 'RIDER', category: 'PERSONAL_DOCUMENTS' };
  }

  // Fallback by folder/preferred scope
  if (params.preferredScope === 'BIKE' || isBikeFolder) {
    return { scope: 'BIKE', category: normalizeBikeDocCategory(folder.includes('permit') ? 'BIKE_PERMIT' : 'OTHER_DOCUMENTS') };
  }
  if (params.preferredScope === 'RIDER' || isRiderFolder) {
    return { scope: 'RIDER', category: normalizeRiderDocCategory(folder.includes('permit') ? 'RIDER_PERMIT' : 'OTHER_DOCUMENTS') };
  }
  if (combined.includes('permit')) {
    return { scope: 'RIDER', category: 'RIDER_PERMIT' };
  }
  return { scope: 'RIDER', category: 'OTHER_DOCUMENTS' };
}

/**
 * Matches an unlinked Drive file to the best active Rider or Bike record.
 * Returns null when there is no confident match (or skips ambiguous short codes).
 */
export function findMatchingEntityForDriveFile(params: {
  candidate: DriveFileCandidate;
  riders: RiderRef[];
  bikes: BikeRef[];
}): EntityMatchResult | null {
  const { candidate } = params;
  const fileName = String(candidate.fileName || '');
  const folder = String(candidate.folderName || '').toLowerCase();
  const compactFile = normalizePlateKey(fileName.replace(/\.[^.]+$/, ''));
  const liveRiders = (params.riders || []).filter((r) => String(r.Is_Deleted || '').toUpperCase() !== 'TRUE');
  const liveBikes = (params.bikes || []).filter((b) => String(b.Is_Deleted || '').toUpperCase() !== 'TRUE');

  const isBikeFolder = folder.includes('bike') || folder.includes('mulkiya');
  const isRiderFolder = folder.includes('rider');
  const matches: EntityMatchResult[] = [];

  // 1. Explicit related ID metadata from File_Registry / Drive_Files
  const relRider = String(candidate.relatedRiderId || '').trim().toUpperCase();
  if (relRider) {
    const r = liveRiders.find((x) => String(x.RiderID || '').trim().toUpperCase() === relRider);
    if (r) {
      matches.push({
        scope: 'RIDER',
        entityId: relRider,
        entityName: String(r.FullName || relRider).trim(),
        matchReason: 'RELATED_ID',
        score: isRiderFolder ? 120 : 95,
      });
    }
  }
  const relBike = String(candidate.relatedBikeId || '').trim().toUpperCase();
  if (relBike) {
    const b = liveBikes.find((x) => String(x.BikeID || '').trim().toUpperCase() === relBike);
    if (b) {
      matches.push({
        scope: 'BIKE',
        entityId: relBike,
        entityName: String(b.RegistrationNumber || relBike).trim(),
        bikeNumber: String(b.RegistrationNumber || relBike).trim(),
        matchReason: 'RELATED_ID',
        score: isBikeFolder ? 120 : 95,
      });
    }
  }

  // 2. Match RiderID in filename
  for (const r of liveRiders) {
    const rid = String(r.RiderID || '').trim().toUpperCase();
    if (!rid) continue;
    if (filenameContainsExactCode(fileName, rid)) {
      matches.push({
        scope: 'RIDER',
        entityId: rid,
        entityName: String(r.FullName || rid).trim(),
        matchReason: 'RIDER_ID',
        score: isRiderFolder ? 110 : isBikeFolder ? 70 : 95,
      });
    }
  }

  // 3. Match BikeID or Plate Number in filename
  for (const b of liveBikes) {
    const bid = String(b.BikeID || '').trim().toUpperCase();
    const plateRaw = String(b.RegistrationNumber || '').trim();
    const plateCompact = normalizePlateKey(plateRaw);
    if (bid && filenameContainsExactCode(fileName, bid)) {
      matches.push({
        scope: 'BIKE',
        entityId: bid,
        entityName: plateRaw || bid,
        bikeNumber: plateRaw || bid,
        matchReason: 'BIKE_ID',
        score: isBikeFolder ? 110 : isRiderFolder ? 70 : 95,
      });
    } else if (plateCompact && plateCompact.length >= 4 && (filenameContainsExactCode(fileName, plateRaw) || compactFile.includes(plateCompact))) {
      matches.push({
        scope: 'BIKE',
        entityId: bid || plateRaw.toUpperCase(),
        entityName: plateRaw || bid,
        bikeNumber: plateRaw || bid,
        matchReason: 'BIKE_PLATE',
        score: isBikeFolder ? 108 : isRiderFolder ? 65 : 90,
      });
    }
  }

  // 4. Match Rider Full Name (only if >= 2 words or >= 6 chars, unambiguous)
  if (matches.length === 0) {
    const nameTokens = tokenizeAlphaNum(fileName.replace(/\.[^.]+$/, ''));
    const nameCandidates: EntityMatchResult[] = [];
    for (const r of liveRiders) {
      const rid = String(r.RiderID || '').trim().toUpperCase();
      const fullName = String(r.FullName || '').trim();
      const rTokens = tokenizeAlphaNum(fullName).filter((t) => t.length >= 3);
      if (rTokens.length === 0) continue;
      if (rTokens.length >= 2 && rTokens.every((t) => nameTokens.includes(t))) {
        nameCandidates.push({
          scope: 'RIDER',
          entityId: rid,
          entityName: fullName,
          matchReason: 'RIDER_NAME',
          score: isRiderFolder ? 85 : 75,
        });
      }
    }
    if (nameCandidates.length === 1) {
      matches.push(nameCandidates[0]);
    }
  }

  if (matches.length === 0) return null;
  matches.sort((a, b) => b.score - a.score);
  return matches[0];
}

/**
 * Finds the highest-confidence Drive file for an existing or newly saved document record
 * that does not yet have a File_ID attached.
 */
export function findBestDriveFileForRecord(params: {
  scope: 'RIDER' | 'BIKE';
  entityId: string;
  entityName?: string;
  bikeNumber?: string;
  permitNumber?: string;
  documentNumber?: string;
  category: string;
  candidates: DriveFileCandidate[];
  alreadyUsedFileIds?: Set<string>;
}): DriveDocMatchResult | null {
  const scope = params.scope;
  const entityId = String(params.entityId || '').trim().toUpperCase();
  const entityName = String(params.entityName || '').trim();
  const bikeNumber = String(params.bikeNumber || '').trim();
  const plateCompact = normalizePlateKey(bikeNumber);
  const permitNo = String(params.permitNumber || '').trim();
  const docNo = String(params.documentNumber || '').trim();
  const targetCat = scope === 'RIDER'
    ? normalizeRiderDocCategory(params.category)
    : normalizeBikeDocCategory(params.category);
  const used = params.alreadyUsedFileIds || new Set<string>();

  let best: DriveDocMatchResult | null = null;

  for (const cand of params.candidates || []) {
    if (!cand.fileId || used.has(cand.fileId)) continue;
    const fName = String(cand.fileName || '');
    const compactName = normalizePlateKey(fName.replace(/\.[^.]+$/, ''));
    const inferred = inferScopeAndCategoryFromDriveMeta({
      fileName: fName,
      folderName: cand.folderName,
      fileType: cand.fileType,
      preferredScope: scope,
    });

    let score = 0;
    const reasons: string[] = [];

    // Permit / document number match is strongest
    if (permitNo && permitNo.length >= 4 && (filenameContainsExactCode(fName, permitNo) || compactName.includes(normalizePlateKey(permitNo)))) {
      score += 120;
      reasons.push('PERMIT_NUMBER');
    } else if (docNo && docNo.length >= 4 && (filenameContainsExactCode(fName, docNo) || compactName.includes(normalizePlateKey(docNo)))) {
      score += 110;
      reasons.push('DOCUMENT_NUMBER');
    }

    // Entity ID / plate match
    if (scope === 'RIDER') {
      if (entityId && (filenameContainsExactCode(fName, entityId) || String(cand.relatedRiderId || '').trim().toUpperCase() === entityId)) {
        score += 80;
        reasons.push('RIDER_ID');
      } else if (entityName) {
        const rTokens = tokenizeAlphaNum(entityName).filter((t) => t.length >= 3);
        const fTokens = tokenizeAlphaNum(fName.replace(/\.[^.]+$/, ''));
        if (rTokens.length >= 2 && rTokens.every((t) => fTokens.includes(t))) {
          score += 55;
          reasons.push('RIDER_NAME');
        }
      }
    } else {
      if (entityId && (filenameContainsExactCode(fName, entityId) || String(cand.relatedBikeId || '').trim().toUpperCase() === entityId)) {
        score += 80;
        reasons.push('BIKE_ID');
      }
      if (plateCompact && plateCompact.length >= 4 && (filenameContainsExactCode(fName, bikeNumber) || compactName.includes(plateCompact))) {
        score += 85;
        reasons.push('BIKE_PLATE');
      }
    }

    if (score === 0) continue;

    // Bonus for matching category/scope
    if (inferred.scope === scope) score += 10;
    if (inferred.category === targetCat) score += 30;
    else if (targetCat === 'OTHER_DOCUMENTS') score += 5;

    if (!best || score > best.score) {
      best = { candidate: cand, score, reason: reasons.join('+') };
    }
  }

  // Require strong confidence so unrelated files are never attached
  if (!best || best.score < 55) return null;
  return best;
}
