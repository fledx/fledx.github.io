/**
 * FLEDX DELIVERY SERVICE — Complete Document, Permit & Equipment Management Module (Google Sheets + Drive)
 * Preserves all existing sheets, data, and Drive permissions.
 */

function normRiderDocCatGas_(raw) {
  var k = String(raw || '').trim().toUpperCase().replace(/[\s-]+/g, '_');
  if (k === 'RIDER_PERMIT' || k === 'PERMIT') return 'RIDER_PERMIT';
  if (k === 'EMIRATES_ID' || k === 'EMIRATESID' || k === 'EID') return 'EMIRATES_ID';
  if (k === 'PASSPORT') return 'PASSPORT';
  if (k === 'VISA') return 'VISA';
  if (k === 'DRIVING_LICENSE' || k === 'DRIVING_LICENCE' || k === 'LICENSE' || k === 'LICENCE') return 'DRIVING_LICENSE';
  if (k === 'PERSONAL_DOCUMENTS' || k === 'PERSONAL_DOCUMENT' || k === 'PERSONAL') return 'PERSONAL_DOCUMENTS';
  return 'OTHER_DOCUMENTS';
}

function normBikeDocCatGas_(raw) {
  var k = String(raw || '').trim().toUpperCase().replace(/[\s-]+/g, '_');
  if (k === 'BIKE_PERMIT' || k === 'PERMIT') return 'BIKE_PERMIT';
  if (k === 'BIKE_REGISTRATION' || k === 'REGISTRATION' || k === 'MULKIYA') return 'BIKE_REGISTRATION';
  if (k === 'BIKE_INSURANCE' || k === 'INSURANCE') return 'BIKE_INSURANCE';
  if (k === 'BIKE_INSPECTION' || k === 'INSPECTION') return 'BIKE_INSPECTION';
  return 'OTHER_DOCUMENTS';
}

function normSimTypeGas_(raw) {
  var s = String(raw || '').trim().toUpperCase().replace(/\s+/g, ' ');
  if (s === 'COMPANY SIM' || s === 'COMPANY_SIM' || s === 'COMPANY') return 'COMPANY SIM';
  if (s === 'NOON FOOD SIM' || s === 'NOON_FOOD_SIM' || s === 'NOON' || s === 'NOON FOOD') return 'NOON FOOD SIM';
  if (s === 'PERSONAL SIM' || s === 'PERSONAL_SIM' || s === 'PERSONAL') return 'PERSONAL SIM';
  return 'OTHER';
}

function normEquipTypeGas_(raw) {
  var s = String(raw || '').trim().toUpperCase();
  if (s === 'HELMET' || s === 'HELMETS') return 'HELMET';
  if (s === 'BOX' || s === 'BOXES' || s === 'DELIVERY_BOX') return 'BOX';
  if (s === 'SIM' || s === 'SIMS' || s === 'SIM_CARD') return 'SIM';
  return '';
}

function evalDocExpiryGas_(expiryRaw) {
  var clean = String(expiryRaw || '').trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
    return { expiryDate: '', days: null, status: 'MISSING', milestone: '', severity: 'NONE' };
  }
  var todayStr = Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd');
  var tp = todayStr.split('-');
  var ep = clean.split('-');
  var diff = Math.round((Date.UTC(+ep[0], +ep[1] - 1, +ep[2]) - Date.UTC(+tp[0], +tp[1] - 1, +tp[2])) / 86400000);
  if (diff < 0) return { expiryDate: clean, days: diff, status: 'EXPIRED', milestone: 'EXPIRED', severity: 'CRITICAL' };
  if (diff === 0) return { expiryDate: clean, days: 0, status: 'EXPIRING_SOON', milestone: 'ON_EXPIRY', severity: 'CRITICAL' };
  if (diff <= 7) return { expiryDate: clean, days: diff, status: 'EXPIRING_SOON', milestone: '7_DAYS', severity: 'URGENT' };
  if (diff <= 30) return { expiryDate: clean, days: diff, status: 'EXPIRING_SOON', milestone: '30_DAYS', severity: 'WARNING' };
  return { expiryDate: clean, days: diff, status: 'ACTIVE', milestone: '', severity: 'OK' };
}

function docFolderPropKeyGas_(scope, category) {
  if (scope === 'RIDER') {
    if (category === 'RIDER_PERMIT') return PROP_KEYS.RIDER_PERMITS_FOLDER_ID || PROP_KEYS.DOCS_FOLDER_ID;
    if (category === 'OTHER_DOCUMENTS') return PROP_KEYS.DOCS_FOLDER_ID;
    return PROP_KEYS.RIDER_DOCUMENTS_FOLDER_ID || PROP_KEYS.DOCS_FOLDER_ID;
  }
  if (category === 'BIKE_PERMIT') return PROP_KEYS.BIKE_PERMITS_FOLDER_ID || PROP_KEYS.MULKIYA_FOLDER_ID;
  if (category === 'OTHER_DOCUMENTS') return PROP_KEYS.DOCS_FOLDER_ID;
  return PROP_KEYS.BIKE_DOCUMENTS_FOLDER_ID || PROP_KEYS.MULKIYA_FOLDER_ID;
}

function isDocRowActiveGas_(r) {
  return String(r.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
    String(r.Is_Replaced || r.IsReplaced || '').trim().toUpperCase() !== 'TRUE';
}

function runDocAlertsScanGas_() {
  var existingAlerts = getAllRows_(FLEDX_SHEETS.DOCUMENT_ALERTS);
  var keySet = {};
  for (var i = 0; i < existingAlerts.length; i++) {
    var k = String(existingAlerts[i].Alert_Key || '').trim();
    if (k) keySet[k] = true;
  }
  var now = nowDubai_();
  var created = [];

  var scanSet = function (rows, sourceSheet, entityType) {
    for (var idx = 0; idx < rows.length; idx++) {
      var r = rows[idx];
      if (!isDocRowActiveGas_(r)) continue;
      var docId = String(r.Document_ID || '').trim();
      if (!docId) continue;
      var ev = evalDocExpiryGas_(r.Expiry_Date);
      if (!ev.milestone) continue;
      var key = sourceSheet + ':' + docId + ':' + ev.milestone + ':' + ev.expiryDate;
      if (keySet[key]) continue;
      keySet[key] = true;
      var entityId = String(entityType === 'RIDER' ? r.Rider_ID : r.Bike_ID || '').trim();
      var entityName = String(entityType === 'RIDER' ? (r.Rider_Name || entityId) : (r.Bike_Number || entityId)).trim();
      var cat = String(r.Document_Category || '').replace(/_/g, ' ');
      var msg = ev.milestone === 'EXPIRED'
        ? cat + ' for ' + entityName + ' (' + entityId + ') expired on ' + ev.expiryDate + '.'
        : ev.milestone === 'ON_EXPIRY'
        ? cat + ' for ' + entityName + ' (' + entityId + ') expires TODAY (' + ev.expiryDate + ').'
        : cat + ' for ' + entityName + ' (' + entityId + ') expires in ' + ev.days + ' day(s) on ' + ev.expiryDate + '.';
      var alertRow = {
        Alert_ID: generateId_('DALT'),
        Alert_Key: key,
        Source_Sheet: sourceSheet,
        Document_ID: docId,
        Entity_Type: entityType,
        Entity_ID: entityId,
        Entity_Name: entityName,
        Document_Category: String(r.Document_Category || ''),
        Document_Number: String(r.Permit_Number || r.Document_Number || ''),
        Expiry_Date: ev.expiryDate,
        Days_To_Expiry: ev.days,
        Milestone: ev.milestone,
        Severity: ev.severity,
        Message: msg,
        Alert_Status: 'OPEN',
        Acknowledged_By: '',
        Acknowledged_At: '',
        Created_At: now,
        Updated_At: now,
        Is_Deleted: 'FALSE'
      };
      appendRowObj_(FLEDX_SHEETS.DOCUMENT_ALERTS, alertRow);
      created.push(alertRow);
    }
  };

  scanSet(getAllRows_(FLEDX_SHEETS.RIDER_DOCUMENTS), 'Rider_Documents', 'RIDER');
  scanSet(getAllRows_(FLEDX_SHEETS.BIKE_DOCUMENTS), 'Bike_Documents', 'BIKE');
  return created;
}

function handleGetDocEquipmentDashboard_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var rDocs = getAllRows_(FLEDX_SHEETS.RIDER_DOCUMENTS).filter(isDocRowActiveGas_);
  var bDocs = getAllRows_(FLEDX_SHEETS.BIKE_DOCUMENTS).filter(isDocRowActiveGas_);
  var helmets = getAllRows_(FLEDX_SHEETS.HELMET_INVENTORY).filter(function (r) { return String(r.Is_Deleted || '').toUpperCase() !== 'TRUE'; });
  var boxes = getAllRows_(FLEDX_SHEETS.BOX_INVENTORY).filter(function (r) { return String(r.Is_Deleted || '').toUpperCase() !== 'TRUE'; });
  var sims = getAllRows_(FLEDX_SHEETS.SIM_INVENTORY).filter(function (r) { return String(r.Is_Deleted || '').toUpperCase() !== 'TRUE'; });
  var alerts = getAllRows_(FLEDX_SHEETS.DOCUMENT_ALERTS).filter(function (r) { return String(r.Is_Deleted || '').toUpperCase() !== 'TRUE' && String(r.Alert_Status || 'OPEN').toUpperCase() === 'OPEN'; });

  var rp = { total: 0, active: 0, expiring: 0, expired: 0 };
  rDocs.forEach(function (d) {
    if (normRiderDocCatGas_(d.Document_Category) !== 'RIDER_PERMIT') return;
    rp.total++;
    var ev = evalDocExpiryGas_(d.Expiry_Date);
    if (ev.status === 'EXPIRED') rp.expired++;
    else if (ev.status === 'EXPIRING_SOON') rp.expiring++;
    else if (ev.status === 'ACTIVE') rp.active++;
  });
  var bp = { total: 0, active: 0, expiring: 0, expired: 0 };
  bDocs.forEach(function (d) {
    if (normBikeDocCatGas_(d.Document_Category) !== 'BIKE_PERMIT') return;
    bp.total++;
    var ev = evalDocExpiryGas_(d.Expiry_Date);
    if (ev.status === 'EXPIRED') bp.expired++;
    else if (ev.status === 'EXPIRING_SOON') bp.expiring++;
    else if (ev.status === 'ACTIVE') bp.active++;
  });

  var hc = { totalHelmets: helmets.length, availableHelmets: 0, issuedHelmets: 0, returnedHelmets: 0, damagedHelmets: 0 };
  helmets.forEach(function (h) {
    var st = String(h.Status || 'AVAILABLE').toUpperCase();
    if (st === 'AVAILABLE') hc.availableHelmets++;
    else if (st === 'ISSUED' || st === 'ASSIGNED') hc.issuedHelmets++;
    else if (st === 'RETURNED') hc.returnedHelmets++;
    else if (st === 'DAMAGED' || st === 'LOST') hc.damagedHelmets++;
  });
  var bc = { totalBoxes: boxes.length, availableBoxes: 0, issuedBoxes: 0, returnedBoxes: 0, damagedBoxes: 0 };
  boxes.forEach(function (b) {
    var st = String(b.Status || 'AVAILABLE').toUpperCase();
    if (st === 'AVAILABLE') bc.availableBoxes++;
    else if (st === 'ISSUED' || st === 'ASSIGNED') bc.issuedBoxes++;
    else if (st === 'RETURNED') bc.returnedBoxes++;
    else if (st === 'DAMAGED' || st === 'LOST') bc.damagedBoxes++;
  });
  var sc = { totalSims: sims.length, availableSims: 0, issuedSims: 0, activeSims: 0, returnedSims: 0, deactivatedSims: 0, byType: { 'COMPANY SIM': 0, 'NOON FOOD SIM': 0, 'PERSONAL SIM': 0, 'OTHER': 0 } };
  sims.forEach(function (s) {
    var st = String(s.Status || 'AVAILABLE').toUpperCase();
    var tp = normSimTypeGas_(s.SIM_Type);
    sc.byType[tp] = (sc.byType[tp] || 0) + 1;
    if (st === 'AVAILABLE') sc.availableSims++;
    else if (st === 'ISSUED' || st === 'ASSIGNED') { sc.issuedSims++; sc.activeSims++; }
    else if (st === 'ACTIVE') sc.activeSims++;
    else if (st === 'RETURNED') sc.returnedSims++;
    else if (st === 'DEACTIVATED' || st === 'DAMAGED' || st === 'LOST') sc.deactivatedSims++;
  });

  return jsonOk_('Document, permit, and equipment dashboard loaded.', {
    totalRiderPermits: rp.total,
    activeRiderPermits: rp.active,
    expiredRiderPermits: rp.expired,
    expiringRiderPermits: rp.expiring,
    totalBikePermits: bp.total,
    activeBikePermits: bp.active,
    expiringBikePermits: bp.expiring,
    expiredBikePermits: bp.expired,
    helmets: hc,
    boxes: bc,
    sims: sc,
    openAlertsCount: alerts.length
  });
}

function handleGetRiderDocumentsList_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var includeHistory = Boolean(payload && payload.includeHistory);
  var filterRid = String((payload && (payload.Rider_ID || payload.riderId)) || '').trim().toUpperCase();
  var filterCat = payload && (payload.Category || payload.category) ? normRiderDocCatGas_(payload.Category || payload.category) : '';
  var rows = getAllRows_(FLEDX_SHEETS.RIDER_DOCUMENTS).filter(function (r) {
    if (String(r.Is_Deleted || '').toUpperCase() === 'TRUE') return false;
    if (!includeHistory && String(r.Is_Replaced || '').toUpperCase() === 'TRUE') return false;
    if (filterRid && String(r.Rider_ID || '').trim().toUpperCase() !== filterRid) return false;
    if (filterCat && normRiderDocCatGas_(r.Document_Category) !== filterCat) return false;
    return true;
  }).map(function (r) {
    var ev = evalDocExpiryGas_(r.Expiry_Date);
    r.Expiry_Status = ev.status;
    r.Days_To_Expiry = ev.days;
    return r;
  }).reverse();
  return jsonOk_('Rider documents loaded.', rows);
}

function handleSaveRiderDocument_(payload) {
  var actorLabel = '';
  var riderId = String(payload.Rider_ID || payload.RiderID || '').trim().toUpperCase();
  if (payload.asRider || payload.scope === 'rider') {
    var ctx = requireRiderSession_(payload);
    riderId = String(ctx.rider.RiderID || '').trim().toUpperCase();
    actorLabel = 'RIDER:' + riderId;
  } else {
    var adminCtx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
    var admin = adminCtx.admin;
    actorLabel = String(admin.AdminEmail || admin.AdminID || 'ADMIN');
  }
  if (!riderId) return jsonErr_('Rider ID is required.');
  var riderRow = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
  var riderName = String((riderRow && riderRow.FullName) || payload.Rider_Name || riderId);
  var category = normRiderDocCatGas_(payload.Document_Category || payload.Category);
  var expiryDate = String(payload.Expiry_Date || '').trim().slice(0, 10);
  var issueDate = String(payload.Issue_Date || '').trim().slice(0, 10);
  var docId = generateId_('RDOC');
  var now = nowDubai_();
  var fileId = String(payload.File_ID || '').trim();
  var driveFileId = '';
  var fileUrl = '';
  var fileName = String(payload.File_Name || '').trim();
  var mimeType = String(payload.Mime_Type || '').trim();
  var autoMatchedFromDrive = false;
  if (payload.Base64Data) {
    fileName = fileName || (riderId + '_' + category + '.pdf');
    mimeType = inferMimeType_(mimeType, fileName);
    var up = savePrivateDriveFileWithMeta_(
      docFolderPropKeyGas_('RIDER', category),
      riderId,
      riderId + '_' + category + '_' + fileName,
      mimeType,
      String(payload.Base64Data),
      { fileType: category, relatedRecordId: docId, relatedRiderId: riderId, uploadedBy: actorLabel }
    );
    fileId = up.fileId;
    driveFileId = up.fileId;
    fileUrl = up.driveViewLink || '';
  } else if (!fileId && !payload.SkipDriveAutoMatch) {
    try {
      var driveCandidates = collectDriveDocumentCandidatesGas_({ scopeHint: 'RIDER' });
      var usedIds = collectLinkedDocFileIdsGas_();
      var match = findBestDriveFileForRecordGas_({
        scope: 'RIDER',
        entityId: riderId,
        entityName: riderName,
        permitNumber: String(payload.Permit_Number || '').trim(),
        documentNumber: String(payload.Document_Number || payload.Permit_Number || '').trim(),
        category: category,
        candidates: driveCandidates,
        usedFileIds: usedIds
      });
      if (match) {
        fileId = match.candidate.fileId;
        driveFileId = match.candidate.fileId;
        fileUrl = match.candidate.fileUrl || '';
        fileName = fileName || match.candidate.fileName || '';
        mimeType = mimeType || match.candidate.mimeType || '';
        autoMatchedFromDrive = true;
        registerDriveFileIfMissingGas_(match.candidate, {
          fileType: category,
          relatedRecordId: docId,
          relatedRiderId: riderId,
          uploadedBy: actorLabel
        });
      }
    } catch (matchErr) {}
  }
  if (payload.Replace_Document_ID) {
    updateRowByKey_(FLEDX_SHEETS.RIDER_DOCUMENTS, 'Document_ID', String(payload.Replace_Document_ID), {
      Is_Replaced: 'TRUE',
      Replaced_By_Doc_ID: docId,
      Replaced_By: actorLabel,
      Replaced_At: now,
      Updated_At: now
    });
  }
  var ev = evalDocExpiryGas_(expiryDate);
  var rec = {
    Document_ID: docId,
    Rider_ID: riderId,
    Rider_Name: riderName,
    Document_Category: category,
    Permit_Number: String(payload.Permit_Number || '').trim(),
    Permit_Type: String(payload.Permit_Type || '').trim(),
    Permit_Country: String(payload.Permit_Country || 'UAE').trim(),
    Document_Number: String(payload.Document_Number || payload.Permit_Number || '').trim(),
    Issue_Date: issueDate,
    Expiry_Date: expiryDate,
    Permit_Status: ev.status,
    Document_Status: ev.status,
    File_ID: fileId,
    Drive_File_ID: driveFileId,
    File_URL: fileUrl,
    File_Name: fileName,
    Mime_Type: mimeType,
    Notes: String(payload.Notes || '').trim(),
    Is_Replaced: 'FALSE',
    Previous_Document_ID: String(payload.Replace_Document_ID || ''),
    Replaced_By_Doc_ID: '',
    Uploaded_By: actorLabel,
    Created_At: now,
    Updated_At: now,
    Is_Deleted: 'FALSE'
  };
  appendRowObj_(FLEDX_SHEETS.RIDER_DOCUMENTS, rec);
  runDocAlertsScanGas_();
  bumpSyncVersionSafe_('Rider_Documents', 'saveRiderDocument');
  rec.autoMatchedFromDrive = autoMatchedFromDrive;
  return jsonOk_(
    autoMatchedFromDrive ? 'Rider document saved and auto-linked from Google Drive (' + fileName + ').' : 'Rider document saved.',
    rec
  );
}

function handleGetBikeDocumentsList_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var includeHistory = Boolean(payload && payload.includeHistory);
  var filterBid = String((payload && (payload.Bike_ID || payload.bikeId)) || '').trim().toUpperCase();
  var filterCat = payload && (payload.Category || payload.category) ? normBikeDocCatGas_(payload.Category || payload.category) : '';
  var rows = getAllRows_(FLEDX_SHEETS.BIKE_DOCUMENTS).filter(function (b) {
    if (String(b.Is_Deleted || '').toUpperCase() === 'TRUE') return false;
    if (!includeHistory && String(b.Is_Replaced || '').toUpperCase() === 'TRUE') return false;
    if (filterBid && String(b.Bike_ID || '').trim().toUpperCase() !== filterBid) return false;
    if (filterCat && normBikeDocCatGas_(b.Document_Category) !== filterCat) return false;
    return true;
  }).map(function (b) {
    var ev = evalDocExpiryGas_(b.Expiry_Date);
    b.Expiry_Status = ev.status;
    b.Days_To_Expiry = ev.days;
    return b;
  }).reverse();
  return jsonOk_('Bike documents loaded.', rows);
}

function handleSaveBikeDocument_(payload) {
  var actorLabel = '';
  if (payload.asMechanic) {
    var mech = requireAnyMechanicOrAdmin_(payload);
    actorLabel = mech.label;
  } else {
    var adminCtx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
    var admin = adminCtx.admin;
    actorLabel = String(admin.AdminEmail || admin.AdminID || 'ADMIN');
  }
  var rawBid = String(payload.Bike_ID || payload.BikeID || '').trim();
  var rawPlate = normPlateKeyGas_(payload.Bike_Number || payload.RegistrationNumber || rawBid);
  if (!rawBid && !rawPlate) return jsonErr_('Bike ID or Plate Number is required.');
  var bikeRow = rawBid ? findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', rawBid) : null;
  if (!bikeRow && rawPlate) {
    var allB = getAllRows_(FLEDX_SHEETS.BIKES);
    for (var bi = 0; bi < allB.length; bi++) {
      if (String(allB[bi].Is_Deleted || '').toUpperCase() === 'TRUE') continue;
      if (normPlateKeyGas_(allB[bi].RegistrationNumber) === rawPlate) {
        bikeRow = allB[bi];
        break;
      }
    }
  }
  var bikeId = String((bikeRow && bikeRow.BikeID) || rawBid).toUpperCase();
  var bikeNum = String((bikeRow && bikeRow.RegistrationNumber) || payload.Bike_Number || payload.RegistrationNumber || bikeId);
  var category = normBikeDocCatGas_(payload.Document_Category || payload.Document_Type);
  var docId = generateId_('BDOC');
  var now = nowDubai_();
  var fileId = String(payload.File_ID || '').trim();
  var driveFileId = '';
  var fileUrl = '';
  var fileName = String(payload.File_Name || '').trim();
  var mimeType = String(payload.Mime_Type || '').trim();
  var autoMatchedFromDrive = false;
  if (payload.Base64Data) {
    fileName = fileName || (bikeNum + '_' + category + '.pdf');
    mimeType = inferMimeType_(mimeType, fileName);
    var up = savePrivateDriveFileWithMeta_(
      docFolderPropKeyGas_('BIKE', category),
      bikeId,
      bikeNum + '_' + category + '_' + fileName,
      mimeType,
      String(payload.Base64Data),
      { fileType: category, relatedRecordId: docId, relatedBikeId: bikeId, uploadedBy: actorLabel }
    );
    fileId = up.fileId;
    driveFileId = up.fileId;
    fileUrl = up.driveViewLink || '';
  } else if (!fileId && !payload.SkipDriveAutoMatch) {
    try {
      var driveCandidates = collectDriveDocumentCandidatesGas_({ scopeHint: 'BIKE' });
      var usedIds = collectLinkedDocFileIdsGas_();
      var match = findBestDriveFileForRecordGas_({
        scope: 'BIKE',
        entityId: bikeId,
        bikeNumber: bikeNum,
        documentNumber: String(payload.Document_Number || '').trim(),
        category: category,
        candidates: driveCandidates,
        usedFileIds: usedIds
      });
      if (match) {
        fileId = match.candidate.fileId;
        driveFileId = match.candidate.fileId;
        fileUrl = match.candidate.fileUrl || '';
        fileName = fileName || match.candidate.fileName || '';
        mimeType = mimeType || match.candidate.mimeType || '';
        autoMatchedFromDrive = true;
        registerDriveFileIfMissingGas_(match.candidate, {
          fileType: category,
          relatedRecordId: docId,
          relatedBikeId: bikeId,
          bikeNumber: bikeNum,
          uploadedBy: actorLabel
        });
      }
    } catch (matchErr) {}
  }
  if (payload.Replace_Document_ID) {
    updateRowByKey_(FLEDX_SHEETS.BIKE_DOCUMENTS, 'Document_ID', String(payload.Replace_Document_ID), {
      Is_Replaced: 'TRUE',
      Replaced_By_Doc_ID: docId,
      Replaced_By: actorLabel,
      Replaced_At: now,
      Updated_At: now
    });
  }
  var expiryDate = String(payload.Expiry_Date || '').trim().slice(0, 10);
  var ev = evalDocExpiryGas_(expiryDate);
  var rec = {
    Document_ID: docId,
    Bike_ID: bikeId,
    Bike_Number: bikeNum,
    Document_Category: category,
    Document_Type: category,
    Document_Number: String(payload.Document_Number || '').trim(),
    Issue_Date: String(payload.Issue_Date || '').trim().slice(0, 10),
    Expiry_Date: expiryDate,
    Status: ev.status,
    File_ID: fileId,
    Drive_File_ID: driveFileId,
    File_URL: fileUrl,
    File_Name: fileName,
    Mime_Type: mimeType,
    Notes: String(payload.Notes || '').trim(),
    Is_Replaced: 'FALSE',
    Previous_Document_ID: String(payload.Replace_Document_ID || ''),
    Replaced_By_Doc_ID: '',
    Uploaded_By: actorLabel,
    Created_At: now,
    Updated_At: now,
    Is_Deleted: 'FALSE'
  };
  appendRowObj_(FLEDX_SHEETS.BIKE_DOCUMENTS, rec);
  if (category === 'BIKE_REGISTRATION' && bikeRow && bikeRow._rowIndex) {
    var bikeUpdates = { UpdatedAt: now };
    if (fileId) {
      bikeUpdates.MulkiyaFileID = fileId;
      bikeUpdates.Mulkiya_Drive_File_ID = driveFileId || fileId;
    }
    if (expiryDate) {
      bikeUpdates.MulkiyaExpiry = expiryDate;
      bikeUpdates.Mulkiya_Expiry_Date = expiryDate;
    }
    updateRowObj_(FLEDX_SHEETS.BIKES, bikeRow._rowIndex, bikeUpdates);
  }
  runDocAlertsScanGas_();
  bumpSyncVersionSafe_('Bike_Documents', 'saveBikeDocument');
  rec.autoMatchedFromDrive = autoMatchedFromDrive;
  return jsonOk_(
    autoMatchedFromDrive ? 'Bike document saved and auto-linked from Google Drive (' + fileName + ').' : 'Bike document saved.',
    rec
  );
}

function handleGetEquipmentInventory_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var helmets = getAllRows_(FLEDX_SHEETS.HELMET_INVENTORY).filter(function (r) { return String(r.Is_Deleted || '').toUpperCase() !== 'TRUE'; }).reverse();
  var boxes = getAllRows_(FLEDX_SHEETS.BOX_INVENTORY).filter(function (r) { return String(r.Is_Deleted || '').toUpperCase() !== 'TRUE'; }).reverse();
  var sims = getAllRows_(FLEDX_SHEETS.SIM_INVENTORY).filter(function (r) { return String(r.Is_Deleted || '').toUpperCase() !== 'TRUE'; }).reverse();
  return jsonOk_('Equipment inventory loaded.', { helmets: helmets, boxes: boxes, sims: sims });
}

function handleSaveEquipmentItem_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var eqType = normEquipTypeGas_(payload.Equipment_Type);
  if (!eqType) return jsonErr_('Equipment_Type must be HELMET, BOX, or SIM.');
  var now = nowDubai_();
  var sheet = eqType === 'HELMET' ? FLEDX_SHEETS.HELMET_INVENTORY : eqType === 'BOX' ? FLEDX_SHEETS.BOX_INVENTORY : FLEDX_SHEETS.SIM_INVENTORY;
  var idField = eqType === 'HELMET' ? 'Helmet_ID' : eqType === 'BOX' ? 'Box_ID' : 'SIM_ID';
  var itemId = String(payload[idField] || payload.Equipment_ID || generateId_(eqType === 'HELMET' ? 'HLM' : eqType === 'BOX' ? 'BOX' : 'SIM')).trim().toUpperCase();
  var existing = findRowObj_(sheet, idField, itemId);
  var obj = eqType === 'HELMET'
    ? { Helmet_ID: itemId, Helmet_Brand: String(payload.Helmet_Brand || ''), Helmet_Size: String(payload.Helmet_Size || 'M'), Condition: String(payload.Condition || 'GOOD'), Status: String(payload.Status || 'AVAILABLE').toUpperCase(), Notes: String(payload.Notes || ''), Updated_At: now, Is_Deleted: 'FALSE' }
    : eqType === 'BOX'
    ? { Box_ID: itemId, Box_Brand: String(payload.Box_Brand || ''), Box_Color: String(payload.Box_Color || ''), Condition: String(payload.Condition || 'GOOD'), Status: String(payload.Status || 'AVAILABLE').toUpperCase(), Notes: String(payload.Notes || ''), Updated_At: now, Is_Deleted: 'FALSE' }
    : { SIM_ID: itemId, SIM_Number: String(payload.SIM_Number || ''), SIM_Type: normSimTypeGas_(payload.SIM_Type), SIM_Provider: String(payload.SIM_Provider || ''), Status: String(payload.Status || 'AVAILABLE').toUpperCase(), Notes: String(payload.Notes || ''), Updated_At: now, Is_Deleted: 'FALSE' };
  if (existing) updateRowByKey_(sheet, idField, itemId, obj);
  else { obj.Created_At = now; appendRowObj_(sheet, obj); }
  bumpSyncVersionSafe_(sheet, 'saveEquipmentItem');
  return jsonOk_(eqType + ' ' + itemId + ' saved.', obj);
}

function handleGetEquipmentAssignments_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var assignments = getAllRows_(FLEDX_SHEETS.EQUIPMENT_ASSIGNMENTS).filter(function (r) { return String(r.Is_Deleted || '').toUpperCase() !== 'TRUE'; }).reverse();
  var returns = getAllRows_(FLEDX_SHEETS.EQUIPMENT_RETURNS).filter(function (r) { return String(r.Is_Deleted || '').toUpperCase() !== 'TRUE'; }).reverse();
  return jsonOk_('Equipment assignments loaded.', { assignments: assignments, returns: returns });
}

function handleAssignEquipment_(payload) {
  var admin = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']).admin;
  var eqType = normEquipTypeGas_(payload.Equipment_Type);
  var eqId = String(payload.Equipment_ID || '').trim().toUpperCase();
  var rid = String(payload.Rider_ID || '').trim().toUpperCase();
  if (!eqType || !eqId || !rid) return jsonErr_('Equipment Type, Equipment ID, and Rider ID are required.');
  var existingAssignments = getAllRows_(FLEDX_SHEETS.EQUIPMENT_ASSIGNMENTS);
  for (var i = 0; i < existingAssignments.length; i++) {
    var ea = existingAssignments[i];
    if (String(ea.Is_Deleted || '').toUpperCase() === 'TRUE') continue;
    var st = String(ea.Equipment_Status || '').toUpperCase();
    if ((st === 'ISSUED' || st === 'ACTIVE') && normEquipTypeGas_(ea.Equipment_Type) === eqType && String(ea.Equipment_ID || '').trim().toUpperCase() === eqId) {
      return jsonErr_('DUPLICATE BLOCKED: ' + eqType + ' ' + eqId + ' is already assigned to Rider ' + ea.Rider_ID);
    }
  }
  var sheet = eqType === 'HELMET' ? FLEDX_SHEETS.HELMET_INVENTORY : eqType === 'BOX' ? FLEDX_SHEETS.BOX_INVENTORY : FLEDX_SHEETS.SIM_INVENTORY;
  var idField = eqType === 'HELMET' ? 'Helmet_ID' : eqType === 'BOX' ? 'Box_ID' : 'SIM_ID';
  var brandField = eqType === 'HELMET' ? 'Helmet_Brand' : eqType === 'BOX' ? 'Box_Brand' : 'SIM_Provider';
  var inv = findRowObj_(sheet, idField, eqId);
  if (!inv) return jsonErr_(eqType + ' ' + eqId + ' not found.');
  var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', rid);
  if (!rider) return jsonErr_('Rider ' + rid + ' not found.');
  var now = nowDubai_();
  var issueDate = String(payload.Issue_Date || '').trim().slice(0, 10) || Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd');
  updateRowByKey_(sheet, idField, eqId, { Status: 'ISSUED', Assigned_Rider_ID: rid, Issue_Date: issueDate, Return_Date: '', Updated_At: now });
  var rec = {
    Assignment_ID: generateId_('EQA'),
    Rider_ID: rid,
    Rider_Name: String(rider.FullName || rid),
    Bike_Number: String(payload.Bike_Number || rider.BikeNumber || ''),
    Equipment_Type: eqType,
    Equipment_ID: eqId,
    Brand: String(inv[brandField] || ''),
    Issue_Date: issueDate,
    Return_Date: '',
    Equipment_Status: 'ISSUED',
    Remarks: String(payload.Remarks || ''),
    Assigned_By: String(admin.AdminEmail || admin.AdminID),
    Created_At: now,
    Updated_At: now,
    Is_Deleted: 'FALSE'
  };
  appendRowObj_(FLEDX_SHEETS.EQUIPMENT_ASSIGNMENTS, rec);
  bumpSyncVersionSafe_(FLEDX_SHEETS.EQUIPMENT_ASSIGNMENTS, 'assignEquipment');
  return jsonOk_(eqType + ' ' + eqId + ' assigned to ' + rec.Rider_Name + '.', rec);
}

function handleReturnEquipment_(payload) {
  var admin = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']).admin;
  var aid = String(payload.Assignment_ID || '').trim();
  var ea = findRowObj_(FLEDX_SHEETS.EQUIPMENT_ASSIGNMENTS, 'Assignment_ID', aid);
  if (!ea) return jsonErr_('Assignment not found.');
  var eqType = normEquipTypeGas_(ea.Equipment_Type);
  var eqId = String(ea.Equipment_ID || '').trim().toUpperCase();
  var condition = String(payload.Return_Condition || 'GOOD').toUpperCase();
  var nextStatus = condition === 'DAMAGED' ? 'DAMAGED' : condition === 'LOST' ? 'LOST' : 'AVAILABLE';
  var now = nowDubai_();
  var retDate = String(payload.Return_Date || '').trim().slice(0, 10) || Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd');
  updateRowByKey_(FLEDX_SHEETS.EQUIPMENT_ASSIGNMENTS, 'Assignment_ID', aid, { Equipment_Status: 'RETURNED', Return_Date: retDate, Updated_At: now });
  var sheet = eqType === 'HELMET' ? FLEDX_SHEETS.HELMET_INVENTORY : eqType === 'BOX' ? FLEDX_SHEETS.BOX_INVENTORY : FLEDX_SHEETS.SIM_INVENTORY;
  var idField = eqType === 'HELMET' ? 'Helmet_ID' : eqType === 'BOX' ? 'Box_ID' : 'SIM_ID';
  updateRowByKey_(sheet, idField, eqId, { Status: nextStatus, Return_Date: retDate, Assigned_Rider_ID: '', Updated_At: now });
  var ret = {
    Return_ID: generateId_('EQR'),
    Assignment_ID: aid,
    Rider_ID: ea.Rider_ID,
    Rider_Name: ea.Rider_Name,
    Equipment_Type: eqType,
    Equipment_ID: eqId,
    Brand: ea.Brand,
    Issue_Date: ea.Issue_Date,
    Return_Date: retDate,
    Return_Condition: condition,
    Next_Inventory_Status: nextStatus,
    Remarks: String(payload.Remarks || ''),
    Processed_By: String(admin.AdminEmail || admin.AdminID),
    Created_At: now,
    Is_Deleted: 'FALSE'
  };
  appendRowObj_(FLEDX_SHEETS.EQUIPMENT_RETURNS, ret);
  bumpSyncVersionSafe_(FLEDX_SHEETS.EQUIPMENT_RETURNS, 'returnEquipment');
  return jsonOk_(eqType + ' ' + eqId + ' returned (' + nextStatus + ').', ret);
}

function handleGetDocumentAlerts_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var rows = getAllRows_(FLEDX_SHEETS.DOCUMENT_ALERTS).filter(function (a) { return String(a.Is_Deleted || '').toUpperCase() !== 'TRUE'; }).reverse();
  return jsonOk_('Document alerts loaded.', rows);
}

function handleRunDocumentExpiryAlertsCheck_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var created = runDocAlertsScanGas_();
  return jsonOk_('Created ' + created.length + ' new expiry alert(s).', { createdCount: created.length, createdAlerts: created });
}

function handleRiderGetMyDocsAndEquipment_(payload) {
  var ctx = requireRiderSession_(payload);
  var rid = String(ctx.rider.RiderID || '').trim().toUpperCase();
  var activeBike = getActiveBikeForRider_(rid);
  var activeBid = activeBike ? String(activeBike.BikeID || '').trim().toUpperCase() : '';
  var activePlate = activeBike ? normPlateKeyGas_(activeBike.RegistrationNumber) : '';
  var allR = getAllRows_(FLEDX_SHEETS.RIDER_DOCUMENTS).filter(function (d) { return String(d.Is_Deleted || '').toUpperCase() !== 'TRUE' && String(d.Rider_ID || '').trim().toUpperCase() === rid; });
  var riderDocuments = allR.filter(isDocRowActiveGas_).map(function (r) {
    var ev = evalDocExpiryGas_(r.Expiry_Date);
    r.Expiry_Status = ev.status;
    r.Days_To_Expiry = ev.days;
    return r;
  }).reverse();
  var riderHistory = allR.filter(function (d) { return String(d.Is_Replaced || '').toUpperCase() === 'TRUE'; }).reverse();
  var bikeDocuments = activeBike
    ? getAllRows_(FLEDX_SHEETS.BIKE_DOCUMENTS).filter(function (b) {
        if (!isDocRowActiveGas_(b)) return false;
        var bBid = String(b.Bike_ID || '').trim().toUpperCase();
        var bPlate = normPlateKeyGas_(b.Bike_Number || b.RegistrationNumber);
        return Boolean((activeBid && bBid === activeBid) || (activePlate && bPlate === activePlate));
      }).map(function (b) {
        var ev = evalDocExpiryGas_(b.Expiry_Date);
        b.Expiry_Status = ev.status;
        b.Days_To_Expiry = ev.days;
        return b;
      }).reverse()
    : [];
  var hasBikeRegDoc = bikeDocuments.some(function (b) {
    return normBikeDocCatGas_(b.Document_Category) === 'BIKE_REGISTRATION' && Boolean(b.File_ID || b.Drive_File_ID);
  });
  var legacyMulkiyaId = activeBike ? String(activeBike.MulkiyaFileID || activeBike.Mulkiya_Drive_File_ID || '').trim() : '';
  if (activeBike && !hasBikeRegDoc && legacyMulkiyaId) {
    var legExp = String(activeBike.MulkiyaExpiry || activeBike.Mulkiya_Expiry_Date || '').trim();
    var legEv = evalDocExpiryGas_(legExp);
    bikeDocuments.unshift({
      Document_ID: 'LEGACY-MULKIYA-' + (activeBid || activePlate),
      Bike_ID: activeBid,
      Bike_Number: String(activeBike.RegistrationNumber || activeBid),
      Document_Category: 'BIKE_REGISTRATION',
      Document_Type: 'BIKE_REGISTRATION',
      Document_Number: String(activeBike.RegistrationNumber || activeBid),
      Issue_Date: '',
      Expiry_Date: legExp,
      Expiry_Status: legEv.status,
      Days_To_Expiry: legEv.days,
      Status: legEv.status,
      File_ID: legacyMulkiyaId,
      Drive_File_ID: legacyMulkiyaId,
      File_Name: 'Mulkiya_' + String(activeBike.RegistrationNumber || activeBid),
      Notes: 'Synced from Bike Mulkiya record.',
      Is_Replaced: 'FALSE',
      Is_Deleted: 'FALSE'
    });
  }
  var equipment = getAllRows_(FLEDX_SHEETS.EQUIPMENT_ASSIGNMENTS).filter(function (a) { return String(a.Is_Deleted || '').toUpperCase() !== 'TRUE' && String(a.Rider_ID || '').trim().toUpperCase() === rid; }).reverse();
  return jsonOk_('Your documents and equipment loaded.', {
    riderId: rid,
    activeBike: activeBike,
    riderDocuments: riderDocuments,
    riderHistory: riderHistory,
    bikeDocuments: bikeDocuments,
    equipment: equipment
  });
}

function handleBulkUpdateDocuments_(payload) {
  var admin = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']).admin;
  var targetType = String(payload.Target_Type || 'RIDER').toUpperCase() === 'BIKE' ? 'BIKE' : 'RIDER';
  var ids = Array.isArray(payload.Target_IDs) ? payload.Target_IDs : [];
  if (ids.length === 0) return jsonErr_('Select at least one target ID.');
  var category = targetType === 'RIDER' ? normRiderDocCatGas_(payload.Category) : normBikeDocCatGas_(payload.Category);
  var expiryDate = String(payload.Expiry_Date || '').trim().slice(0, 10);
  var succeeded = [];
  var failed = [];
  for (var i = 0; i < ids.length; i++) {
    var tid = String(ids[i] || '').trim().toUpperCase();
    try {
      var res = targetType === 'RIDER'
        ? handleSaveRiderDocument_({ token: payload.token, Rider_ID: tid, Document_Category: category, Expiry_Date: expiryDate, Base64Data: payload.Base64Data, File_Name: payload.File_Name, Mime_Type: payload.Mime_Type, Notes: payload.Notes || 'Bulk update' })
        : handleSaveBikeDocument_({ token: payload.token, Bike_ID: tid, Document_Category: category, Expiry_Date: expiryDate, Base64Data: payload.Base64Data, File_Name: payload.File_Name, Mime_Type: payload.Mime_Type, Notes: payload.Notes || 'Bulk update' });
      var parsed = JSON.parse(res.getContent());
      if (parsed.success) succeeded.push({ id: tid, docId: parsed.data && parsed.data.Document_ID });
      else failed.push({ id: tid, error: parsed.message });
    } catch (e) {
      failed.push({ id: tid, error: e && e.message ? e.message : 'Update failed.' });
    }
  }
  return jsonOk_('Bulk update complete: ' + succeeded.length + ' succeeded, ' + failed.length + ' failed.', { targetType: targetType, category: category, succeeded: succeeded, failed: failed });
}

function handleDeleteRiderDocument_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var id = String(payload.Document_ID || '').trim();
  if (!id) return jsonErr_('Document_ID required.');
  updateRowByKey_(FLEDX_SHEETS.RIDER_DOCUMENTS, 'Document_ID', id, { Is_Deleted: 'TRUE', Updated_At: nowDubai_() });
  return jsonOk_('Rider document deleted.', { Document_ID: id });
}

function handleDeleteBikeDocument_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var id = String(payload.Document_ID || '').trim();
  if (!id) return jsonErr_('Document_ID required.');
  updateRowByKey_(FLEDX_SHEETS.BIKE_DOCUMENTS, 'Document_ID', id, { Is_Deleted: 'TRUE', Updated_At: nowDubai_() });
  return jsonOk_('Bike document deleted.', { Document_ID: id });
}

function handleAcknowledgeDocumentAlert_(payload) {
  var admin = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']).admin;
  var id = String(payload.Alert_ID || '').trim();
  updateRowByKey_(FLEDX_SHEETS.DOCUMENT_ALERTS, 'Alert_ID', id, { Alert_Status: 'ACKNOWLEDGED', Acknowledged_By: String(admin.AdminEmail || admin.AdminID), Acknowledged_At: nowDubai_(), Updated_At: nowDubai_() });
  return jsonOk_('Alert acknowledged.', { Alert_ID: id });
}

function updateRowByKey_(sheetName, keyCol, keyVal, updates) {
  var row = findRowObj_(sheetName, keyCol, keyVal);
  if (!row || !row._rowIndex) return false;
  updateRowObj_(sheetName, row._rowIndex, updates);
  return true;
}

function handleTransferEquipment_(payload) {
  var admin = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']).admin;
  var aid = String(payload.Assignment_ID || '').trim();
  var newRid = String(payload.New_Rider_ID || '').trim().toUpperCase();
  if (!aid || !newRid) return jsonErr_('Assignment ID and New Rider ID are required.');
  var prev = findRowObj_(FLEDX_SHEETS.EQUIPMENT_ASSIGNMENTS, 'Assignment_ID', aid);
  if (!prev) return jsonErr_('Original assignment not found.');
  var newRider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', newRid);
  if (!newRider) return jsonErr_('Target Rider ' + newRid + ' not found.');
  var eqType = normEquipTypeGas_(prev.Equipment_Type);
  if (!eqType) return jsonErr_('Invalid equipment type.');
  var eqId = String(prev.Equipment_ID || '').trim().toUpperCase();
  var now = nowDubai_();
  var today = Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd');
  var actor = String(admin.AdminEmail || admin.AdminID);
  updateRowByKey_(FLEDX_SHEETS.EQUIPMENT_ASSIGNMENTS, 'Assignment_ID', aid, {
    Equipment_Status: 'TRANSFERRED',
    Return_Date: today,
    Updated_At: now
  });
  var sheet = eqType === 'HELMET' ? FLEDX_SHEETS.HELMET_INVENTORY : eqType === 'BOX' ? FLEDX_SHEETS.BOX_INVENTORY : FLEDX_SHEETS.SIM_INVENTORY;
  var idField = eqType === 'HELMET' ? 'Helmet_ID' : eqType === 'BOX' ? 'Box_ID' : 'SIM_ID';
  updateRowByKey_(sheet, idField, eqId, {
    Status: 'ISSUED',
    Assigned_Rider_ID: newRid,
    Issue_Date: today,
    Return_Date: '',
    Updated_At: now
  });
  var activeBike = getActiveBikeForRider_(newRid);
  var nextRec = {
    Assignment_ID: generateId_('EQA'),
    Rider_ID: newRid,
    Rider_Name: String(newRider.FullName || newRid),
    Bike_Number: String((activeBike && activeBike.RegistrationNumber) || newRider.BikeNumber || ''),
    Equipment_Type: eqType,
    Equipment_ID: eqId,
    Brand: String(prev.Brand || ''),
    Issue_Date: today,
    Return_Date: '',
    Equipment_Status: 'ISSUED',
    Remarks: ('Transferred from ' + prev.Rider_ID + '. ' + String(payload.Remarks || '').trim()).trim(),
    Assigned_By: actor,
    Created_At: now,
    Updated_At: now,
    Is_Deleted: 'FALSE'
  };
  appendRowObj_(FLEDX_SHEETS.EQUIPMENT_ASSIGNMENTS, nextRec);
  bumpSyncVersionSafe_(FLEDX_SHEETS.EQUIPMENT_ASSIGNMENTS, 'transferEquipment');
  return jsonOk_(eqType + ' ' + eqId + ' transferred to ' + nextRec.Rider_Name + '.', nextRec);
}

function requireAnyMechanicOrAdmin_(payload) {
  try {
    var adm = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']).admin;
    return { label: String(adm.AdminEmail || adm.AdminID) };
  } catch (e) {
    var mech = getSession_(payload && payload.token);
    if (mech && (mech.type === 'MECHANIC' || mech.type === 'OIL_MECHANIC')) {
      return { label: mech.type + ':' + mech.subjectId };
    }
    throw new Error('UNAUTHORIZED: Admin or Mechanic session required.');
  }
}

// =====================================================================
// AUTO-MATCH & AUTO-IMPORT PERMITS / DOCUMENTS FROM GOOGLE DRIVE
// =====================================================================

function tokenizeAlphaNumGas_(raw) {
  var parts = String(raw || '').toUpperCase().split(/[^A-Z0-9]+/);
  var out = [];
  for (var i = 0; i < parts.length; i++) {
    if (parts[i]) out.push(parts[i]);
  }
  return out;
}

function filenameContainsExactCodeGas_(fileName, rawCode) {
  var code = String(rawCode || '').trim().toUpperCase();
  if (!code || code.length < 2) return false;
  var esc = code.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  var re = new RegExp('(^|[^A-Z0-9])' + esc + '([^A-Z0-9]|$)', 'i');
  if (re.test(fileName)) return true;
  var parts = tokenizeAlphaNumGas_(code);
  if (parts.length > 0 && parts.join('').length >= 4) {
    var flexParts = [];
    for (var i = 0; i < parts.length; i++) {
      flexParts.push(parts[i].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    }
    var flexRe = new RegExp('(^|[^A-Z0-9])' + flexParts.join('[^A-Z0-9]*') + '([^A-Z0-9]|$)', 'i');
    if (flexRe.test(fileName)) return true;
  }
  return false;
}

function extractExpiryDateFromFileNameGas_(fileName) {
  var clean = String(fileName || '').replace(/\.[^.]+$/, '');
  var iso = clean.match(/(?:^|[^0-9])(20[2-3][0-9])[-_.]?(0[1-9]|1[0-2])[-_.]?(0[1-9]|[12][0-9]|3[01])(?:[^0-9]|$)/);
  if (iso) {
    var y = Number(iso[1]), m = Number(iso[2]), d = Number(iso[3]);
    var dt = new Date(Date.UTC(y, m - 1, d));
    if (dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d) {
      return y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    }
  }
  var dmy = clean.match(/(?:^|[^0-9])(0[1-9]|[12][0-9]|3[01])[-_.](0[1-9]|1[0-2])[-_.](20[2-3][0-9])(?:[^0-9]|$)/);
  if (dmy) {
    var dd = Number(dmy[1]), mm = Number(dmy[2]), yy = Number(dmy[3]);
    var dt2 = new Date(Date.UTC(yy, mm - 1, dd));
    if (dt2.getUTCFullYear() === yy && dt2.getUTCMonth() === mm - 1 && dt2.getUTCDate() === dd) {
      return yy + '-' + String(mm).padStart(2, '0') + '-' + String(dd).padStart(2, '0');
    }
  }
  return '';
}

function inferScopeAndCategoryFromDriveMetaGas_(fileName, folderName, fileType, preferredScope) {
  var folder = String(folderName || '').toLowerCase();
  var name = String(fileName || '').toLowerCase();
  var type = String(fileType || '').toLowerCase();
  var combined = folder + ' ' + type + ' ' + name;
  var isBikeFolder = folder.indexOf('bike') !== -1 || folder.indexOf('mulkiya') !== -1 || folder.indexOf('registration') !== -1 || folder.indexOf('insurance') !== -1 || folder.indexOf('inspection') !== -1;
  var isRiderFolder = folder.indexOf('rider') !== -1;

  if (combined.indexOf('mulkiya') !== -1 || type === 'mulkiya' || type === 'bike_registration') return { scope: 'BIKE', category: 'BIKE_REGISTRATION' };
  if (combined.indexOf('bike_permit') !== -1 || combined.indexOf('bike permit') !== -1 || (combined.indexOf('permit') !== -1 && (isBikeFolder || preferredScope === 'BIKE'))) return { scope: 'BIKE', category: 'BIKE_PERMIT' };
  if (combined.indexOf('rider_permit') !== -1 || combined.indexOf('rider permit') !== -1 || (combined.indexOf('permit') !== -1 && (isRiderFolder || preferredScope === 'RIDER'))) return { scope: 'RIDER', category: 'RIDER_PERMIT' };
  if (combined.indexOf('emirates') !== -1 || /\beid\b/.test(combined) || type === 'emirates_id') return { scope: 'RIDER', category: 'EMIRATES_ID' };
  if (combined.indexOf('passport') !== -1) return { scope: 'RIDER', category: 'PASSPORT' };
  if (combined.indexOf('visa') !== -1) return { scope: 'RIDER', category: 'VISA' };
  if (combined.indexOf('driving') !== -1 || combined.indexOf('license') !== -1 || combined.indexOf('licence') !== -1) return { scope: 'RIDER', category: 'DRIVING_LICENSE' };
  if (combined.indexOf('insurance') !== -1) return { scope: 'BIKE', category: 'BIKE_INSURANCE' };
  if (combined.indexOf('inspection') !== -1) return { scope: 'BIKE', category: 'BIKE_INSPECTION' };
  if (combined.indexOf('registration') !== -1 && (isBikeFolder || preferredScope === 'BIKE')) return { scope: 'BIKE', category: 'BIKE_REGISTRATION' };
  if (combined.indexOf('personal') !== -1) return { scope: 'RIDER', category: 'PERSONAL_DOCUMENTS' };

  if (preferredScope === 'BIKE' || isBikeFolder) return { scope: 'BIKE', category: normBikeDocCatGas_(folder.indexOf('permit') !== -1 ? 'BIKE_PERMIT' : 'OTHER_DOCUMENTS') };
  if (preferredScope === 'RIDER' || isRiderFolder) return { scope: 'RIDER', category: normRiderDocCatGas_(folder.indexOf('permit') !== -1 ? 'RIDER_PERMIT' : 'OTHER_DOCUMENTS') };
  if (combined.indexOf('permit') !== -1) return { scope: 'RIDER', category: 'RIDER_PERMIT' };
  return { scope: 'RIDER', category: 'OTHER_DOCUMENTS' };
}

function findMatchingEntityForDriveFileGas_(candidate, riders, bikes) {
  var fileName = String(candidate.fileName || '');
  var folder = String(candidate.folderName || '').toLowerCase();
  var compactFile = normPlateKeyGas_(fileName.replace(/\.[^.]+$/, ''));
  var isBikeFolder = folder.indexOf('bike') !== -1 || folder.indexOf('mulkiya') !== -1;
  var isRiderFolder = folder.indexOf('rider') !== -1;
  var matches = [];

  var relRider = String(candidate.relatedRiderId || '').trim().toUpperCase();
  if (relRider) {
    for (var rr = 0; rr < riders.length; rr++) {
      if (String(riders[rr].Is_Deleted || '').toUpperCase() === 'TRUE') continue;
      if (String(riders[rr].RiderID || '').trim().toUpperCase() === relRider) {
        matches.push({ scope: 'RIDER', entityId: relRider, entityName: String(riders[rr].FullName || relRider).trim(), matchReason: 'RELATED_ID', score: isRiderFolder ? 120 : 95 });
        break;
      }
    }
  }
  var relBike = String(candidate.relatedBikeId || '').trim().toUpperCase();
  if (relBike) {
    for (var rb = 0; rb < bikes.length; rb++) {
      if (String(bikes[rb].Is_Deleted || '').toUpperCase() === 'TRUE') continue;
      if (String(bikes[rb].BikeID || '').trim().toUpperCase() === relBike) {
        var bPlate = String(bikes[rb].RegistrationNumber || relBike).trim();
        matches.push({ scope: 'BIKE', entityId: relBike, entityName: bPlate, bikeNumber: bPlate, matchReason: 'RELATED_ID', score: isBikeFolder ? 120 : 95 });
        break;
      }
    }
  }

  for (var i = 0; i < riders.length; i++) {
    if (String(riders[i].Is_Deleted || '').toUpperCase() === 'TRUE') continue;
    var rid = String(riders[i].RiderID || '').trim().toUpperCase();
    if (!rid) continue;
    if (filenameContainsExactCodeGas_(fileName, rid)) {
      matches.push({ scope: 'RIDER', entityId: rid, entityName: String(riders[i].FullName || rid).trim(), matchReason: 'RIDER_ID', score: isRiderFolder ? 110 : isBikeFolder ? 70 : 95 });
    }
  }

  for (var j = 0; j < bikes.length; j++) {
    if (String(bikes[j].Is_Deleted || '').toUpperCase() === 'TRUE') continue;
    var bid = String(bikes[j].BikeID || '').trim().toUpperCase();
    var plateRaw = String(bikes[j].RegistrationNumber || '').trim();
    var plateCompact = normPlateKeyGas_(plateRaw);
    if (bid && filenameContainsExactCodeGas_(fileName, bid)) {
      matches.push({ scope: 'BIKE', entityId: bid, entityName: plateRaw || bid, bikeNumber: plateRaw || bid, matchReason: 'BIKE_ID', score: isBikeFolder ? 110 : isRiderFolder ? 70 : 95 });
    } else if (plateCompact && plateCompact.length >= 4 && (filenameContainsExactCodeGas_(fileName, plateRaw) || compactFile.indexOf(plateCompact) !== -1)) {
      matches.push({ scope: 'BIKE', entityId: bid || plateRaw.toUpperCase(), entityName: plateRaw || bid, bikeNumber: plateRaw || bid, matchReason: 'BIKE_PLATE', score: isBikeFolder ? 108 : isRiderFolder ? 65 : 90 });
    }
  }

  if (matches.length === 0) {
    var nameTokens = tokenizeAlphaNumGas_(fileName.replace(/\.[^.]+$/, ''));
    var nameCandidates = [];
    for (var k = 0; k < riders.length; k++) {
      if (String(riders[k].Is_Deleted || '').toUpperCase() === 'TRUE') continue;
      var kRid = String(riders[k].RiderID || '').trim().toUpperCase();
      var fullName = String(riders[k].FullName || '').trim();
      var rTokens = tokenizeAlphaNumGas_(fullName).filter(function (t) { return t.length >= 3; });
      if (rTokens.length >= 2) {
        var allPresent = true;
        for (var tIdx = 0; tIdx < rTokens.length; tIdx++) {
          if (nameTokens.indexOf(rTokens[tIdx]) === -1) { allPresent = false; break; }
        }
        if (allPresent) {
          nameCandidates.push({ scope: 'RIDER', entityId: kRid, entityName: fullName, matchReason: 'RIDER_NAME', score: isRiderFolder ? 85 : 75 });
        }
      }
    }
    if (nameCandidates.length === 1) matches.push(nameCandidates[0]);
  }

  if (matches.length === 0) return null;
  matches.sort(function (a, b) { return b.score - a.score; });
  return matches[0];
}

function findBestDriveFileForRecordGas_(opts) {
  var scope = opts.scope;
  var entityId = String(opts.entityId || '').trim().toUpperCase();
  var entityName = String(opts.entityName || '').trim();
  var bikeNumber = String(opts.bikeNumber || '').trim();
  var plateCompact = normPlateKeyGas_(bikeNumber);
  var permitNo = String(opts.permitNumber || '').trim();
  var docNo = String(opts.documentNumber || '').trim();
  var targetCat = scope === 'RIDER' ? normRiderDocCatGas_(opts.category) : normBikeDocCatGas_(opts.category);
  var used = opts.usedFileIds || {};
  var candidates = opts.candidates || [];
  var best = null;

  for (var i = 0; i < candidates.length; i++) {
    var cand = candidates[i];
    if (!cand || !cand.fileId || used[cand.fileId]) continue;
    var fName = String(cand.fileName || '');
    var compactName = normPlateKeyGas_(fName.replace(/\.[^.]+$/, ''));
    var inferred = inferScopeAndCategoryFromDriveMetaGas_(fName, cand.folderName, cand.fileType, scope);
    var score = 0;
    var reasons = [];

    if (permitNo && permitNo.length >= 4 && (filenameContainsExactCodeGas_(fName, permitNo) || compactName.indexOf(normPlateKeyGas_(permitNo)) !== -1)) {
      score += 120; reasons.push('PERMIT_NUMBER');
    } else if (docNo && docNo.length >= 4 && (filenameContainsExactCodeGas_(fName, docNo) || compactName.indexOf(normPlateKeyGas_(docNo)) !== -1)) {
      score += 110; reasons.push('DOCUMENT_NUMBER');
    }

    if (scope === 'RIDER') {
      if (entityId && (filenameContainsExactCodeGas_(fName, entityId) || String(cand.relatedRiderId || '').trim().toUpperCase() === entityId)) {
        score += 80; reasons.push('RIDER_ID');
      } else if (entityName) {
        var rTokens = tokenizeAlphaNumGas_(entityName).filter(function (t) { return t.length >= 3; });
        var fTokens = tokenizeAlphaNumGas_(fName.replace(/\.[^.]+$/, ''));
        if (rTokens.length >= 2) {
          var okName = true;
          for (var ti = 0; ti < rTokens.length; ti++) {
            if (fTokens.indexOf(rTokens[ti]) === -1) { okName = false; break; }
          }
          if (okName) { score += 55; reasons.push('RIDER_NAME'); }
        }
      }
    } else {
      if (entityId && (filenameContainsExactCodeGas_(fName, entityId) || String(cand.relatedBikeId || '').trim().toUpperCase() === entityId)) {
        score += 80; reasons.push('BIKE_ID');
      }
      if (plateCompact && plateCompact.length >= 4 && (filenameContainsExactCodeGas_(fName, bikeNumber) || compactName.indexOf(plateCompact) !== -1)) {
        score += 85; reasons.push('BIKE_PLATE');
      }
    }

    if (score === 0) continue;
    if (inferred.scope === scope) score += 10;
    if (inferred.category === targetCat) score += 30;
    else if (targetCat === 'OTHER_DOCUMENTS') score += 5;

    if (!best || score > best.score) {
      best = { candidate: cand, score: score, reason: reasons.join('+') };
    }
  }
  if (!best || best.score < 55) return null;
  return best;
}

function collectLinkedDocFileIdsGas_() {
  var used = {};
  var rDocs = getAllRows_(FLEDX_SHEETS.RIDER_DOCUMENTS);
  for (var i = 0; i < rDocs.length; i++) {
    if (String(rDocs[i].Is_Deleted || '').toUpperCase() === 'TRUE') continue;
    var rFid = String(rDocs[i].Drive_File_ID || rDocs[i].File_ID || '').trim();
    if (rFid) used[rFid] = true;
  }
  var bDocs = getAllRows_(FLEDX_SHEETS.BIKE_DOCUMENTS);
  for (var j = 0; j < bDocs.length; j++) {
    if (String(bDocs[j].Is_Deleted || '').toUpperCase() === 'TRUE') continue;
    var bFid = String(bDocs[j].Drive_File_ID || bDocs[j].File_ID || '').trim();
    if (bFid) used[bFid] = true;
  }
  var bikes = getAllRows_(FLEDX_SHEETS.BIKES);
  for (var k = 0; k < bikes.length; k++) {
    if (String(bikes[k].Is_Deleted || '').toUpperCase() === 'TRUE') continue;
    var mFid = String(bikes[k].Mulkiya_Drive_File_ID || bikes[k].MulkiyaFileID || '').trim();
    if (mFid) used[mFid] = true;
  }
  try {
    var legacyDocs = getAllRows_(FLEDX_SHEETS.DOCUMENTS);
    for (var ld = 0; ld < legacyDocs.length; ld++) {
      if (String(legacyDocs[ld].Is_Deleted || '').toUpperCase() === 'TRUE') continue;
      if (String(legacyDocs[ld].IsReplaced || '').toUpperCase() === 'TRUE') continue;
      var lFid = String(legacyDocs[ld].DriveFileID || legacyDocs[ld].DRIVE_FILE_ID || legacyDocs[ld].File_ID || '').trim();
      if (lFid) used[lFid] = true;
    }
  } catch (ldErr) {}
  return used;
}

function collectDriveDocumentCandidatesGas_(options) {
  var opts = options || {};
  var maxFiles = opts.maxFiles || 500;
  var byId = {};
  var out = [];

  var pushCand = function (c) {
    if (!c || !c.fileId || byId[c.fileId]) return;
    if (out.length >= maxFiles) return;
    byId[c.fileId] = true;
    out.push(c);
  };

  // Seed from Drive_Files registry first (fast, includes metadata)
  try {
    var reg = getAllRows_(FLEDX_SHEETS.DRIVE_FILES);
    for (var i = 0; i < reg.length; i++) {
      var rf = reg[i];
      var fid = String(rf.Drive_File_ID || rf.DRIVE_FILE_ID || rf.File_ID || '').trim();
      if (!fid) continue;
      pushCand({
        fileId: fid,
        fileName: String(rf.File_Name || rf.FILE_NAME || '').trim(),
        mimeType: '',
        folderName: String(rf.File_Type || rf.FILE_TYPE || '').trim(),
        fileUrl: String(rf.Drive_View_Link || rf.FILE_URL || '').trim(),
        relatedRiderId: String(rf.Related_Rider_ID || rf.RIDER_ID || '').trim(),
        relatedBikeId: String(rf.Related_Bike_ID || '').trim(),
        fileType: String(rf.File_Type || rf.FILE_TYPE || '').trim()
      });
    }
  } catch (regErr) {}

  var folderKeys = [
    { key: PROP_KEYS.RIDER_PERMITS_FOLDER_ID, label: 'Rider Permits' },
    { key: PROP_KEYS.BIKE_PERMITS_FOLDER_ID, label: 'Bike Permits' },
    { key: PROP_KEYS.RIDER_DOCUMENTS_FOLDER_ID, label: 'Rider Documents' },
    { key: PROP_KEYS.BIKE_DOCUMENTS_FOLDER_ID, label: 'Bike Documents' },
    { key: PROP_KEYS.MULKIYA_FOLDER_ID, label: 'Mulkiya_Documents' },
    { key: PROP_KEYS.DOCS_FOLDER_ID, label: 'Other_Documents' }
  ];

  var scanFolder = function (folder, label, depth) {
    if (!folder || out.length >= maxFiles) return;
    var filesIt = folder.getFiles();
    while (filesIt.hasNext() && out.length < maxFiles) {
      var file = filesIt.next();
      try {
        if (file.isTrashed()) continue;
        var fMime = String(file.getMimeType() || '');
        if (fMime === 'application/vnd.google-apps.folder') continue;
        var fId = file.getId();
        var existingCand = byId[fId] ? null : true;
        if (existingCand) {
          pushCand({
            fileId: fId,
            fileName: String(file.getName() || '').trim(),
            mimeType: fMime,
            folderName: label,
            fileUrl: String(file.getUrl() || '').trim(),
            relatedRiderId: '',
            relatedBikeId: '',
            fileType: label
          });
        } else {
          // Enrich mime/folderName if registry entry lacked it
          for (var xi = 0; xi < out.length; xi++) {
            if (out[xi].fileId === fId) {
              if (!out[xi].mimeType) out[xi].mimeType = fMime;
              if (!out[xi].folderName) out[xi].folderName = label;
              if (!out[xi].fileUrl) out[xi].fileUrl = String(file.getUrl() || '').trim();
              break;
            }
          }
        }
      } catch (fErr) {}
    }
    if (depth < 1) {
      var subIt = folder.getFolders();
      while (subIt.hasNext() && out.length < maxFiles) {
        var sub = subIt.next();
        try {
          if (sub.isTrashed()) continue;
          scanFolder(sub, label + ' / ' + String(sub.getName() || ''), depth + 1);
        } catch (sErr) {}
      }
    }
  };

  for (var fk = 0; fk < folderKeys.length; fk++) {
    var folderId = String(getProp_(folderKeys[fk].key) || '').trim();
    if (!folderId) continue;
    try {
      scanFolder(DriveApp.getFolderById(folderId), folderKeys[fk].label, 0);
    } catch (fldErr) {}
  }

  // Also check files placed directly in the FLEDX root folder
  var rootId = String(getProp_(PROP_KEYS.ROOT_FOLDER_ID) || '').trim();
  if (rootId) {
    try {
      scanFolder(DriveApp.getFolderById(rootId), 'FLEDX Root', 1);
    } catch (rootErr) {}
  }

  return out;
}

function registerDriveFileIfMissingGas_(cand, meta) {
  try {
    var fid = String(cand.fileId || '').trim();
    if (!fid) return;
    var existing = getAllRows_(FLEDX_SHEETS.DRIVE_FILES);
    for (var i = 0; i < existing.length; i++) {
      var exId = String(existing[i].Drive_File_ID || existing[i].DRIVE_FILE_ID || existing[i].File_ID || '').trim();
      if (exId === fid) return;
    }
    var ts = nowDubai_();
    var m = meta || {};
    var viewLink = cand.fileUrl || ('https://drive.google.com/file/d/' + encodeURIComponent(fid) + '/view');
    var downloadLink = 'https://drive.google.com/uc?export=download&id=' + encodeURIComponent(fid);
    appendRowObj_(FLEDX_SHEETS.DRIVE_FILES, {
      File_ID: fid,
      File_Name: cand.fileName || '',
      Drive_File_ID: fid,
      Drive_View_Link: viewLink,
      Drive_Download_Link: downloadLink,
      File_Type: m.fileType || cand.fileType || 'OTHER_DOCUMENT',
      Related_Record_ID: m.relatedRecordId || '',
      Related_Rider_ID: m.relatedRiderId || '',
      Related_Bike_ID: m.relatedBikeId || '',
      Uploaded_By: m.uploadedBy || 'DRIVE_AUTO_SYNC',
      Uploaded_At: ts,
      Document_Status: 'ACTIVE',
      FILE_NAME: cand.fileName || '',
      FILE_TYPE: m.fileType || cand.mimeType || 'OTHER_DOCUMENT',
      DRIVE_FILE_ID: fid,
      FILE_URL: viewLink,
      UPLOAD_DATE: ts,
      BIKE_NUMBER: m.bikeNumber || m.relatedBikeId || '',
      RIDER_ID: m.relatedRiderId || '',
      OIL_CHANGE_RECORD_ID: '',
      Upload_Status: 'SYNCED',
      Upload_Error: ''
    });
  } catch (e) {}
}

function syncDriveDocumentsCore_(options) {
  var opts = options || {};
  var actorLabel = String(opts.actorLabel || 'DRIVE_AUTO_SYNC');
  var requestedScope = String(opts.scope || 'ALL').trim().toUpperCase();
  var scope = (requestedScope === 'RIDER' || requestedScope === 'BIKE') ? requestedScope : 'ALL';
  var onlyRiderId = String(opts.onlyRiderId || '').trim().toUpperCase();
  var onlyBikeId = String(opts.onlyBikeId || '').trim().toUpperCase();
  var hideUnmatched = Boolean(opts.hideUnmatched);
  var isSelfScoped = Boolean(onlyRiderId);

  var allRiders = getAllRows_(FLEDX_SHEETS.RIDERS);
  var allBikes = getAllRows_(FLEDX_SHEETS.BIKES);
  var riders = allRiders.filter(function (r) {
    if (String(r.Is_Deleted || '').toUpperCase() === 'TRUE') return false;
    if (isSelfScoped) return String(r.RiderID || '').trim().toUpperCase() === onlyRiderId;
    return scope === 'ALL' || scope === 'RIDER';
  });
  var bikes = allBikes.filter(function (b) {
    if (String(b.Is_Deleted || '').toUpperCase() === 'TRUE') return false;
    if (isSelfScoped) return Boolean(onlyBikeId) && String(b.BikeID || '').trim().toUpperCase() === onlyBikeId;
    return scope === 'ALL' || scope === 'BIKE';
  });

  var rDocs = getAllRows_(FLEDX_SHEETS.RIDER_DOCUMENTS);
  var bDocs = getAllRows_(FLEDX_SHEETS.BIKE_DOCUMENTS);
  var candidates = collectDriveDocumentCandidatesGas_({ maxFiles: opts.maxFiles || 500 });
  var usedFileIds = collectLinkedDocFileIdsGas_();
  var now = nowDubai_();

  var linkedItems = [];
  var importedItems = [];
  var unmatchedFiles = [];

  // Pass 1: Link missing files on existing Rider_Documents & Bike_Documents rows (incl. manually added Sheet rows)
  if (scope === 'ALL' || scope === 'RIDER') {
    for (var ri = 0; ri < rDocs.length; ri++) {
      var rd = rDocs[ri];
      if (!isDocRowActiveGas_(rd) || !rd._rowIndex) continue;
      var rId = String(rd.Rider_ID || '').trim().toUpperCase();
      if (isSelfScoped && rId !== onlyRiderId) continue;
      var rUpdates = {};
      var docId = String(rd.Document_ID || '').trim();
      if (!docId) {
        docId = generateId_('RDOC');
        rUpdates.Document_ID = docId;
      }
      var rName = String(rd.Rider_Name || '').trim();
      if (rId && !rName) {
        for (var rx = 0; rx < allRiders.length; rx++) {
          if (String(allRiders[rx].RiderID || '').trim().toUpperCase() === rId) {
            rName = String(allRiders[rx].FullName || rId).trim();
            rUpdates.Rider_Name = rName;
            break;
          }
        }
      }
      var existingFileId = String(rd.Drive_File_ID || rd.File_ID || '').trim();
      if (!existingFileId && (rId || rName || rd.Permit_Number || rd.Document_Number)) {
        var rMatch = findBestDriveFileForRecordGas_({
          scope: 'RIDER',
          entityId: rId,
          entityName: rName,
          permitNumber: String(rd.Permit_Number || '').trim(),
          documentNumber: String(rd.Document_Number || '').trim(),
          category: normRiderDocCatGas_(rd.Document_Category),
          candidates: candidates,
          usedFileIds: usedFileIds
        });
        if (rMatch) {
          rUpdates.File_ID = rMatch.candidate.fileId;
          rUpdates.Drive_File_ID = rMatch.candidate.fileId;
          rUpdates.File_URL = rMatch.candidate.fileUrl || '';
          rUpdates.File_Name = String(rd.File_Name || rMatch.candidate.fileName || '');
          rUpdates.Mime_Type = String(rd.Mime_Type || rMatch.candidate.mimeType || '');
          usedFileIds[rMatch.candidate.fileId] = true;
          registerDriveFileIfMissingGas_(rMatch.candidate, {
            fileType: normRiderDocCatGas_(rd.Document_Category),
            relatedRecordId: docId,
            relatedRiderId: rId,
            uploadedBy: actorLabel
          });
          linkedItems.push({ scope: 'RIDER', docId: docId, entityId: rId, fileName: rMatch.candidate.fileName, reason: rMatch.reason });
        }
      }
      if (Object.keys(rUpdates).length > 0) {
        rUpdates.Updated_At = now;
        updateRowObj_(FLEDX_SHEETS.RIDER_DOCUMENTS, rd._rowIndex, rUpdates);
      }
    }
  }

  if (scope === 'ALL' || scope === 'BIKE') {
    for (var bi = 0; bi < bDocs.length; bi++) {
      var bd = bDocs[bi];
      if (!isDocRowActiveGas_(bd) || !bd._rowIndex) continue;
      var bId = String(bd.Bike_ID || '').trim().toUpperCase();
      var bNum = String(bd.Bike_Number || '').trim();
      var bRowRef = null;
      for (var bx = 0; bx < allBikes.length; bx++) {
        if (String(allBikes[bx].Is_Deleted || '').toUpperCase() === 'TRUE') continue;
        if ((bId && String(allBikes[bx].BikeID || '').trim().toUpperCase() === bId) ||
            (bNum && normPlateKeyGas_(allBikes[bx].RegistrationNumber) === normPlateKeyGas_(bNum))) {
          bRowRef = allBikes[bx];
          break;
        }
      }
      if (isSelfScoped) {
        var resolvedBid = String((bRowRef && bRowRef.BikeID) || bId).trim().toUpperCase();
        if (!onlyBikeId || resolvedBid !== onlyBikeId) continue;
      }
      var bUpdates = {};
      var bDocId = String(bd.Document_ID || '').trim();
      if (!bDocId) {
        bDocId = generateId_('BDOC');
        bUpdates.Document_ID = bDocId;
      }
      if (bRowRef) {
        if (!bId) { bId = String(bRowRef.BikeID || '').trim().toUpperCase(); bUpdates.Bike_ID = bId; }
        if (!bNum) { bNum = String(bRowRef.RegistrationNumber || bId).trim(); bUpdates.Bike_Number = bNum; }
      }
      var bExistingFid = String(bd.Drive_File_ID || bd.File_ID || '').trim();
      var bCat = normBikeDocCatGas_(bd.Document_Category || bd.Document_Type);
      if (!bExistingFid && (bId || bNum || bd.Document_Number)) {
        var bMatch = findBestDriveFileForRecordGas_({
          scope: 'BIKE',
          entityId: bId,
          bikeNumber: bNum,
          documentNumber: String(bd.Document_Number || '').trim(),
          category: bCat,
          candidates: candidates,
          usedFileIds: usedFileIds
        });
        if (bMatch) {
          bUpdates.File_ID = bMatch.candidate.fileId;
          bUpdates.Drive_File_ID = bMatch.candidate.fileId;
          bUpdates.File_URL = bMatch.candidate.fileUrl || '';
          bUpdates.File_Name = String(bd.File_Name || bMatch.candidate.fileName || '');
          bUpdates.Mime_Type = String(bd.Mime_Type || bMatch.candidate.mimeType || '');
          usedFileIds[bMatch.candidate.fileId] = true;
          registerDriveFileIfMissingGas_(bMatch.candidate, {
            fileType: bCat,
            relatedRecordId: bDocId,
            relatedBikeId: bId,
            bikeNumber: bNum,
            uploadedBy: actorLabel
          });
          if (bCat === 'BIKE_REGISTRATION' && bRowRef && bRowRef._rowIndex) {
            updateRowObj_(FLEDX_SHEETS.BIKES, bRowRef._rowIndex, {
              MulkiyaFileID: bMatch.candidate.fileId,
              Mulkiya_Drive_File_ID: bMatch.candidate.fileId,
              UpdatedAt: now
            });
          }
          linkedItems.push({ scope: 'BIKE', docId: bDocId, entityId: bId || bNum, fileName: bMatch.candidate.fileName, reason: bMatch.reason });
        }
      }
      if (Object.keys(bUpdates).length > 0) {
        bUpdates.Updated_At = now;
        updateRowObj_(FLEDX_SHEETS.BIKE_DOCUMENTS, bd._rowIndex, bUpdates);
      }
    }
  }

  // Pass 1c: Link missing files on legacy Documents tab rows
  try {
    var legacyDocs = getAllRows_(FLEDX_SHEETS.DOCUMENTS);
    for (var ldi = 0; ldi < legacyDocs.length; ldi++) {
      var ld = legacyDocs[ldi];
      if (!ld._rowIndex) continue;
      if (String(ld.Is_Deleted || '').toUpperCase() === 'TRUE' || String(ld.IsReplaced || '').toUpperCase() === 'TRUE') continue;
      var ldExistingFid = String(ld.DriveFileID || ld.DRIVE_FILE_ID || ld.File_ID || '').trim();
      if (ldExistingFid) continue;
      var ldType = String(ld.DocumentType || '').trim().toUpperCase();
      var ldIsMulkiya = ldType === 'MULKIYA' || Boolean(ld.BikeID && !ld.RiderID);
      if (ldIsMulkiya && scope === 'RIDER') continue;
      if (!ldIsMulkiya && scope === 'BIKE') continue;

      var ldRid = String(ld.RiderID || '').trim().toUpperCase();
      var ldBid = String(ld.BikeID || '').trim().toUpperCase();
      if (isSelfScoped) {
        if (ldIsMulkiya ? (!onlyBikeId || ldBid !== onlyBikeId) : ldRid !== onlyRiderId) continue;
      }
      if (!ldIsMulkiya && !ldRid) continue;
      if (ldIsMulkiya && !ldBid) continue;

      var ldRiderRef = null;
      var ldBikeRef = null;
      if (!ldIsMulkiya) {
        for (var lrx = 0; lrx < riders.length; lrx++) {
          if (String(riders[lrx].RiderID || '').trim().toUpperCase() === ldRid) { ldRiderRef = riders[lrx]; break; }
        }
      } else {
        for (var lbx = 0; lbx < bikes.length; lbx++) {
          if (String(bikes[lbx].BikeID || '').trim().toUpperCase() === ldBid) { ldBikeRef = bikes[lbx]; break; }
        }
      }
      var ldMatch = findBestDriveFileForRecordGas_({
        scope: ldIsMulkiya ? 'BIKE' : 'RIDER',
        entityId: ldIsMulkiya ? ldBid : ldRid,
        entityName: ldRiderRef ? String(ldRiderRef.FullName || '') : '',
        bikeNumber: ldBikeRef ? String(ldBikeRef.RegistrationNumber || '') : '',
        category: ldIsMulkiya ? 'BIKE_REGISTRATION' : (ldType || 'OTHER_DOCUMENTS'),
        candidates: candidates,
        usedFileIds: usedFileIds
      });
      if (ldMatch) {
        updateRowObj_(FLEDX_SHEETS.DOCUMENTS, ld._rowIndex, {
          DriveFileID: ldMatch.candidate.fileId,
          File_ID: ldMatch.candidate.fileId,
          Drive_View_Link: ldMatch.candidate.fileUrl || '',
          FileName: String(ld.FileName || ldMatch.candidate.fileName || '')
        });
        usedFileIds[ldMatch.candidate.fileId] = true;
        if (ldIsMulkiya && ldBikeRef && ldBikeRef._rowIndex) {
          updateRowObj_(FLEDX_SHEETS.BIKES, ldBikeRef._rowIndex, {
            MulkiyaFileID: ldMatch.candidate.fileId,
            Mulkiya_Drive_File_ID: ldMatch.candidate.fileId,
            UpdatedAt: now
          });
        }
        linkedItems.push({ scope: ldIsMulkiya ? 'BIKE' : 'RIDER', docId: String(ld.DocumentID || ''), entityId: ldIsMulkiya ? ldBid : ldRid, fileName: ldMatch.candidate.fileName, reason: ldMatch.reason });
      }
    }
  } catch (ldPassErr) {}

  // Pass 2: Auto-import any remaining unlinked Drive files that match an allowed Rider or Bike
  for (var ci = 0; ci < candidates.length; ci++) {
    var cand = candidates[ci];
    if (!cand || !cand.fileId || usedFileIds[cand.fileId]) continue;
    var entity = findMatchingEntityForDriveFileGas_(cand, riders, bikes);
    if (!entity) {
      if (!hideUnmatched && unmatchedFiles.length < 50) {
        unmatchedFiles.push({ fileId: cand.fileId, fileName: cand.fileName, folderName: cand.folderName });
      }
      continue;
    }
    var inferred = inferScopeAndCategoryFromDriveMetaGas_(cand.fileName, cand.folderName, cand.mimeType, entity.scope);
    var expFromName = extractExpiryDateFromFileNameGas_(cand.fileName);
    var ev = evalDocExpiryGas_(expFromName);

    if (entity.scope === 'RIDER' && (scope === 'ALL' || scope === 'RIDER')) {
      var newRDocId = generateId_('RDOC');
      var rCat = inferred.scope === 'RIDER' ? normRiderDocCatGas_(inferred.category) : 'OTHER_DOCUMENTS';
      appendRowObj_(FLEDX_SHEETS.RIDER_DOCUMENTS, {
        Document_ID: newRDocId,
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
        File_URL: cand.fileUrl || '',
        File_Name: cand.fileName || '',
        Mime_Type: cand.mimeType || '',
        Notes: 'Auto-imported from Google Drive (' + (cand.folderName || 'Drive') + ' · ' + entity.matchReason + ').',
        Is_Replaced: 'FALSE',
        Previous_Document_ID: '',
        Replaced_By_Doc_ID: '',
        Uploaded_By: actorLabel,
        Created_At: now,
        Updated_At: now,
        Is_Deleted: 'FALSE'
      });
      usedFileIds[cand.fileId] = true;
      registerDriveFileIfMissingGas_(cand, { fileType: rCat, relatedRecordId: newRDocId, relatedRiderId: entity.entityId, uploadedBy: actorLabel });
      importedItems.push({ scope: 'RIDER', docId: newRDocId, entityId: entity.entityId, category: rCat, fileName: cand.fileName, matchReason: entity.matchReason });
    } else if (entity.scope === 'BIKE' && (scope === 'ALL' || scope === 'BIKE')) {
      var newBDocId = generateId_('BDOC');
      var bCatNew = inferred.scope === 'BIKE' ? normBikeDocCatGas_(inferred.category) : 'OTHER_DOCUMENTS';
      appendRowObj_(FLEDX_SHEETS.BIKE_DOCUMENTS, {
        Document_ID: newBDocId,
        Bike_ID: entity.entityId,
        Bike_Number: entity.bikeNumber || entity.entityName,
        Document_Category: bCatNew,
        Document_Type: bCatNew,
        Document_Number: '',
        Issue_Date: '',
        Expiry_Date: expFromName,
        Status: ev.status,
        File_ID: cand.fileId,
        Drive_File_ID: cand.fileId,
        File_URL: cand.fileUrl || '',
        File_Name: cand.fileName || '',
        Mime_Type: cand.mimeType || '',
        Notes: 'Auto-imported from Google Drive (' + (cand.folderName || 'Drive') + ' · ' + entity.matchReason + ').',
        Is_Replaced: 'FALSE',
        Previous_Document_ID: '',
        Replaced_By_Doc_ID: '',
        Uploaded_By: actorLabel,
        Created_At: now,
        Updated_At: now,
        Is_Deleted: 'FALSE'
      });
      if (bCatNew === 'BIKE_REGISTRATION') {
        var bTarget = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', entity.entityId);
        if (bTarget && bTarget._rowIndex) {
          var upd = { MulkiyaFileID: cand.fileId, Mulkiya_Drive_File_ID: cand.fileId, UpdatedAt: now };
          if (expFromName) { upd.MulkiyaExpiry = expFromName; upd.Mulkiya_Expiry_Date = expFromName; }
          updateRowObj_(FLEDX_SHEETS.BIKES, bTarget._rowIndex, upd);
        }
      }
      usedFileIds[cand.fileId] = true;
      registerDriveFileIfMissingGas_(cand, { fileType: bCatNew, relatedRecordId: newBDocId, relatedBikeId: entity.entityId, bikeNumber: entity.bikeNumber || entity.entityName, uploadedBy: actorLabel });
      importedItems.push({ scope: 'BIKE', docId: newBDocId, entityId: entity.entityId, category: bCatNew, fileName: cand.fileName, matchReason: entity.matchReason });
    }
  }

  if (linkedItems.length > 0 || importedItems.length > 0) {
    try { runDocAlertsScanGas_(); } catch (aErr) {}
    bumpSyncVersionSafe_('Rider_Documents', 'syncDriveDocuments');
    bumpSyncVersionSafe_('Bike_Documents', 'syncDriveDocuments');
    bumpSyncVersionSafe_('Documents', 'syncDriveDocuments');
  }

  return {
    scannedFilesCount: hideUnmatched ? (linkedItems.length + importedItems.length) : candidates.length,
    linkedCount: linkedItems.length,
    importedCount: importedItems.length,
    unmatchedCount: hideUnmatched ? 0 : unmatchedFiles.length,
    linkedItems: linkedItems,
    importedItems: importedItems,
    unmatchedFiles: hideUnmatched ? [] : unmatchedFiles
  };
}

function autoLinkSingleDocRowFromDrive_(sheetName, rowIndex) {
  try {
    if (sheetName !== FLEDX_SHEETS.RIDER_DOCUMENTS && sheetName !== FLEDX_SHEETS.BIKE_DOCUMENTS) return false;
    var rows = getAllRows_(sheetName);
    var target = null;
    for (var i = 0; i < rows.length; i++) {
      if (rows[i]._rowIndex === rowIndex) { target = rows[i]; break; }
    }
    if (!target || !isDocRowActiveGas_(target)) return false;
    var existingFid = String(target.Drive_File_ID || target.File_ID || '').trim();
    if (existingFid) return false;

    var isRider = sheetName === FLEDX_SHEETS.RIDER_DOCUMENTS;
    var candidates = collectDriveDocumentCandidatesGas_({ scopeHint: isRider ? 'RIDER' : 'BIKE' });
    var used = collectLinkedDocFileIdsGas_();
    var match = findBestDriveFileForRecordGas_({
      scope: isRider ? 'RIDER' : 'BIKE',
      entityId: String((isRider ? target.Rider_ID : target.Bike_ID) || '').trim(),
      entityName: isRider ? String(target.Rider_Name || '').trim() : '',
      bikeNumber: isRider ? '' : String(target.Bike_Number || '').trim(),
      permitNumber: String(target.Permit_Number || '').trim(),
      documentNumber: String(target.Document_Number || '').trim(),
      category: String(target.Document_Category || target.Document_Type || '').trim(),
      candidates: candidates,
      usedFileIds: used
    });
    if (!match) return false;

    var now = nowDubai_();
    var docId = String(target.Document_ID || '').trim() || generateId_(isRider ? 'RDOC' : 'BDOC');
    updateRowObj_(sheetName, rowIndex, {
      Document_ID: docId,
      File_ID: match.candidate.fileId,
      Drive_File_ID: match.candidate.fileId,
      File_URL: match.candidate.fileUrl || '',
      File_Name: String(target.File_Name || match.candidate.fileName || ''),
      Mime_Type: String(target.Mime_Type || match.candidate.mimeType || ''),
      Updated_At: now
    });
    registerDriveFileIfMissingGas_(match.candidate, {
      fileType: String(target.Document_Category || (isRider ? 'RIDER_PERMIT' : 'BIKE_PERMIT')),
      relatedRecordId: docId,
      relatedRiderId: isRider ? String(target.Rider_ID || '') : '',
      relatedBikeId: isRider ? '' : String(target.Bike_ID || ''),
      bikeNumber: isRider ? '' : String(target.Bike_Number || ''),
      uploadedBy: 'SHEET_ON_EDIT_AUTO_LINK'
    });
    bumpSyncVersionSafe_(sheetName, 'autoLinkSingleDocRowFromDrive');
    return true;
  } catch (e) {
    return false;
  }
}

function handleSyncDriveDocuments_(payload) {
  var adminCtx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var actor = String(adminCtx.admin.AdminEmail || adminCtx.admin.AdminID || 'ADMIN');
  var summary = syncDriveDocumentsCore_({
    actorLabel: actor,
    scope: String(payload.scope || 'ALL').trim().toUpperCase(),
    hideUnmatched: false
  });
  var msg = 'Drive sync complete: ' + summary.linkedCount + ' linked, ' + summary.importedCount + ' imported' +
    (summary.unmatchedCount > 0 ? ' (' + summary.unmatchedCount + ' unmatched).' : '.');
  return jsonOk_(msg, summary);
}

function handleMechanicSyncBikeDriveDocuments_(payload) {
  var actor = requireAnyMechanicOrAdmin_(payload).label;
  var summary = syncDriveDocumentsCore_({
    actorLabel: actor,
    scope: 'BIKE',
    hideUnmatched: true
  });
  var msg = 'Bike Drive sync complete: ' + summary.linkedCount + ' linked, ' + summary.importedCount + ' imported.';
  return jsonOk_(msg, summary);
}

function handleRiderSyncMyDriveDocuments_(payload) {
  var riderCtx = requireRiderSession_(payload);
  var riderId = String(riderCtx.rider.RiderID || '').trim().toUpperCase();
  var activeBike = getActiveBikeForRider_(riderId);
  var activeBikeId = activeBike ? String(activeBike.BikeID || '').trim().toUpperCase() : '';
  var summary = syncDriveDocumentsCore_({
    actorLabel: 'RIDER:' + riderId,
    scope: 'ALL',
    onlyRiderId: riderId,
    onlyBikeId: activeBikeId,
    hideUnmatched: true
  });
  var msg = (summary.linkedCount > 0 || summary.importedCount > 0)
    ? ('Your Drive sync complete: ' + summary.linkedCount + ' linked, ' + summary.importedCount + ' imported.')
    : 'No new matching Drive files found for your Rider ID or assigned Bike.';
  return jsonOk_(msg, summary);
}
