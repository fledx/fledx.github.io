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
  if (payload.Base64Data) {
    fileName = fileName || (riderId + '_' + category + '.pdf');
    var up = savePrivateDriveFileWithMeta_(
      docFolderPropKeyGas_('RIDER', category),
      riderId,
      riderId + '_' + category + '_' + fileName,
      inferMimeType_(payload.Mime_Type, fileName),
      String(payload.Base64Data),
      { fileType: category, relatedRecordId: docId, relatedRiderId: riderId, uploadedBy: actorLabel }
    );
    fileId = up.fileId;
    driveFileId = up.fileId;
    fileUrl = up.driveViewLink || '';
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
    Mime_Type: String(payload.Mime_Type || ''),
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
  return jsonOk_('Rider document saved.', rec);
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
  if (payload.Base64Data) {
    fileName = fileName || (bikeNum + '_' + category + '.pdf');
    var up = savePrivateDriveFileWithMeta_(
      docFolderPropKeyGas_('BIKE', category),
      bikeId,
      bikeNum + '_' + category + '_' + fileName,
      inferMimeType_(payload.Mime_Type, fileName),
      String(payload.Base64Data),
      { fileType: category, relatedRecordId: docId, relatedBikeId: bikeId, uploadedBy: actorLabel }
    );
    fileId = up.fileId;
    driveFileId = up.fileId;
    fileUrl = up.driveViewLink || '';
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
    Mime_Type: String(payload.Mime_Type || ''),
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
  return jsonOk_('Bike document saved.', rec);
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
