import path from 'node:path';
import type { EngineContext } from './riderAccountService.ts';
import {
  BIKE_DOCUMENT_CATEGORIES,
  RIDER_DOCUMENT_CATEGORIES,
  bikeMatchesDocument,
  buildExpiryAlertCandidates,
  computeBoxInventoryCounts,
  computeDocEquipmentDashboardCounts,
  computeHelmetInventoryCounts,
  computeSimInventoryCounts,
  evaluateDocumentExpiry,
  findActiveEquipmentAssignment,
  isRowActive,
  normalizeBikeDocCategory,
  normalizeEquipmentType,
  normalizePlateKey,
  normalizeRiderDocCategory,
  normalizeSimType,
  normalizeYmdDate,
  validateBulkDocumentPayload,
  type EquipmentType,
} from '../utils/docEquipmentHelpers.ts';
import {
  extractExpiryDateFromFileName,
  findBestDriveFileForRecord,
  findMatchingEntityForDriveFile,
  inferScopeAndCategoryFromDriveMeta,
  type DriveFileCandidate,
} from '../utils/driveMatchHelpers.ts';

export interface DocEquipmentEngineContext extends EngineContext {
  storageRoot: string;
  savePrivateFileWithDriveSync: (
    db: Record<string, any>,
    folderPath: string,
    subFolder: string,
    fileName: string,
    mimeType: string,
    base64Data: string,
    ownerType: string,
    ownerId: string,
    regMeta?: Record<string, unknown>
  ) => Promise<{ fileId: string; driveFileId?: string; driveViewLink?: string; driveDownloadLink?: string }>;
  requireMechanicOrAdmin?: (
    db: Record<string, any>,
    token: string
  ) => { actorType: 'ADMIN' | 'MECHANIC' | 'OIL_MECHANIC'; actorId: string; actorName: string };
}

const MAX_DOC_BYTES = 10 * 1024 * 1024;
const ALLOWED_DOC_MIMES = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/webp']);

function ensureArrays(db: Record<string, any>): void {
  const keys = [
    'Rider_Documents',
    'Bike_Documents',
    'Helmet_Inventory',
    'Box_Inventory',
    'SIM_Inventory',
    'Equipment_Assignments',
    'Equipment_Returns',
    'Document_Alerts',
  ];
  for (const k of keys) {
    if (!Array.isArray(db[k])) db[k] = [];
  }
}

function inferDocMime(rawMime: unknown, fileName: string): string {
  const m = String(rawMime || '').trim().toLowerCase();
  if (ALLOWED_DOC_MIMES.has(m)) return m;
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'image/jpeg';
}

function assertValidUpload(fileName: string, mimeType: string, base64Data: string): void {
  const cleanMime = inferDocMime(mimeType, fileName);
  if (!ALLOWED_DOC_MIMES.has(cleanMime)) {
    throw new Error('Only PDF, JPG, PNG, and WEBP files are allowed.');
  }
  const cleanB64 = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
  const approxBytes = Math.floor((cleanB64.length * 3) / 4);
  if (approxBytes <= 0) throw new Error('Uploaded file is empty.');
  if (approxBytes > MAX_DOC_BYTES) throw new Error('File exceeds the 10 MB upload limit.');
}

function resolveDocFolder(storageRoot: string, scope: 'RIDER' | 'BIKE', category: string): {
  folderPath: string;
  folderLabel: string;
} {
  if (scope === 'RIDER') {
    if (category === 'RIDER_PERMIT') {
      return { folderPath: path.join(storageRoot, 'Rider Permits'), folderLabel: 'Rider Permits' };
    }
    if (category === 'OTHER_DOCUMENTS') {
      return { folderPath: path.join(storageRoot, 'Other Documents'), folderLabel: 'Other Documents' };
    }
    return { folderPath: path.join(storageRoot, 'Rider Documents'), folderLabel: 'Rider Documents' };
  }
  if (category === 'BIKE_PERMIT') {
    return { folderPath: path.join(storageRoot, 'Bike Permits'), folderLabel: 'Bike Permits' };
  }
  if (category === 'OTHER_DOCUMENTS') {
    return { folderPath: path.join(storageRoot, 'Other Documents'), folderLabel: 'Other Documents' };
  }
  return { folderPath: path.join(storageRoot, 'Bike Documents'), folderLabel: 'Bike Documents' };
}

function inventoryKeyForType(type: EquipmentType): 'Helmet_Inventory' | 'Box_Inventory' | 'SIM_Inventory' {
  if (type === 'HELMET') return 'Helmet_Inventory';
  if (type === 'BOX') return 'Box_Inventory';
  return 'SIM_Inventory';
}

function inventoryIdFieldForType(type: EquipmentType): 'Helmet_ID' | 'Box_ID' | 'SIM_ID' {
  if (type === 'HELMET') return 'Helmet_ID';
  if (type === 'BOX') return 'Box_ID';
  return 'SIM_ID';
}

function inventoryBrandFieldForType(type: EquipmentType): 'Helmet_Brand' | 'Box_Brand' | 'SIM_Provider' {
  if (type === 'HELMET') return 'Helmet_Brand';
  if (type === 'BOX') return 'Box_Brand';
  return 'SIM_Provider';
}

function decorateRiderDoc(row: Record<string, unknown>, refDate: Date = new Date()): Record<string, unknown> {
  const ev = evaluateDocumentExpiry(row.Expiry_Date, refDate);
  return {
    ...row,
    Document_Category: normalizeRiderDocCategory(row.Document_Category),
    Expiry_Status: ev.status,
    Days_To_Expiry: ev.daysToExpiry,
    Expiry_Label: ev.label,
    Alert_Severity: ev.severity,
    Permit_Status: ev.status,
  };
}

function decorateBikeDoc(row: Record<string, unknown>, refDate: Date = new Date()): Record<string, unknown> {
  const ev = evaluateDocumentExpiry(row.Expiry_Date, refDate);
  return {
    ...row,
    Document_Category: normalizeBikeDocCategory(row.Document_Category),
    Expiry_Status: ev.status,
    Days_To_Expiry: ev.daysToExpiry,
    Expiry_Label: ev.label,
    Alert_Severity: ev.severity,
    Status: ev.status,
  };
}

function findActiveBikeForRider(db: Record<string, any>, riderId: string): Record<string, any> | null {
  const rid = riderId.trim().toUpperCase();
  const bikes: Array<Record<string, any>> = Array.isArray(db.Bikes) ? db.Bikes : [];
  const liveBikes = bikes.filter((b) => String(b.Is_Deleted || '').toUpperCase() !== 'TRUE');
  const assignments = Array.isArray(db.Live_Assigned_Bikes) ? db.Live_Assigned_Bikes : [];
  for (let i = assignments.length - 1; i >= 0; i--) {
    const a = assignments[i];
    if (
      String(a.RiderID || '').trim().toUpperCase() === rid &&
      String(a.AssignmentStatus || '').trim().toUpperCase() === 'ACTIVE'
    ) {
      const targetBikeId = String(a.BikeID || '').trim().toUpperCase();
      const targetPlate = normalizePlateKey(a.RegistrationNumber);
      const bike = liveBikes.find(
        (b) =>
          (targetBikeId && String(b.BikeID || '').trim().toUpperCase() === targetBikeId) ||
          (targetPlate && normalizePlateKey(b.RegistrationNumber) === targetPlate)
      );
      return bike || { BikeID: a.BikeID, RegistrationNumber: a.RegistrationNumber };
    }
  }
  // Fallback 1: Bikes row explicitly pointing to CurrentRiderID
  const directBike = liveBikes.find(
    (b) => String(b.CurrentRiderID || '').trim().toUpperCase() === rid
  );
  if (directBike) return directBike;

  // Fallback 2: Match Riders.BikeNumber against Bikes.RegistrationNumber (normalized)
  const riderRow = (Array.isArray(db.Riders) ? db.Riders : []).find(
    (r: Record<string, any>) =>
      String(r.RiderID || '').trim().toUpperCase() === rid &&
      String(r.Is_Deleted || '').toUpperCase() !== 'TRUE'
  );
  const riderPlate = normalizePlateKey(riderRow?.BikeNumber || riderRow?.RegistrationNumber || '');
  if (riderPlate) {
    const plateBike = liveBikes.find((b) => normalizePlateKey(b.RegistrationNumber) === riderPlate);
    return plateBike || { BikeID: riderRow.BikeID || '', RegistrationNumber: riderRow.BikeNumber };
  }
  return null;
}

function runExpiryAlertsScan(db: Record<string, any>, ctx: DocEquipmentEngineContext): {
  createdCount: number;
  createdAlerts: Array<Record<string, unknown>>;
} {
  ensureArrays(db);
  const existingKeys = new Set<string>(
    db.Document_Alerts.map((a: Record<string, unknown>) => String(a.Alert_Key || '').trim()).filter(Boolean)
  );
  const candidates = buildExpiryAlertCandidates(db.Rider_Documents, db.Bike_Documents, existingKeys);
  const now = ctx.nowDubai();
  const createdAlerts: Array<Record<string, unknown>> = [];

  for (const c of candidates) {
    const alertId = ctx.generateId('DALT');
    const row: Record<string, unknown> = {
      Alert_ID: alertId,
      Alert_Key: c.Alert_Key,
      Source_Sheet: c.Source_Sheet,
      Document_ID: c.Document_ID,
      Entity_Type: c.Entity_Type,
      Entity_ID: c.Entity_ID,
      Entity_Name: c.Entity_Name,
      Document_Category: c.Document_Category,
      Document_Number: c.Document_Number,
      Expiry_Date: c.Expiry_Date,
      Days_To_Expiry: c.Days_To_Expiry,
      Milestone: c.Milestone,
      Severity: c.Severity,
      Message: c.Message,
      Alert_Status: 'OPEN',
      Acknowledged_By: '',
      Acknowledged_At: '',
      Created_At: now,
      Updated_At: now,
      Is_Deleted: 'FALSE',
    };
    db.Document_Alerts.push(row);
    createdAlerts.push(row);

    // Notify Admin & Rider (deduplicated via Alert_Key)
    ctx.addNotification(
      db,
      c.Entity_Type === 'RIDER' ? c.Entity_ID : 'ADMIN',
      c.Milestone === 'EXPIRED' ? 'Document Expired Alert' : 'Document Expiry Warning',
      c.Message,
      c.Milestone === 'EXPIRED' ? 'ALERT' : 'WARNING',
      c.Alert_Key
    );
    if (c.Entity_Type === 'RIDER') {
      ctx.addNotification(
        db,
        'ADMIN',
        c.Milestone === 'EXPIRED' ? 'Rider Document Expired' : 'Rider Document Expiring',
        c.Message,
        c.Milestone === 'EXPIRED' ? 'ALERT' : 'WARNING',
        `ADMIN:${c.Alert_Key}`
      );
    }
  }
  return { createdCount: createdAlerts.length, createdAlerts };
}

export async function handleDocEquipmentAction(
  ctx: DocEquipmentEngineContext,
  action: string,
  payload: Record<string, any>
): Promise<ReturnType<EngineContext['ok']> | null> {
  const token = String(payload.token || '').trim();

  switch (action) {
    // ── Dashboard & Summary ──────────────────────────────────────────────
    case 'getDocEquipmentDashboard': {
      const db = ctx.loadDb();
      ctx.requireAdmin(db, token, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
      ensureArrays(db);
      const summary = computeDocEquipmentDashboardCounts({
        riderDocs: db.Rider_Documents,
        bikeDocs: db.Bike_Documents,
        helmets: db.Helmet_Inventory,
        boxes: db.Box_Inventory,
        sims: db.SIM_Inventory,
        alerts: db.Document_Alerts,
      });
      return ctx.ok('Document, permit, and equipment dashboard loaded.', summary);
    }

    // ── Rider Documents & Permits ────────────────────────────────────────
    case 'getRiderDocumentsList': {
      const db = ctx.loadDb();
      ctx.requireAdmin(db, token, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
      ensureArrays(db);
      const filterRiderId = String(payload.Rider_ID || payload.riderId || '').trim().toUpperCase();
      const filterCategory = payload.Category || payload.category ? normalizeRiderDocCategory(payload.Category || payload.category) : '';
      const includeHistory = Boolean(payload.includeHistory);
      const rows = db.Rider_Documents.filter((r: Record<string, unknown>) => {
        if (String(r.Is_Deleted || '').toUpperCase() === 'TRUE') return false;
        if (!includeHistory && String(r.Is_Replaced || '').toUpperCase() === 'TRUE') return false;
        if (filterRiderId && String(r.Rider_ID || '').trim().toUpperCase() !== filterRiderId) return false;
        if (filterCategory && normalizeRiderDocCategory(r.Document_Category) !== filterCategory) return false;
        return true;
      })
        .map((r: Record<string, unknown>) => decorateRiderDoc(r))
        .reverse();
      return ctx.ok('Rider documents loaded.', rows);
    }

    case 'saveRiderDocument': {
      return ctx.withLock(async () => {
        const db = ctx.loadDb();
        ensureArrays(db);

        let actorLabel = '';
        let riderId = String(payload.Rider_ID || payload.RiderID || '').trim().toUpperCase();
        let isRiderSelf = false;

        if (payload.asRider || payload.scope === 'rider') {
          const { rider } = ctx.requireRider(db, token);
          riderId = String(rider.RiderID || '').trim().toUpperCase();
          actorLabel = `RIDER:${riderId}`;
          isRiderSelf = true;
        } else {
          const { admin } = ctx.requireAdmin(db, token, ['SUPER_ADMIN', 'ADMIN']);
          actorLabel = String(admin.AdminEmail || admin.AdminID || 'ADMIN');
        }

        if (!riderId) return ctx.err('Rider ID is required.');
        const riderRow = (db.Riders || []).find(
          (r: Record<string, unknown>) =>
            String(r.RiderID || '').trim().toUpperCase() === riderId &&
            String(r.Is_Deleted || '').toUpperCase() !== 'TRUE'
        );
        const riderName = String(riderRow?.FullName || payload.Rider_Name || riderId).trim();

        const category = normalizeRiderDocCategory(payload.Document_Category || payload.Category || 'OTHER_DOCUMENTS');
        if (!RIDER_DOCUMENT_CATEGORIES.includes(category)) {
          return ctx.err('Invalid rider document category.');
        }

        const issueDate = normalizeYmdDate(payload.Issue_Date);
        const expiryDate = normalizeYmdDate(payload.Expiry_Date);
        const replaceDocId = String(payload.Replace_Document_ID || '').trim();
        const existingDoc = replaceDocId
          ? db.Rider_Documents.find((d: Record<string, unknown>) => String(d.Document_ID) === replaceDocId)
          : null;

        if (existingDoc && isRiderSelf && String(existingDoc.Rider_ID || '').trim().toUpperCase() !== riderId) {
          return ctx.err('FORBIDDEN: You can only update your own documents.');
        }

        let fileId = String(existingDoc?.File_ID || payload.File_ID || '').trim();
        let driveFileId = String(existingDoc?.Drive_File_ID || '').trim();
        let fileUrl = String(existingDoc?.File_URL || '').trim();
        let fileName = String(existingDoc?.File_Name || payload.File_Name || '').trim();
        let mimeType = String(existingDoc?.Mime_Type || payload.Mime_Type || '').trim();

        const base64Data = String(payload.Base64Data || '').trim();
        let autoMatchedFromDrive = false;
        if (base64Data) {
          fileName = String(payload.File_Name || `${riderId}_${category}.pdf`).trim();
          mimeType = inferDocMime(payload.Mime_Type, fileName);
          assertValidUpload(fileName, mimeType, base64Data);
          const { folderPath, folderLabel } = resolveDocFolder(ctx.storageRoot, 'RIDER', category);
          const uploaded = await ctx.savePrivateFileWithDriveSync(
            db,
            folderPath,
            riderId,
            `${riderId}_${category}_${fileName}`,
            mimeType,
            base64Data,
            'RIDER',
            riderId,
            {
              fileType: category,
              folderLabel,
              relatedRiderId: riderId,
              uploadedBy: actorLabel,
            }
          );
          fileId = uploaded.fileId;
          driveFileId = uploaded.driveFileId || uploaded.fileId;
          fileUrl = uploaded.driveViewLink || `/api/files/${encodeURIComponent(uploaded.fileId)}`;
        } else if (!fileId && !payload.SkipDriveAutoMatch) {
          const candidates = collectLocalDriveCandidates(db);
          const usedIds = collectLocalLinkedFileIds(db);
          const match = findBestDriveFileForRecord({
            scope: 'RIDER',
            entityId: riderId,
            entityName: riderName,
            permitNumber: String(payload.Permit_Number || '').trim(),
            documentNumber: String(payload.Document_Number || payload.Permit_Number || '').trim(),
            category,
            candidates,
            alreadyUsedFileIds: usedIds,
          });
          if (match) {
            fileId = match.candidate.fileId;
            driveFileId = match.candidate.fileId;
            fileUrl = match.candidate.fileUrl || `/api/files/${encodeURIComponent(match.candidate.fileId)}`;
            fileName = fileName || match.candidate.fileName || '';
            mimeType = mimeType || match.candidate.mimeType || '';
            autoMatchedFromDrive = true;
          }
        }
        if (!base64Data && !existingDoc && !fileId && payload.RequireFile !== false && !payload.Expiry_Date && !payload.Permit_Number && !payload.Document_Number) {
          return ctx.err('Upload a PDF/JPG/PNG file, or enter a Permit Number / Expiry Date to auto-link from Drive.');
        }

        const now = ctx.nowDubai();
        const docId = ctx.generateId('RDOC');
        const evalInfo = evaluateDocumentExpiry(expiryDate || existingDoc?.Expiry_Date);

        if (existingDoc) {
          existingDoc.Is_Replaced = 'TRUE';
          existingDoc.Replaced_By_Doc_ID = docId;
          existingDoc.Replaced_By = actorLabel;
          existingDoc.Replaced_At = now;
          existingDoc.Updated_At = now;
        }

        const record: Record<string, unknown> = {
          Document_ID: docId,
          Rider_ID: riderId,
          Rider_Name: riderName,
          Document_Category: category,
          Permit_Number: String(payload.Permit_Number ?? existingDoc?.Permit_Number ?? '').trim(),
          Permit_Type: String(payload.Permit_Type ?? existingDoc?.Permit_Type ?? '').trim(),
          Permit_Country: String(payload.Permit_Country ?? existingDoc?.Permit_Country ?? 'UAE').trim(),
          Document_Number: String(payload.Document_Number ?? payload.Permit_Number ?? existingDoc?.Document_Number ?? '').trim(),
          Issue_Date: issueDate || String(existingDoc?.Issue_Date || ''),
          Expiry_Date: expiryDate || String(existingDoc?.Expiry_Date || ''),
          Permit_Status: evalInfo.status,
          Document_Status: evalInfo.status,
          File_ID: fileId,
          Drive_File_ID: driveFileId,
          File_URL: fileUrl,
          File_Name: fileName,
          Mime_Type: mimeType,
          Notes: String(payload.Notes ?? existingDoc?.Notes ?? '').trim(),
          Is_Replaced: 'FALSE',
          Previous_Document_ID: existingDoc ? String(existingDoc.Document_ID) : '',
          Replaced_By_Doc_ID: '',
          Uploaded_By: actorLabel,
          Created_At: now,
          Updated_At: now,
          Is_Deleted: 'FALSE',
        };

        db.Rider_Documents.push(record);
        runExpiryAlertsScan(db, ctx);
        ctx.logActivity(
          db,
          isRiderSelf ? 'RIDER' : 'ADMIN',
          actorLabel,
          existingDoc ? 'RIDER_DOC_REPLACE' : 'RIDER_DOC_UPLOAD',
          `${category} saved for ${riderId} (${docId}).`
        );
        ctx.saveDb(db);
        ctx.triggerSync();
        return ctx.ok(
          existingDoc
            ? 'Rider document replaced and old version archived.'
            : autoMatchedFromDrive
            ? `Rider document saved and auto-linked from Drive (${fileName}).`
            : 'Rider document saved.',
          { ...decorateRiderDoc(record), autoMatchedFromDrive }
        );
      });
    }

    case 'deleteRiderDocument': {
      return ctx.withLock(() => {
        const db = ctx.loadDb();
        const { admin } = ctx.requireAdmin(db, token, ['SUPER_ADMIN', 'ADMIN']);
        ensureArrays(db);
        const docId = String(payload.Document_ID || '').trim();
        const row = db.Rider_Documents.find((d: Record<string, unknown>) => String(d.Document_ID) === docId);
        if (!row) return ctx.err('Rider document not found.');
        row.Is_Deleted = 'TRUE';
        row.Deleted_By = String(admin.AdminEmail || admin.AdminID);
        row.Deleted_At = ctx.nowDubai();
        row.Updated_At = ctx.nowDubai();
        ctx.logActivity(db, 'ADMIN', String(admin.AdminEmail || admin.AdminID), 'RIDER_DOC_DELETE', `Deleted ${docId}.`);
        ctx.saveDb(db);
        ctx.triggerSync();
        return ctx.ok('Rider document removed.', { Document_ID: docId });
      });
    }

    // ── Bike Documents & Permits ─────────────────────────────────────────
    case 'getBikeDocumentsList': {
      const db = ctx.loadDb();
      let restrictBikeId = '';
      if (payload.asMechanic) {
        if (ctx.requireMechanicOrAdmin) {
          ctx.requireMechanicOrAdmin(db, token);
        } else {
          ctx.requireAdmin(db, token, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
        }
      } else {
        ctx.requireAdmin(db, token, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
      }
      ensureArrays(db);
      const filterBikeId = String(payload.Bike_ID || payload.bikeId || restrictBikeId || '').trim().toUpperCase();
      const filterCategory = payload.Category || payload.category ? normalizeBikeDocCategory(payload.Category || payload.category) : '';
      const includeHistory = Boolean(payload.includeHistory);

      const rows = db.Bike_Documents.filter((b: Record<string, unknown>) => {
        if (String(b.Is_Deleted || '').toUpperCase() === 'TRUE') return false;
        if (!includeHistory && String(b.Is_Replaced || '').toUpperCase() === 'TRUE') return false;
        if (filterBikeId && String(b.Bike_ID || '').trim().toUpperCase() !== filterBikeId) return false;
        if (filterCategory && normalizeBikeDocCategory(b.Document_Category) !== filterCategory) return false;
        return true;
      })
        .map((b: Record<string, unknown>) => decorateBikeDoc(b))
        .reverse();
      return ctx.ok('Bike documents loaded.', rows);
    }

    case 'saveBikeDocument': {
      return ctx.withLock(async () => {
        const db = ctx.loadDb();
        ensureArrays(db);

        let actorLabel = '';
        if (payload.asMechanic && ctx.requireMechanicOrAdmin) {
          const mech = ctx.requireMechanicOrAdmin(db, token);
          actorLabel = `${mech.actorType}:${mech.actorId}`;
        } else {
          const { admin } = ctx.requireAdmin(db, token, ['SUPER_ADMIN', 'ADMIN']);
          actorLabel = String(admin.AdminEmail || admin.AdminID || 'ADMIN');
        }

        const bikeIdRaw = String(payload.Bike_ID || payload.BikeID || '').trim();
        const bikePlateRaw = normalizePlateKey(payload.Bike_Number || payload.RegistrationNumber || bikeIdRaw);
        const bikeRow = (db.Bikes || []).find(
          (b: Record<string, unknown>) =>
            String(b.Is_Deleted || '').toUpperCase() !== 'TRUE' &&
            ((bikeIdRaw && String(b.BikeID || '').trim().toUpperCase() === bikeIdRaw.toUpperCase()) ||
              (bikePlateRaw && normalizePlateKey(b.RegistrationNumber) === bikePlateRaw))
        );
        const bikeId = String(bikeRow?.BikeID || bikeIdRaw).trim().toUpperCase();
        const bikeNum = String(bikeRow?.RegistrationNumber || payload.Bike_Number || payload.RegistrationNumber || bikeId).trim();
        if (!bikeId && !bikeNum) return ctx.err('Bike ID or Plate Number is required.');

        const category = normalizeBikeDocCategory(payload.Document_Category || payload.Document_Type || 'OTHER_DOCUMENTS');
        if (!BIKE_DOCUMENT_CATEGORIES.includes(category)) {
          return ctx.err('Invalid bike document category.');
        }

        const issueDate = normalizeYmdDate(payload.Issue_Date);
        const expiryDate = normalizeYmdDate(payload.Expiry_Date);
        const replaceDocId = String(payload.Replace_Document_ID || '').trim();
        const existingDoc = replaceDocId
          ? db.Bike_Documents.find((d: Record<string, unknown>) => String(d.Document_ID) === replaceDocId)
          : null;

        let fileId = String(existingDoc?.File_ID || payload.File_ID || '').trim();
        let driveFileId = String(existingDoc?.Drive_File_ID || '').trim();
        let fileUrl = String(existingDoc?.File_URL || '').trim();
        let fileName = String(existingDoc?.File_Name || payload.File_Name || '').trim();
        let mimeType = String(existingDoc?.Mime_Type || payload.Mime_Type || '').trim();

        const base64Data = String(payload.Base64Data || '').trim();
        let autoMatchedFromDrive = false;
        if (base64Data) {
          fileName = String(payload.File_Name || `${bikeNum}_${category}.pdf`).trim();
          mimeType = inferDocMime(payload.Mime_Type, fileName);
          assertValidUpload(fileName, mimeType, base64Data);
          const { folderPath, folderLabel } = resolveDocFolder(ctx.storageRoot, 'BIKE', category);
          const uploaded = await ctx.savePrivateFileWithDriveSync(
            db,
            folderPath,
            bikeId,
            `${bikeNum}_${category}_${fileName}`,
            mimeType,
            base64Data,
            'BIKE',
            bikeId,
            {
              fileType: category,
              folderLabel,
              relatedBikeId: bikeId,
              uploadedBy: actorLabel,
            }
          );
          fileId = uploaded.fileId;
          driveFileId = uploaded.driveFileId || uploaded.fileId;
          fileUrl = uploaded.driveViewLink || `/api/files/${encodeURIComponent(uploaded.fileId)}`;
        } else if (!fileId && !payload.SkipDriveAutoMatch) {
          const candidates = collectLocalDriveCandidates(db);
          const usedIds = collectLocalLinkedFileIds(db);
          const match = findBestDriveFileForRecord({
            scope: 'BIKE',
            entityId: bikeId,
            bikeNumber: bikeNum,
            documentNumber: String(payload.Document_Number || '').trim(),
            category,
            candidates,
            alreadyUsedFileIds: usedIds,
          });
          if (match) {
            fileId = match.candidate.fileId;
            driveFileId = match.candidate.fileId;
            fileUrl = match.candidate.fileUrl || `/api/files/${encodeURIComponent(match.candidate.fileId)}`;
            fileName = fileName || match.candidate.fileName || '';
            mimeType = mimeType || match.candidate.mimeType || '';
            autoMatchedFromDrive = true;
          }
        }
        if (!base64Data && !existingDoc && !fileId && !payload.Expiry_Date && !payload.Document_Number) {
          return ctx.err('Upload a PDF/JPG/PNG file, or enter a Document Number / Expiry Date to auto-link from Drive.');
        }

        const now = ctx.nowDubai();
        const docId = ctx.generateId('BDOC');
        const evalInfo = evaluateDocumentExpiry(expiryDate || existingDoc?.Expiry_Date);

        if (existingDoc) {
          existingDoc.Is_Replaced = 'TRUE';
          existingDoc.Replaced_By_Doc_ID = docId;
          existingDoc.Replaced_By = actorLabel;
          existingDoc.Replaced_At = now;
          existingDoc.Updated_At = now;
        }

        const record: Record<string, unknown> = {
          Document_ID: docId,
          Bike_ID: bikeId,
          Bike_Number: bikeNum,
          Document_Category: category,
          Document_Type: category,
          Document_Number: String(payload.Document_Number ?? existingDoc?.Document_Number ?? '').trim(),
          Issue_Date: issueDate || String(existingDoc?.Issue_Date || ''),
          Expiry_Date: expiryDate || String(existingDoc?.Expiry_Date || ''),
          Status: evalInfo.status,
          File_ID: fileId,
          Drive_File_ID: driveFileId,
          File_URL: fileUrl,
          File_Name: fileName,
          Mime_Type: mimeType,
          Notes: String(payload.Notes ?? existingDoc?.Notes ?? '').trim(),
          Is_Replaced: 'FALSE',
          Previous_Document_ID: existingDoc ? String(existingDoc.Document_ID) : '',
          Replaced_By_Doc_ID: '',
          Uploaded_By: actorLabel,
          Created_At: now,
          Updated_At: now,
          Is_Deleted: 'FALSE',
        };

        db.Bike_Documents.push(record);
        // Keep Bike.Mulkiya* fields in sync when Admin uploads/updates Mulkiya (BIKE_REGISTRATION)
        if (category === 'BIKE_REGISTRATION' && bikeRow) {
          if (fileId) {
            bikeRow.MulkiyaFileID = fileId;
            bikeRow.Mulkiya_Drive_File_ID = driveFileId || fileId;
          }
          if (record.Expiry_Date) {
            bikeRow.MulkiyaExpiry = record.Expiry_Date;
            bikeRow.Mulkiya_Expiry_Date = record.Expiry_Date;
          }
          bikeRow.UpdatedAt = now;
        }
        runExpiryAlertsScan(db, ctx);
        ctx.logActivity(
          db,
          actorLabel.startsWith('MECH') ? 'MECHANIC' : 'ADMIN',
          actorLabel,
          existingDoc ? 'BIKE_DOC_REPLACE' : 'BIKE_DOC_UPLOAD',
          `${category} saved for Bike ${bikeNum} (${docId}).`
        );
        ctx.saveDb(db);
        ctx.triggerSync();
        return ctx.ok(
          existingDoc
            ? 'Bike document replaced and history preserved.'
            : autoMatchedFromDrive
            ? `Bike document saved and auto-linked from Drive (${fileName}).`
            : 'Bike document saved.',
          { ...decorateBikeDoc(record), autoMatchedFromDrive }
        );
      });
    }

    case 'deleteBikeDocument': {
      return ctx.withLock(() => {
        const db = ctx.loadDb();
        const { admin } = ctx.requireAdmin(db, token, ['SUPER_ADMIN', 'ADMIN']);
        ensureArrays(db);
        const docId = String(payload.Document_ID || '').trim();
        const row = db.Bike_Documents.find((d: Record<string, unknown>) => String(d.Document_ID) === docId);
        if (!row) return ctx.err('Bike document not found.');
        row.Is_Deleted = 'TRUE';
        row.Deleted_By = String(admin.AdminEmail || admin.AdminID);
        row.Deleted_At = ctx.nowDubai();
        row.Updated_At = ctx.nowDubai();
        ctx.logActivity(db, 'ADMIN', String(admin.AdminEmail || admin.AdminID), 'BIKE_DOC_DELETE', `Deleted ${docId}.`);
        ctx.saveDb(db);
        ctx.triggerSync();
        return ctx.ok('Bike document removed.', { Document_ID: docId });
      });
    }

    // ── Bulk Document Update ─────────────────────────────────────────────
    case 'bulkUpdateDocuments': {
      return ctx.withLock(async () => {
        const db = ctx.loadDb();
        const { admin } = ctx.requireAdmin(db, token, ['SUPER_ADMIN', 'ADMIN']);
        ensureArrays(db);

        const targetType = String(payload.Target_Type || 'RIDER').trim().toUpperCase() === 'BIKE' ? 'BIKE' : 'RIDER';
        const rawIds: string[] = Array.isArray(payload.Target_IDs) ? payload.Target_IDs : [];
        const base64Data = String(payload.Base64Data || '').trim();
        const fileName = String(payload.File_Name || '').trim();
        const mimeType = inferDocMime(payload.Mime_Type, fileName || 'bulk.pdf');
        const category =
          targetType === 'RIDER'
            ? normalizeRiderDocCategory(payload.Category)
            : normalizeBikeDocCategory(payload.Category);

        const validation = validateBulkDocumentPayload({
          targetType,
          targetIds: rawIds,
          category,
          expiryDate: payload.Expiry_Date,
          hasFile: Boolean(base64Data),
        });
        if (!validation.ok) return ctx.err(validation.error);

        if (base64Data) {
          assertValidUpload(fileName || 'bulk.pdf', mimeType, base64Data);
        }

        const actorLabel = String(admin.AdminEmail || admin.AdminID || 'ADMIN');
        const issueDate = normalizeYmdDate(payload.Issue_Date);
        const now = ctx.nowDubai();
        const succeeded: Array<{ id: string; docId: string; status: string }> = [];
        const failed: Array<{ id: string; error: string }> = [];

        for (const tid of validation.cleanIds) {
          try {
            const cleanId = tid.toUpperCase();
            if (targetType === 'RIDER') {
              const rider = (db.Riders || []).find(
                (r: Record<string, unknown>) =>
                  String(r.RiderID || '').trim().toUpperCase() === cleanId &&
                  String(r.Is_Deleted || '').toUpperCase() !== 'TRUE'
              );
              if (!rider) {
                failed.push({ id: tid, error: 'Rider ID not found.' });
                continue;
              }
              const prev = [...db.Rider_Documents]
                .reverse()
                .find(
                  (d: Record<string, unknown>) =>
                    isRowActive(d) &&
                    String(d.Rider_ID || '').trim().toUpperCase() === cleanId &&
                    normalizeRiderDocCategory(d.Document_Category) === category
                );

              let fileId = String(prev?.File_ID || '');
              let driveFileId = String(prev?.Drive_File_ID || '');
              let fileUrl = String(prev?.File_URL || '');
              let finalFileName = String(prev?.File_Name || '');
              let finalMime = String(prev?.Mime_Type || '');
              if (base64Data) {
                const { folderPath, folderLabel } = resolveDocFolder(ctx.storageRoot, 'RIDER', category);
                const uploaded = await ctx.savePrivateFileWithDriveSync(
                  db,
                  folderPath,
                  cleanId,
                  `${cleanId}_${category}_${fileName || 'document.pdf'}`,
                  mimeType,
                  base64Data,
                  'RIDER',
                  cleanId,
                  { fileType: category, folderLabel, relatedRiderId: cleanId, uploadedBy: actorLabel }
                );
                fileId = uploaded.fileId;
                driveFileId = uploaded.driveFileId || uploaded.fileId;
                fileUrl = uploaded.driveViewLink || `/api/files/${encodeURIComponent(uploaded.fileId)}`;
                finalFileName = fileName || `${cleanId}_${category}.pdf`;
                finalMime = mimeType;
              }

              const docId = ctx.generateId('RDOC');
              const finalExpiry = validation.normalizedExpiry || String(prev?.Expiry_Date || '');
              const ev = evaluateDocumentExpiry(finalExpiry);
              if (prev) {
                prev.Is_Replaced = 'TRUE';
                prev.Replaced_By_Doc_ID = docId;
                prev.Replaced_By = actorLabel;
                prev.Replaced_At = now;
                prev.Updated_At = now;
              }
              db.Rider_Documents.push({
                Document_ID: docId,
                Rider_ID: cleanId,
                Rider_Name: String(rider.FullName || cleanId),
                Document_Category: category,
                Permit_Number: String(prev?.Permit_Number || ''),
                Permit_Type: String(payload.Permit_Type || prev?.Permit_Type || ''),
                Permit_Country: String(payload.Permit_Country || prev?.Permit_Country || 'UAE'),
                Document_Number: String(prev?.Document_Number || ''),
                Issue_Date: issueDate || String(prev?.Issue_Date || ''),
                Expiry_Date: finalExpiry,
                Permit_Status: ev.status,
                Document_Status: ev.status,
                File_ID: fileId,
                Drive_File_ID: driveFileId,
                File_URL: fileUrl,
                File_Name: finalFileName,
                Mime_Type: finalMime,
                Notes: String(payload.Notes || prev?.Notes || 'Bulk updated').trim(),
                Is_Replaced: 'FALSE',
                Previous_Document_ID: prev ? String(prev.Document_ID) : '',
                Replaced_By_Doc_ID: '',
                Uploaded_By: actorLabel,
                Created_At: now,
                Updated_At: now,
                Is_Deleted: 'FALSE',
              });
              succeeded.push({ id: cleanId, docId, status: ev.status });
            } else {
              const bike = (db.Bikes || []).find(
                (b: Record<string, unknown>) =>
                  String(b.Is_Deleted || '').toUpperCase() !== 'TRUE' &&
                  (String(b.BikeID || '').trim().toUpperCase() === cleanId ||
                    String(b.RegistrationNumber || '').trim().toUpperCase() === cleanId)
              );
              if (!bike) {
                failed.push({ id: tid, error: 'Bike ID / Plate not found.' });
                continue;
              }
              const realBikeId = String(bike.BikeID || cleanId).trim().toUpperCase();
              const bikeNum = String(bike.RegistrationNumber || realBikeId).trim();
              const prev = [...db.Bike_Documents]
                .reverse()
                .find(
                  (d: Record<string, unknown>) =>
                    isRowActive(d) &&
                    String(d.Bike_ID || '').trim().toUpperCase() === realBikeId &&
                    normalizeBikeDocCategory(d.Document_Category) === category
                );

              let fileId = String(prev?.File_ID || '');
              let driveFileId = String(prev?.Drive_File_ID || '');
              let fileUrl = String(prev?.File_URL || '');
              let finalFileName = String(prev?.File_Name || '');
              let finalMime = String(prev?.Mime_Type || '');
              if (base64Data) {
                const { folderPath, folderLabel } = resolveDocFolder(ctx.storageRoot, 'BIKE', category);
                const uploaded = await ctx.savePrivateFileWithDriveSync(
                  db,
                  folderPath,
                  realBikeId,
                  `${bikeNum}_${category}_${fileName || 'document.pdf'}`,
                  mimeType,
                  base64Data,
                  'BIKE',
                  realBikeId,
                  { fileType: category, folderLabel, relatedBikeId: realBikeId, uploadedBy: actorLabel }
                );
                fileId = uploaded.fileId;
                driveFileId = uploaded.driveFileId || uploaded.fileId;
                fileUrl = uploaded.driveViewLink || `/api/files/${encodeURIComponent(uploaded.fileId)}`;
                finalFileName = fileName || `${bikeNum}_${category}.pdf`;
                finalMime = mimeType;
              }

              const docId = ctx.generateId('BDOC');
              const finalExpiry = validation.normalizedExpiry || String(prev?.Expiry_Date || '');
              const ev = evaluateDocumentExpiry(finalExpiry);
              if (prev) {
                prev.Is_Replaced = 'TRUE';
                prev.Replaced_By_Doc_ID = docId;
                prev.Replaced_By = actorLabel;
                prev.Replaced_At = now;
                prev.Updated_At = now;
              }
              db.Bike_Documents.push({
                Document_ID: docId,
                Bike_ID: realBikeId,
                Bike_Number: bikeNum,
                Document_Category: category,
                Document_Type: category,
                Document_Number: String(prev?.Document_Number || ''),
                Issue_Date: issueDate || String(prev?.Issue_Date || ''),
                Expiry_Date: finalExpiry,
                Status: ev.status,
                File_ID: fileId,
                Drive_File_ID: driveFileId,
                File_URL: fileUrl,
                File_Name: finalFileName,
                Mime_Type: finalMime,
                Notes: String(payload.Notes || prev?.Notes || 'Bulk updated').trim(),
                Is_Replaced: 'FALSE',
                Previous_Document_ID: prev ? String(prev.Document_ID) : '',
                Replaced_By_Doc_ID: '',
                Uploaded_By: actorLabel,
                Created_At: now,
                Updated_At: now,
                Is_Deleted: 'FALSE',
              });
              succeeded.push({ id: realBikeId, docId, status: ev.status });
            }
          } catch (err) {
            failed.push({ id: tid, error: err instanceof Error ? err.message : 'Update failed.' });
          }
        }

        runExpiryAlertsScan(db, ctx);
        ctx.logActivity(
          db,
          'ADMIN',
          actorLabel,
          'BULK_DOCUMENT_UPDATE',
          `Bulk ${targetType} ${category}: ${succeeded.length} succeeded, ${failed.length} failed.`
        );
        ctx.saveDb(db);
        ctx.triggerSync();

        return ctx.ok(
          `Bulk update complete: ${succeeded.length} succeeded, ${failed.length} failed.`,
          { targetType, category, succeeded, failed }
        );
      });
    }

    // ── Separate Helmet / Box / SIM Inventory ────────────────────────────
    case 'getEquipmentInventory': {
      const db = ctx.loadDb();
      ctx.requireAdmin(db, token, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
      ensureArrays(db);
      const eqType = payload.Equipment_Type ? normalizeEquipmentType(payload.Equipment_Type) : null;
      const filterActive = (arr: Array<Record<string, unknown>>) =>
        arr.filter((r) => String(r.Is_Deleted || '').toUpperCase() !== 'TRUE').reverse();

      const helmets = eqType && eqType !== 'HELMET' ? [] : filterActive(db.Helmet_Inventory);
      const boxes = eqType && eqType !== 'BOX' ? [] : filterActive(db.Box_Inventory);
      const sims = eqType && eqType !== 'SIM' ? [] : filterActive(db.SIM_Inventory);

      return ctx.ok('Equipment inventory loaded.', {
        helmets,
        boxes,
        sims,
        counts: {
          helmets: computeHelmetInventoryCounts(db.Helmet_Inventory),
          boxes: computeBoxInventoryCounts(db.Box_Inventory),
          sims: computeSimInventoryCounts(db.SIM_Inventory),
        },
      });
    }

    case 'saveEquipmentItem': {
      return ctx.withLock(() => {
        const db = ctx.loadDb();
        const { admin } = ctx.requireAdmin(db, token, ['SUPER_ADMIN', 'ADMIN']);
        ensureArrays(db);
        const eqType = normalizeEquipmentType(payload.Equipment_Type);
        if (!eqType) return ctx.err('Equipment_Type must be HELMET, BOX, or SIM.');

        const sheetKey = inventoryKeyForType(eqType);
        const idField = inventoryIdFieldForType(eqType);
        const rawId = String(payload[idField] || payload.Equipment_ID || '').trim().toUpperCase();
        const itemId = rawId || ctx.generateId(eqType === 'HELMET' ? 'HLM' : eqType === 'BOX' ? 'BOX' : 'SIM');
        const list = db[sheetKey] as Array<Record<string, unknown>>;
        const existing = list.find(
          (r) => String(r[idField] || '').trim().toUpperCase() === itemId && String(r.Is_Deleted || '').toUpperCase() !== 'TRUE'
        );
        const now = ctx.nowDubai();
        const nextStatus = String(payload.Status || existing?.Status || 'AVAILABLE').trim().toUpperCase();

        if (eqType === 'HELMET') {
          const rec: Record<string, unknown> = {
            Helmet_ID: itemId,
            Helmet_Brand: String(payload.Helmet_Brand ?? existing?.Helmet_Brand ?? '').trim(),
            Helmet_Size: String(payload.Helmet_Size ?? existing?.Helmet_Size ?? 'M').trim(),
            Condition: String(payload.Condition ?? existing?.Condition ?? 'GOOD').trim(),
            Issue_Date: normalizeYmdDate(payload.Issue_Date) || String(existing?.Issue_Date || ''),
            Return_Date: normalizeYmdDate(payload.Return_Date) || String(existing?.Return_Date || ''),
            Assigned_Rider_ID: String(existing?.Assigned_Rider_ID || ''),
            Status: nextStatus,
            Notes: String(payload.Notes ?? existing?.Notes ?? '').trim(),
            Created_At: String(existing?.Created_At || now),
            Updated_At: now,
            Is_Deleted: 'FALSE',
          };
          if (existing) Object.assign(existing, rec);
          else list.push(rec);
        } else if (eqType === 'BOX') {
          const rec: Record<string, unknown> = {
            Box_ID: itemId,
            Box_Brand: String(payload.Box_Brand ?? existing?.Box_Brand ?? '').trim(),
            Box_Color: String(payload.Box_Color ?? existing?.Box_Color ?? '').trim(),
            Condition: String(payload.Condition ?? existing?.Condition ?? 'GOOD').trim(),
            Issue_Date: normalizeYmdDate(payload.Issue_Date) || String(existing?.Issue_Date || ''),
            Return_Date: normalizeYmdDate(payload.Return_Date) || String(existing?.Return_Date || ''),
            Assigned_Rider_ID: String(existing?.Assigned_Rider_ID || ''),
            Status: nextStatus,
            Notes: String(payload.Notes ?? existing?.Notes ?? '').trim(),
            Created_At: String(existing?.Created_At || now),
            Updated_At: now,
            Is_Deleted: 'FALSE',
          };
          if (existing) Object.assign(existing, rec);
          else list.push(rec);
        } else {
          const simNum = String(payload.SIM_Number ?? existing?.SIM_Number ?? '').trim();
          if (!simNum) return ctx.err('SIM Number is required.');
          const rec: Record<string, unknown> = {
            SIM_ID: itemId,
            SIM_Number: simNum,
            SIM_Type: normalizeSimType(payload.SIM_Type ?? existing?.SIM_Type ?? 'COMPANY SIM'),
            SIM_Provider: String(payload.SIM_Provider ?? existing?.SIM_Provider ?? '').trim(),
            Issue_Date: normalizeYmdDate(payload.Issue_Date) || String(existing?.Issue_Date || ''),
            Return_Date: normalizeYmdDate(payload.Return_Date) || String(existing?.Return_Date || ''),
            Assigned_Rider_ID: String(existing?.Assigned_Rider_ID || ''),
            Status: nextStatus,
            Notes: String(payload.Notes ?? existing?.Notes ?? '').trim(),
            Created_At: String(existing?.Created_At || now),
            Updated_At: now,
            Is_Deleted: 'FALSE',
          };
          if (existing) Object.assign(existing, rec);
          else list.push(rec);
        }

        ctx.logActivity(
          db,
          'ADMIN',
          String(admin.AdminEmail || admin.AdminID),
          existing ? 'EQUIPMENT_UPDATE' : 'EQUIPMENT_ADD',
          `${eqType} ${itemId} saved (${nextStatus}).`
        );
        ctx.saveDb(db);
        ctx.triggerSync();
        return ctx.ok(`${eqType} ${itemId} saved.`, {
          Equipment_Type: eqType,
          Equipment_ID: itemId,
          counts: {
            helmets: computeHelmetInventoryCounts(db.Helmet_Inventory),
            boxes: computeBoxInventoryCounts(db.Box_Inventory),
            sims: computeSimInventoryCounts(db.SIM_Inventory),
          },
        });
      });
    }

    // ── Equipment Assignments & Returns ──────────────────────────────────
    case 'getEquipmentAssignments': {
      const db = ctx.loadDb();
      ctx.requireAdmin(db, token, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
      ensureArrays(db);
      const eqType = payload.Equipment_Type ? normalizeEquipmentType(payload.Equipment_Type) : null;
      const riderFilter = String(payload.Rider_ID || '').trim().toUpperCase();
      const statusFilter = String(payload.Status || '').trim().toUpperCase();
      const assignments = db.Equipment_Assignments.filter((a: Record<string, unknown>) => {
        if (String(a.Is_Deleted || '').toUpperCase() === 'TRUE') return false;
        if (eqType && normalizeEquipmentType(a.Equipment_Type) !== eqType) return false;
        if (riderFilter && String(a.Rider_ID || '').trim().toUpperCase() !== riderFilter) return false;
        if (statusFilter && String(a.Equipment_Status || '').trim().toUpperCase() !== statusFilter) return false;
        return true;
      }).reverse();
      const returns = db.Equipment_Returns.filter(
        (r: Record<string, unknown>) => String(r.Is_Deleted || '').toUpperCase() !== 'TRUE'
      ).reverse();
      return ctx.ok('Equipment assignments loaded.', { assignments, returns });
    }

    case 'assignEquipment': {
      return ctx.withLock(() => {
        const db = ctx.loadDb();
        const { admin } = ctx.requireAdmin(db, token, ['SUPER_ADMIN', 'ADMIN']);
        ensureArrays(db);

        const eqType = normalizeEquipmentType(payload.Equipment_Type);
        if (!eqType) return ctx.err('Equipment Type must be HELMET, BOX, or SIM.');
        const equipmentId = String(payload.Equipment_ID || '').trim().toUpperCase();
        const riderId = String(payload.Rider_ID || '').trim().toUpperCase();
        if (!equipmentId || !riderId) return ctx.err('Both Equipment ID and Rider ID are required.');

        // Prevent duplicate active assignment for the same equipment item
        const activeExisting = findActiveEquipmentAssignment(db.Equipment_Assignments, eqType, equipmentId);
        if (activeExisting) {
          return ctx.err(
            `DUPLICATE BLOCKED: ${eqType} ${equipmentId} is already assigned to Rider ${activeExisting.Rider_Name || activeExisting.Rider_ID} (${activeExisting.Rider_ID}). Return or transfer it first.`
          );
        }

        const sheetKey = inventoryKeyForType(eqType);
        const idField = inventoryIdFieldForType(eqType);
        const brandField = inventoryBrandFieldForType(eqType);
        const invItem = (db[sheetKey] as Array<Record<string, unknown>>).find(
          (i) => String(i[idField] || '').trim().toUpperCase() === equipmentId && String(i.Is_Deleted || '').toUpperCase() !== 'TRUE'
        );
        if (!invItem) return ctx.err(`${eqType} ${equipmentId} not found in inventory.`);

        const invStatus = String(invItem.Status || 'AVAILABLE').trim().toUpperCase();
        if (invStatus === 'DAMAGED' || invStatus === 'DEACTIVATED' || invStatus === 'LOST') {
          return ctx.err(`Cannot assign ${eqType} ${equipmentId} because its status is ${invStatus}.`);
        }

        const riderRow = (db.Riders || []).find(
          (r: Record<string, unknown>) =>
            String(r.RiderID || '').trim().toUpperCase() === riderId &&
            String(r.Is_Deleted || '').toUpperCase() !== 'TRUE'
        );
        if (!riderRow) return ctx.err(`Rider ${riderId} not found.`);

        const activeBike = findActiveBikeForRider(db, riderId);
        const issueDate = normalizeYmdDate(payload.Issue_Date) || ctx.nowDubai().slice(0, 10);
        const now = ctx.nowDubai();
        const actor = String(admin.AdminEmail || admin.AdminID);
        const assignmentId = ctx.generateId('EQA');

        invItem.Status = 'ISSUED';
        invItem.Assigned_Rider_ID = riderId;
        invItem.Issue_Date = issueDate;
        invItem.Return_Date = '';
        invItem.Updated_At = now;

        const record: Record<string, unknown> = {
          Assignment_ID: assignmentId,
          Rider_ID: riderId,
          Rider_Name: String(riderRow.FullName || riderId),
          Bike_Number: String(payload.Bike_Number || activeBike?.RegistrationNumber || riderRow.BikeNumber || '').trim(),
          Equipment_Type: eqType,
          Equipment_ID: equipmentId,
          Brand: String(invItem[brandField] || payload.Brand || '').trim(),
          Issue_Date: issueDate,
          Return_Date: '',
          Equipment_Status: 'ISSUED',
          Remarks: String(payload.Remarks || '').trim(),
          Assigned_By: actor,
          Created_At: now,
          Updated_At: now,
          Is_Deleted: 'FALSE',
        };
        db.Equipment_Assignments.push(record);
        ctx.addNotification(
          db,
          riderId,
          `${eqType} Issued`,
          `${eqType} ${equipmentId} (${record.Brand || 'FLEDX'}) has been assigned to you.`,
          'INFO',
          `EQA:${assignmentId}`
        );
        ctx.logActivity(db, 'ADMIN', actor, 'EQUIPMENT_ASSIGN', `Issued ${eqType} ${equipmentId} to ${riderId}.`);
        ctx.saveDb(db);
        ctx.triggerSync();

        return ctx.ok(`${eqType} ${equipmentId} assigned to ${riderRow.FullName || riderId}.`, record);
      });
    }

    case 'returnEquipment': {
      return ctx.withLock(() => {
        const db = ctx.loadDb();
        const { admin } = ctx.requireAdmin(db, token, ['SUPER_ADMIN', 'ADMIN']);
        ensureArrays(db);

        const assignmentId = String(payload.Assignment_ID || '').trim();
        const assignment = db.Equipment_Assignments.find(
          (a: Record<string, unknown>) => String(a.Assignment_ID || '') === assignmentId
        );
        if (!assignment) return ctx.err('Equipment assignment not found.');
        if (String(assignment.Equipment_Status || '').toUpperCase() === 'RETURNED') {
          return ctx.err('This equipment item is already marked returned.');
        }

        const eqType = normalizeEquipmentType(assignment.Equipment_Type);
        if (!eqType) return ctx.err('Invalid equipment type on assignment.');
        const equipmentId = String(assignment.Equipment_ID || '').trim().toUpperCase();
        const returnDate = normalizeYmdDate(payload.Return_Date) || ctx.nowDubai().slice(0, 10);
        const condition = String(payload.Return_Condition || 'GOOD').trim().toUpperCase();
        const restockStatus =
          condition === 'DAMAGED'
            ? 'DAMAGED'
            : condition === 'LOST'
            ? 'LOST'
            : String(payload.Next_Status || 'AVAILABLE').trim().toUpperCase();
        const now = ctx.nowDubai();
        const actor = String(admin.AdminEmail || admin.AdminID);

        assignment.Equipment_Status = 'RETURNED';
        assignment.Return_Date = returnDate;
        assignment.Updated_At = now;

        const sheetKey = inventoryKeyForType(eqType);
        const idField = inventoryIdFieldForType(eqType);
        const invItem = (db[sheetKey] as Array<Record<string, unknown>>).find(
          (i) => String(i[idField] || '').trim().toUpperCase() === equipmentId
        );
        if (invItem) {
          invItem.Status = restockStatus;
          invItem.Return_Date = returnDate;
          invItem.Assigned_Rider_ID = '';
          invItem.Updated_At = now;
        }

        const returnRec: Record<string, unknown> = {
          Return_ID: ctx.generateId('EQR'),
          Assignment_ID: assignmentId,
          Rider_ID: assignment.Rider_ID,
          Rider_Name: assignment.Rider_Name,
          Equipment_Type: eqType,
          Equipment_ID: equipmentId,
          Brand: assignment.Brand,
          Issue_Date: assignment.Issue_Date,
          Return_Date: returnDate,
          Return_Condition: condition,
          Next_Inventory_Status: restockStatus,
          Remarks: String(payload.Remarks || '').trim(),
          Processed_By: actor,
          Created_At: now,
          Is_Deleted: 'FALSE',
        };
        db.Equipment_Returns.push(returnRec);
        ctx.logActivity(db, 'ADMIN', actor, 'EQUIPMENT_RETURN', `Returned ${eqType} ${equipmentId} (${condition} -> ${restockStatus}).`);
        ctx.saveDb(db);
        ctx.triggerSync();

        return ctx.ok(`${eqType} ${equipmentId} returned and inventory updated to ${restockStatus}.`, returnRec);
      });
    }

    case 'transferEquipment': {
      return ctx.withLock(() => {
        const db = ctx.loadDb();
        const { admin } = ctx.requireAdmin(db, token, ['SUPER_ADMIN', 'ADMIN']);
        ensureArrays(db);

        const assignmentId = String(payload.Assignment_ID || '').trim();
        const newRiderId = String(payload.New_Rider_ID || '').trim().toUpperCase();
        if (!assignmentId || !newRiderId) return ctx.err('Assignment ID and New Rider ID are required.');

        const prevAssignment = db.Equipment_Assignments.find(
          (a: Record<string, unknown>) => String(a.Assignment_ID) === assignmentId
        );
        if (!prevAssignment) return ctx.err('Original assignment not found.');
        const newRider = (db.Riders || []).find(
          (r: Record<string, unknown>) =>
            String(r.RiderID || '').trim().toUpperCase() === newRiderId &&
            String(r.Is_Deleted || '').toUpperCase() !== 'TRUE'
        );
        if (!newRider) return ctx.err(`Target Rider ${newRiderId} not found.`);

        const eqType = normalizeEquipmentType(prevAssignment.Equipment_Type);
        if (!eqType) return ctx.err('Invalid equipment type.');
        const equipmentId = String(prevAssignment.Equipment_ID || '').trim().toUpperCase();
        const today = ctx.nowDubai().slice(0, 10);
        const now = ctx.nowDubai();
        const actor = String(admin.AdminEmail || admin.AdminID);

        prevAssignment.Equipment_Status = 'TRANSFERRED';
        prevAssignment.Return_Date = today;
        prevAssignment.Updated_At = now;

        const sheetKey = inventoryKeyForType(eqType);
        const idField = inventoryIdFieldForType(eqType);
        const invItem = (db[sheetKey] as Array<Record<string, unknown>>).find(
          (i) => String(i[idField] || '').trim().toUpperCase() === equipmentId
        );
        if (invItem) {
          invItem.Status = 'ISSUED';
          invItem.Assigned_Rider_ID = newRiderId;
          invItem.Issue_Date = today;
          invItem.Return_Date = '';
          invItem.Updated_At = now;
        }

        const activeBike = findActiveBikeForRider(db, newRiderId);
        const nextAssignment: Record<string, unknown> = {
          Assignment_ID: ctx.generateId('EQA'),
          Rider_ID: newRiderId,
          Rider_Name: String(newRider.FullName || newRiderId),
          Bike_Number: String(activeBike?.RegistrationNumber || newRider.BikeNumber || ''),
          Equipment_Type: eqType,
          Equipment_ID: equipmentId,
          Brand: prevAssignment.Brand,
          Issue_Date: today,
          Return_Date: '',
          Equipment_Status: 'ISSUED',
          Remarks: `Transferred from ${prevAssignment.Rider_ID}. ${String(payload.Remarks || '').trim()}`.trim(),
          Assigned_By: actor,
          Created_At: now,
          Updated_At: now,
          Is_Deleted: 'FALSE',
        };
        db.Equipment_Assignments.push(nextAssignment);
        ctx.logActivity(db, 'ADMIN', actor, 'EQUIPMENT_TRANSFER', `Transferred ${eqType} ${equipmentId} from ${prevAssignment.Rider_ID} to ${newRiderId}.`);
        ctx.saveDb(db);
        ctx.triggerSync();

        return ctx.ok(`${eqType} ${equipmentId} transferred to ${newRider.FullName || newRiderId}.`, nextAssignment);
      });
    }

    // ── Expiry Alerts ────────────────────────────────────────────────────
    case 'getDocumentAlerts': {
      const db = ctx.loadDb();
      ctx.requireAdmin(db, token, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
      ensureArrays(db);
      const statusFilter = String(payload.Status || '').trim().toUpperCase();
      const rows = db.Document_Alerts.filter((a: Record<string, unknown>) => {
        if (String(a.Is_Deleted || '').toUpperCase() === 'TRUE') return false;
        if (statusFilter && String(a.Alert_Status || 'OPEN').toUpperCase() !== statusFilter) return false;
        return true;
      }).reverse();
      return ctx.ok('Document expiry alerts loaded.', rows);
    }

    case 'runDocumentExpiryAlertsCheck': {
      return ctx.withLock(() => {
        const db = ctx.loadDb();
        ctx.requireAdmin(db, token, ['SUPER_ADMIN', 'ADMIN']);
        ensureArrays(db);
        const result = runExpiryAlertsScan(db, ctx);
        ctx.saveDb(db);
        ctx.triggerSync();
        return ctx.ok(
          result.createdCount > 0
            ? `Created ${result.createdCount} new expiry alert(s).`
            : 'No new expiry alerts needed — all alerts are up to date.',
          result
        );
      });
    }

    case 'acknowledgeDocumentAlert': {
      return ctx.withLock(() => {
        const db = ctx.loadDb();
        const { admin } = ctx.requireAdmin(db, token, ['SUPER_ADMIN', 'ADMIN']);
        ensureArrays(db);
        const alertId = String(payload.Alert_ID || '').trim();
        const row = db.Document_Alerts.find((a: Record<string, unknown>) => String(a.Alert_ID) === alertId);
        if (!row) return ctx.err('Alert not found.');
        row.Alert_Status = 'ACKNOWLEDGED';
        row.Acknowledged_By = String(admin.AdminEmail || admin.AdminID);
        row.Acknowledged_At = ctx.nowDubai();
        row.Updated_At = ctx.nowDubai();
        ctx.saveDb(db);
        ctx.triggerSync();
        return ctx.ok('Alert acknowledged.', row);
      });
    }

    // ── Rider Self-Service (Strictly Own Data Only) ──────────────────────
    case 'riderGetMyDocsAndEquipment': {
      const db = ctx.loadDb();
      const { rider } = ctx.requireRider(db, token);
      ensureArrays(db);
      const rid = String(rider.RiderID || '').trim().toUpperCase();
      const activeBike = findActiveBikeForRider(db, rid);
      const activeBikeId = String(activeBike?.BikeID || '').trim().toUpperCase();

      const riderDocuments = db.Rider_Documents.filter(
        (d: Record<string, unknown>) =>
          isRowActive(d) && String(d.Rider_ID || '').trim().toUpperCase() === rid
      )
        .map((d: Record<string, unknown>) => decorateRiderDoc(d))
        .reverse();

      const riderHistory = db.Rider_Documents.filter(
        (d: Record<string, unknown>) =>
          String(d.Is_Deleted || '').toUpperCase() !== 'TRUE' &&
          String(d.Is_Replaced || '').toUpperCase() === 'TRUE' &&
          String(d.Rider_ID || '').trim().toUpperCase() === rid
      )
        .map((d: Record<string, unknown>) => decorateRiderDoc(d))
        .reverse();

      const bikeDocuments = activeBike
        ? db.Bike_Documents.filter(
            (b: Record<string, unknown>) => isRowActive(b) && bikeMatchesDocument(activeBike, b)
          )
            .map((b: Record<string, unknown>) => decorateBikeDoc(b))
            .reverse()
        : [];

      // Include legacy Mulkiya from Bikes.MulkiyaFileID / Mulkiya_Drive_File_ID if not already in Bike_Documents
      const hasBikeRegInDocs = bikeDocuments.some(
        (b: Record<string, unknown>) =>
          normalizeBikeDocCategory(b.Document_Category) === 'BIKE_REGISTRATION' && Boolean(b.File_ID || b.Drive_File_ID)
      );
      const legacyMulkiyaId = String(activeBike?.MulkiyaFileID || activeBike?.Mulkiya_Drive_File_ID || '').trim();
      if (activeBike && !hasBikeRegInDocs && legacyMulkiyaId) {
        bikeDocuments.unshift(
          decorateBikeDoc({
            Document_ID: `LEGACY-MULKIYA-${activeBikeId || normalizePlateKey(activeBike.RegistrationNumber)}`,
            Bike_ID: activeBikeId,
            Bike_Number: String(activeBike.RegistrationNumber || activeBikeId),
            Document_Category: 'BIKE_REGISTRATION',
            Document_Type: 'BIKE_REGISTRATION',
            Document_Number: String(activeBike.RegistrationNumber || activeBikeId),
            Issue_Date: '',
            Expiry_Date: String(activeBike.MulkiyaExpiry || activeBike.Mulkiya_Expiry_Date || ''),
            File_ID: legacyMulkiyaId,
            Drive_File_ID: legacyMulkiyaId,
            File_Name: `Mulkiya_${String(activeBike.RegistrationNumber || activeBikeId)}`,
            Notes: 'Synced from Bike Mulkiya record.',
            Is_Replaced: 'FALSE',
            Is_Deleted: 'FALSE',
          })
        );
      }

      const equipment = db.Equipment_Assignments.filter(
        (a: Record<string, unknown>) =>
          String(a.Is_Deleted || '').toUpperCase() !== 'TRUE' &&
          String(a.Rider_ID || '').trim().toUpperCase() === rid
      ).reverse();

      return ctx.ok('Your documents and assigned equipment loaded.', {
        riderId: rid,
        activeBike,
        riderDocuments,
        riderHistory,
        bikeDocuments,
        equipment,
      });
    }

    case 'syncDriveDocuments': {
      return ctx.withLock(() => {
        const db = ctx.loadDb();
        const { admin } = ctx.requireAdmin(db, token, ['SUPER_ADMIN', 'ADMIN']);
        ensureArrays(db);
        const actorLabel = String(admin.AdminEmail || admin.AdminID || 'ADMIN');
        const requestedScope = String(payload.scope || 'ALL').trim().toUpperCase();
        const syncScope: 'ALL' | 'RIDER' | 'BIKE' =
          requestedScope === 'RIDER' || requestedScope === 'BIKE' ? requestedScope : 'ALL';
        const summary = runScopedDriveSync(db, ctx, {
          actorLabel,
          scope: syncScope,
          hideUnmatched: false,
        });
        if (summary.linkedCount > 0 || summary.importedCount > 0) {
          runExpiryAlertsScan(db, ctx);
          ctx.saveDb(db);
          ctx.triggerSync();
        }
        const msg = `Drive sync complete: ${summary.linkedCount} linked, ${summary.importedCount} imported${summary.unmatchedCount > 0 ? ` (${summary.unmatchedCount} unmatched).` : '.'}`;
        return ctx.ok(msg, summary);
      });
    }

    case 'mechanicSyncBikeDriveDocuments': {
      return ctx.withLock(() => {
        const db = ctx.loadDb();
        let actorLabel = '';
        if (ctx.requireMechanicOrAdmin) {
          const mech = ctx.requireMechanicOrAdmin(db, token);
          actorLabel = `${mech.actorType}:${mech.actorId}`;
        } else {
          const { admin } = ctx.requireAdmin(db, token, ['SUPER_ADMIN', 'ADMIN']);
          actorLabel = String(admin.AdminEmail || admin.AdminID || 'ADMIN');
        }
        ensureArrays(db);
        const summary = runScopedDriveSync(db, ctx, {
          actorLabel,
          scope: 'BIKE',
          hideUnmatched: true,
        });
        if (summary.linkedCount > 0 || summary.importedCount > 0) {
          runExpiryAlertsScan(db, ctx);
          ctx.saveDb(db);
          ctx.triggerSync();
        }
        const msg = `Bike Drive sync complete: ${summary.linkedCount} linked, ${summary.importedCount} imported.`;
        return ctx.ok(msg, summary);
      });
    }

    case 'riderSyncMyDriveDocuments': {
      return ctx.withLock(() => {
        const db = ctx.loadDb();
        const { rider } = ctx.requireRider(db, token);
        ensureArrays(db);
        const riderId = String(rider.RiderID || '').trim().toUpperCase();
        const activeBike = findActiveBikeForRider(db, riderId);
        const activeBikeId = activeBike ? String(activeBike.BikeID || '').trim().toUpperCase() : '';
        const summary = runScopedDriveSync(db, ctx, {
          actorLabel: `RIDER:${riderId}`,
          scope: 'ALL',
          onlyRiderId: riderId,
          onlyBikeId: activeBikeId,
          hideUnmatched: true,
        });
        if (summary.linkedCount > 0 || summary.importedCount > 0) {
          runExpiryAlertsScan(db, ctx);
          ctx.saveDb(db);
          ctx.triggerSync();
        }
        const msg =
          summary.linkedCount > 0 || summary.importedCount > 0
            ? `Your Drive sync complete: ${summary.linkedCount} linked, ${summary.importedCount} imported.`
            : 'No new matching Drive files found for your Rider ID or assigned Bike.';
        return ctx.ok(msg, summary);
      });
    }

    default:
      return null;
  }
}

function runScopedDriveSync(
  db: Record<string, any>,
  ctx: DocEquipmentEngineContext,
  opts: {
    actorLabel: string;
    scope: 'ALL' | 'RIDER' | 'BIKE';
    onlyRiderId?: string;
    onlyBikeId?: string;
    hideUnmatched?: boolean;
  }
) {
  const actorLabel = opts.actorLabel;
  const scope = opts.scope;
  const onlyRiderId = String(opts.onlyRiderId || '').trim().toUpperCase();
  const onlyBikeId = String(opts.onlyBikeId || '').trim().toUpperCase();
  const isSelfScoped = Boolean(onlyRiderId);

  const ridersPool = (db.Riders || []).filter((r: Record<string, unknown>) => {
    if (String(r.Is_Deleted || '').toUpperCase() === 'TRUE') return false;
    if (isSelfScoped) return String(r.RiderID || '').trim().toUpperCase() === onlyRiderId;
    return scope === 'ALL' || scope === 'RIDER';
  });
  const bikesPool = (db.Bikes || []).filter((b: Record<string, unknown>) => {
    if (String(b.Is_Deleted || '').toUpperCase() === 'TRUE') return false;
    if (isSelfScoped) return Boolean(onlyBikeId) && String(b.BikeID || '').trim().toUpperCase() === onlyBikeId;
    return scope === 'ALL' || scope === 'BIKE';
  });

  const candidates = collectLocalDriveCandidates(db);
  const usedFileIds = collectLocalLinkedFileIds(db);
  const now = ctx.nowDubai();
  const linkedItems: Array<Record<string, unknown>> = [];
  const importedItems: Array<Record<string, unknown>> = [];
  const unmatchedFiles: Array<Record<string, unknown>> = [];

  // Pass 1: Link missing files on existing Rider_Documents
  if (scope === 'ALL' || scope === 'RIDER') {
    for (const rd of db.Rider_Documents) {
      if (!isRowActive(rd)) continue;
      const rId = String(rd.Rider_ID || '').trim().toUpperCase();
      if (isSelfScoped && rId !== onlyRiderId) continue;
      if (!String(rd.Document_ID || '').trim()) {
        rd.Document_ID = ctx.generateId('RDOC');
      }
      if (rId && !String(rd.Rider_Name || '').trim()) {
        const rr = (db.Riders || []).find((x: Record<string, unknown>) => String(x.RiderID || '').trim().toUpperCase() === rId);
        if (rr) rd.Rider_Name = String(rr.FullName || rId).trim();
      }
      if (!String(rd.Drive_File_ID || rd.File_ID || '').trim()) {
        const m = findBestDriveFileForRecord({
          scope: 'RIDER',
          entityId: rId,
          entityName: String(rd.Rider_Name || '').trim(),
          permitNumber: String(rd.Permit_Number || '').trim(),
          documentNumber: String(rd.Document_Number || '').trim(),
          category: String(rd.Document_Category || 'RIDER_PERMIT'),
          candidates,
          alreadyUsedFileIds: usedFileIds,
        });
        if (m) {
          rd.File_ID = m.candidate.fileId;
          rd.Drive_File_ID = m.candidate.fileId;
          rd.File_URL = m.candidate.fileUrl || `/api/files/${encodeURIComponent(m.candidate.fileId)}`;
          rd.File_Name = String(rd.File_Name || m.candidate.fileName || '');
          rd.Mime_Type = String(rd.Mime_Type || m.candidate.mimeType || '');
          rd.Updated_At = now;
          usedFileIds.add(m.candidate.fileId);
          linkedItems.push({ scope: 'RIDER', docId: rd.Document_ID, entityId: rId, fileName: m.candidate.fileName, reason: m.reason });
        }
      }
    }
  }

  // Pass 1b: Link missing files on existing Bike_Documents
  if (scope === 'ALL' || scope === 'BIKE') {
    for (const bd of db.Bike_Documents) {
      if (!isRowActive(bd)) continue;
      let bId = String(bd.Bike_ID || '').trim().toUpperCase();
      let bNum = String(bd.Bike_Number || '').trim();
      const bRow = (db.Bikes || []).find(
        (b: Record<string, unknown>) =>
          String(b.Is_Deleted || '').toUpperCase() !== 'TRUE' &&
          ((bId && String(b.BikeID || '').trim().toUpperCase() === bId) ||
            (bNum && normalizePlateKey(b.RegistrationNumber) === normalizePlateKey(bNum)))
      );
      if (isSelfScoped) {
        const matchBid = String(bRow?.BikeID || bId).trim().toUpperCase();
        if (!onlyBikeId || matchBid !== onlyBikeId) continue;
      }
      if (!String(bd.Document_ID || '').trim()) {
        bd.Document_ID = ctx.generateId('BDOC');
      }
      if (bRow) {
        if (!bId) { bId = String(bRow.BikeID || '').trim().toUpperCase(); bd.Bike_ID = bId; }
        if (!bNum) { bNum = String(bRow.RegistrationNumber || bId).trim(); bd.Bike_Number = bNum; }
      }
      const bCat = normalizeBikeDocCategory(bd.Document_Category || bd.Document_Type);
      if (!String(bd.Drive_File_ID || bd.File_ID || '').trim()) {
        const m = findBestDriveFileForRecord({
          scope: 'BIKE',
          entityId: bId,
          bikeNumber: bNum,
          documentNumber: String(bd.Document_Number || '').trim(),
          category: bCat,
          candidates,
          alreadyUsedFileIds: usedFileIds,
        });
        if (m) {
          bd.File_ID = m.candidate.fileId;
          bd.Drive_File_ID = m.candidate.fileId;
          bd.File_URL = m.candidate.fileUrl || `/api/files/${encodeURIComponent(m.candidate.fileId)}`;
          bd.File_Name = String(bd.File_Name || m.candidate.fileName || '');
          bd.Mime_Type = String(bd.Mime_Type || m.candidate.mimeType || '');
          bd.Updated_At = now;
          usedFileIds.add(m.candidate.fileId);
          if (bCat === 'BIKE_REGISTRATION' && bRow) {
            bRow.MulkiyaFileID = m.candidate.fileId;
            bRow.Mulkiya_Drive_File_ID = m.candidate.fileId;
            bRow.UpdatedAt = now;
          }
          linkedItems.push({ scope: 'BIKE', docId: bd.Document_ID, entityId: bId || bNum, fileName: m.candidate.fileName, reason: m.reason });
        }
      }
    }
  }

  // Pass 1c: Link missing files on legacy Documents rows (Emirates ID, Driving Licence, Mulkiya)
  for (const ld of db.Documents || []) {
    if (String(ld.Is_Deleted || '').toUpperCase() === 'TRUE' || String(ld.IsReplaced || '').toUpperCase() === 'TRUE') continue;
    const existingFid = String(ld.DriveFileID || ld.DRIVE_FILE_ID || ld.File_ID || '').trim();
    if (existingFid) continue;
    const ldType = String(ld.DocumentType || '').trim().toUpperCase();
    const isMulkiya = ldType === 'MULKIYA' || Boolean(ld.BikeID && !ld.RiderID);
    if (isMulkiya && scope === 'RIDER') continue;
    if (!isMulkiya && scope === 'BIKE') continue;

    const ldRid = String(ld.RiderID || '').trim().toUpperCase();
    const ldBid = String(ld.BikeID || '').trim().toUpperCase();
    if (isSelfScoped) {
      if (isMulkiya ? (!onlyBikeId || ldBid !== onlyBikeId) : ldRid !== onlyRiderId) continue;
    }

    const rRow = !isMulkiya ? ridersPool.find((r: Record<string, unknown>) => String(r.RiderID || '').trim().toUpperCase() === ldRid) : null;
    const bRow = isMulkiya ? bikesPool.find((b: Record<string, unknown>) => String(b.BikeID || '').trim().toUpperCase() === ldBid) : null;
    if (!isMulkiya && !ldRid) continue;
    if (isMulkiya && !ldBid) continue;

    const m = findBestDriveFileForRecord({
      scope: isMulkiya ? 'BIKE' : 'RIDER',
      entityId: isMulkiya ? ldBid : ldRid,
      entityName: rRow ? String(rRow.FullName || '') : '',
      bikeNumber: bRow ? String(bRow.RegistrationNumber || '') : '',
      category: isMulkiya ? 'BIKE_REGISTRATION' : ldType || 'OTHER_DOCUMENTS',
      candidates,
      alreadyUsedFileIds: usedFileIds,
    });
    if (m) {
      ld.DriveFileID = m.candidate.fileId;
      ld.File_ID = m.candidate.fileId;
      ld.FileName = String(ld.FileName || m.candidate.fileName || '');
      usedFileIds.add(m.candidate.fileId);
      if (isMulkiya && bRow) {
        bRow.MulkiyaFileID = m.candidate.fileId;
        bRow.Mulkiya_Drive_File_ID = m.candidate.fileId;
        bRow.UpdatedAt = now;
      }
      linkedItems.push({ scope: isMulkiya ? 'BIKE' : 'RIDER', docId: String(ld.DocumentID || ''), entityId: isMulkiya ? ldBid : ldRid, fileName: m.candidate.fileName, reason: m.reason });
    }
  }

  // Pass 2: Import unlinked Drive/Registry files matching allowed Riders / Bikes
  for (const cand of candidates) {
    if (!cand.fileId || usedFileIds.has(cand.fileId)) continue;
    const entity = findMatchingEntityForDriveFile({
      candidate: cand,
      riders: ridersPool,
      bikes: bikesPool,
    });
    if (!entity) {
      if (!opts.hideUnmatched && unmatchedFiles.length < 50) {
        unmatchedFiles.push({ fileId: cand.fileId, fileName: cand.fileName, folderName: cand.folderName });
      }
      continue;
    }
    const inferred = inferScopeAndCategoryFromDriveMeta({
      fileName: cand.fileName,
      folderName: cand.folderName,
      fileType: cand.fileType,
      preferredScope: entity.scope,
    });
    const expFromName = extractExpiryDateFromFileName(cand.fileName);
    const ev = evaluateDocumentExpiry(expFromName);

    if (entity.scope === 'RIDER' && (scope === 'ALL' || scope === 'RIDER')) {
      const docId = ctx.generateId('RDOC');
      const rCat = inferred.scope === 'RIDER' ? normalizeRiderDocCategory(inferred.category) : 'OTHER_DOCUMENTS';
      db.Rider_Documents.push({
        Document_ID: docId,
        Rider_ID: entity.entityId,
        Rider_Name: entity.entityName,
        Document_Category: rCat,
        Permit_Number: '',
        Permit_Type: '',
        Permit_Country: 'UAE',
        Document_Number: '',
        Issue_Date: '',
        Expiry_Date: expFromName,
        Permit_Status: ev.status,
        Document_Status: ev.status,
        File_ID: cand.fileId,
        Drive_File_ID: cand.fileId,
        File_URL: cand.fileUrl || `/api/files/${encodeURIComponent(cand.fileId)}`,
        File_Name: cand.fileName,
        Mime_Type: cand.mimeType || '',
        Notes: `Auto-imported from Drive (${cand.folderName || 'Drive'} · ${entity.matchReason}).`,
        Is_Replaced: 'FALSE',
        Previous_Document_ID: '',
        Replaced_By_Doc_ID: '',
        Uploaded_By: actorLabel,
        Created_At: now,
        Updated_At: now,
        Is_Deleted: 'FALSE',
      });
      usedFileIds.add(cand.fileId);
      importedItems.push({ scope: 'RIDER', docId, entityId: entity.entityId, category: rCat, fileName: cand.fileName, matchReason: entity.matchReason });
    } else if (entity.scope === 'BIKE' && (scope === 'ALL' || scope === 'BIKE')) {
      const docId = ctx.generateId('BDOC');
      const bCat = inferred.scope === 'BIKE' ? normalizeBikeDocCategory(inferred.category) : 'OTHER_DOCUMENTS';
      db.Bike_Documents.push({
        Document_ID: docId,
        Bike_ID: entity.entityId,
        Bike_Number: entity.bikeNumber || entity.entityName,
        Document_Category: bCat,
        Document_Type: bCat,
        Document_Number: '',
        Issue_Date: '',
        Expiry_Date: expFromName,
        Status: ev.status,
        File_ID: cand.fileId,
        Drive_File_ID: cand.fileId,
        File_URL: cand.fileUrl || `/api/files/${encodeURIComponent(cand.fileId)}`,
        File_Name: cand.fileName,
        Mime_Type: cand.mimeType || '',
        Notes: `Auto-imported from Drive (${cand.folderName || 'Drive'} · ${entity.matchReason}).`,
        Is_Replaced: 'FALSE',
        Previous_Document_ID: '',
        Replaced_By_Doc_ID: '',
        Uploaded_By: actorLabel,
        Created_At: now,
        Updated_At: now,
        Is_Deleted: 'FALSE',
      });
      if (bCat === 'BIKE_REGISTRATION') {
        const bRow = (db.Bikes || []).find((b: Record<string, unknown>) => String(b.BikeID || '').trim().toUpperCase() === entity.entityId);
        if (bRow) {
          bRow.MulkiyaFileID = cand.fileId;
          bRow.Mulkiya_Drive_File_ID = cand.fileId;
          if (expFromName) {
            bRow.MulkiyaExpiry = expFromName;
            bRow.Mulkiya_Expiry_Date = expFromName;
          }
          bRow.UpdatedAt = now;
        }
      }
      usedFileIds.add(cand.fileId);
      importedItems.push({ scope: 'BIKE', docId, entityId: entity.entityId, category: bCat, fileName: cand.fileName, matchReason: entity.matchReason });
    }
  }

  return {
    scannedFilesCount: opts.hideUnmatched ? linkedItems.length + importedItems.length : candidates.length,
    linkedCount: linkedItems.length,
    importedCount: importedItems.length,
    unmatchedCount: opts.hideUnmatched ? 0 : unmatchedFiles.length,
    linkedItems,
    importedItems,
    unmatchedFiles: opts.hideUnmatched ? [] : unmatchedFiles,
  };
}

function collectLocalLinkedFileIds(db: Record<string, any>): Set<string> {
  const used = new Set<string>();
  for (const r of db.Rider_Documents || []) {
    if (String(r.Is_Deleted || '').toUpperCase() === 'TRUE') continue;
    const fid = String(r.Drive_File_ID || r.File_ID || '').trim();
    if (fid) used.add(fid);
  }
  for (const b of db.Bike_Documents || []) {
    if (String(b.Is_Deleted || '').toUpperCase() === 'TRUE') continue;
    const fid = String(b.Drive_File_ID || b.File_ID || '').trim();
    if (fid) used.add(fid);
  }
  for (const bike of db.Bikes || []) {
    if (String(bike.Is_Deleted || '').toUpperCase() === 'TRUE') continue;
    const fid = String(bike.Mulkiya_Drive_File_ID || bike.MulkiyaFileID || '').trim();
    if (fid) used.add(fid);
  }
  for (const ld of db.Documents || []) {
    if (String(ld.Is_Deleted || '').toUpperCase() === 'TRUE' || String(ld.IsReplaced || '').toUpperCase() === 'TRUE') continue;
    const fid = String(ld.DriveFileID || ld.DRIVE_FILE_ID || ld.File_ID || '').trim();
    if (fid) used.add(fid);
  }
  return used;
}

function collectLocalDriveCandidates(db: Record<string, any>): DriveFileCandidate[] {
  const byId = new Set<string>();
  const out: DriveFileCandidate[] = [];
  for (const reg of db.File_Registry || []) {
    const fid = String(reg.DRIVE_FILE_ID || reg.Drive_File_ID || reg.File_ID || '').trim();
    if (!fid || byId.has(fid)) continue;
    byId.add(fid);
    const meta = db.Files?.[String(reg.File_ID || '')] || db.Files?.[fid];
    out.push({
      fileId: fid,
      fileName: String(reg.File_Name || reg.FILE_NAME || meta?.fileName || '').trim(),
      mimeType: String(meta?.mimeType || '').trim(),
      folderName: String(reg.FILE_TYPE || reg.File_Type || '').trim(),
      fileUrl: String(reg.FILE_URL || reg.Drive_View_Link || '').trim(),
      relatedRiderId: String(reg.RIDER_ID || reg.Related_Rider_ID || '').trim(),
      relatedBikeId: String(reg.Related_Bike_ID || '').trim(),
      fileType: String(reg.FILE_TYPE || reg.File_Type || '').trim(),
    });
  }
  if (db.Files && typeof db.Files === 'object') {
    for (const [fid, fmeta] of Object.entries<any>(db.Files)) {
      if (!fid || byId.has(fid)) continue;
      byId.add(fid);
      out.push({
        fileId: fid,
        fileName: String(fmeta?.fileName || '').trim(),
        mimeType: String(fmeta?.mimeType || '').trim(),
        folderName: String(fmeta?.ownerType || '').trim(),
        fileUrl: `/api/files/${encodeURIComponent(fid)}`,
        relatedRiderId: String(fmeta?.ownerType === 'RIDER' ? fmeta?.ownerId || '' : '').trim(),
        relatedBikeId: String(fmeta?.ownerType === 'BIKE' ? fmeta?.ownerId || '' : '').trim(),
        fileType: String(fmeta?.ownerType || '').trim(),
      });
    }
  }
  return out;
}
