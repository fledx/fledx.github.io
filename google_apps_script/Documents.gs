/**
 * FLEDX DELIVERY SERVICE — Private Document Upload & Secure Retrieval
 */

function normalizeDocTypeGas_(raw) {
  var t = String(raw || '').trim().toUpperCase().replace(/\s+/g, '_');
  if (t === 'DRIVING_LICENSE' || t === 'DRIVING_LICENCE' || t === 'LICENSE' || t === 'LICENCE') {
    return 'DRIVING_LICENCE';
  }
  if (t === 'EMIRATESID') return 'EMIRATES_ID';
  return t || 'OTHER';
}

function handleUploadDocument_(payload) {
  var ctx = requireRiderSession_(payload);
  var docType = normalizeDocTypeGas_(payload.DocumentType);
  var fileName = String(payload.FileName || 'document.jpg').trim();
  var mimeType = inferMimeType_(payload.MimeType, fileName);
  var base64Data = String(payload.Base64Data || '').trim();
  var expiryDate = String(payload.ExpiryDate || '').trim();

  if (['EMIRATES_ID', 'DRIVING_LICENCE'].indexOf(docType) === -1) {
    return jsonErr_('Riders may only upload EMIRATES_ID or DRIVING_LICENCE.');
  }
  if (!base64Data) {
    return jsonErr_('File payload is required.');
  }

  var now = nowDubai_();
  var docId = generateId_('DOC');
  var uploaded = savePrivateDriveFileWithMeta_(
    PROP_KEYS.DOCS_FOLDER_ID,
    ctx.rider.RiderID,
    ctx.rider.RiderID + '_' + docType + '_' + fileName,
    mimeType,
    base64Data,
    {
      fileType: docType,
      relatedRecordId: docId,
      relatedRiderId: ctx.rider.RiderID,
      uploadedBy: ctx.rider.RiderID,
      documentStatus: 'PENDING'
    }
  );

  appendRowObj_(FLEDX_SHEETS.DOCUMENTS, {
    DocumentID: docId,
    RiderID: ctx.rider.RiderID,
    BikeID: '',
    DocumentType: docType,
    DriveFileID: uploaded.fileId,
    File_ID: uploaded.fileId,
    Drive_View_Link: uploaded.driveViewLink,
    Drive_Download_Link: uploaded.driveDownloadLink,
    FileName: fileName,
    UploadDate: now,
    ExpiryDate: expiryDate,
    ReviewStatus: 'PENDING',
    Document_Status: 'PENDING',
    IsReplaced: 'FALSE',
    PreviousDocumentID: '',
    ReplacedByDocID: '',
    ReplacedBy: '',
    ReplacedAt: '',
    AdminRemarks: '',
    ReviewedBy: '',
    ReviewedAt: ''
  });

  logActivity_('RIDER', ctx.rider.RiderID, 'DOCUMENT_UPLOAD', 'Uploaded ' + docType + ' (' + docId + ').');
  bumpSyncVersionSafe_('Documents', 'uploadDocument');
  return jsonOk_('Document uploaded securely and queued for Admin review.', {
    DocumentID: docId,
    DocumentType: docType,
    DriveFileID: uploaded.fileId,
    File_ID: uploaded.fileId,
    Drive_View_Link: uploaded.driveViewLink,
    ReviewStatus: 'PENDING'
  });
}

function handleGetMyDocuments_(payload) {
  var ctx = requireRiderSession_(payload);
  var rid = String(ctx.rider.RiderID || '').trim().toUpperCase();
  var docs = getAllRows_(FLEDX_SHEETS.DOCUMENTS).filter(function (d) {
    var rowRid = String(d.RiderID || '').trim().toUpperCase();
    var rowType = normalizeDocTypeGas_(d.DocumentType);
    var isDeleted = String(d.Is_Deleted || '').trim().toUpperCase() === 'TRUE';
    var isReplaced = String(d.IsReplaced || '').trim().toUpperCase() === 'TRUE';
    return rowRid === rid && rowType !== 'MULKIYA' && !isDeleted && !isReplaced;
  }).map(function (d) {
    var copy = {};
    for (var k in d) {
      if (Object.prototype.hasOwnProperty.call(d, k)) copy[k] = d[k];
    }
    var fid = String(d.DriveFileID || d.DRIVE_FILE_ID || d.File_ID || d.FileID || '').trim();
    copy.RiderID = String(d.RiderID || '').trim().toUpperCase();
    copy.DocumentType = normalizeDocTypeGas_(d.DocumentType);
    copy.DriveFileID = fid;
    copy.File_ID = fid;
    copy.ReviewStatus = String(d.ReviewStatus || d.Document_Status || d.Status || 'PENDING').trim().toUpperCase();
    copy.UploadDate = formatDubaiStrGas_(d.UploadDate || d.UploadedAt || '');
    copy.ExpiryDate = d.ExpiryDate ? String(d.ExpiryDate).slice(0, 10) : '';
    return copy;
  }).reverse();
  return jsonOk_('Documents loaded.', docs);
}

function extractDriveIdFromStringGas_(raw) {
  var s = String(raw || '').trim();
  if (!s) return '';
  var m = s.match(/[?&]id=([a-zA-Z0-9_-]{15,})/) || s.match(/\/d\/([a-zA-Z0-9_-]{15,})/);
  return m ? m[1] : s;
}

function idMatchesAnyGas_(candidate, a, b) {
  var c = String(candidate || '').trim();
  if (!c) return false;
  return c === a || c === b;
}

function handleGetDocumentSecurely_(payload) {
  var sess = getSession_(payload && payload.token);
  if (!sess) return jsonErr_('UNAUTHORIZED: Please sign in again to view this document.');
  var lookupId = extractDriveIdFromStringGas_(
    (payload && (payload.DocumentID || payload.FileID || payload.fileId || payload.DriveFileID)) || ''
  );
  if (!lookupId) return jsonErr_('Document ID or File ID is required.');

  var docs = getAllRows_(FLEDX_SHEETS.DOCUMENTS);
  var matchedDocs = [];
  for (var i = 0; i < docs.length; i++) {
    var d = docs[i];
    if (String(d.Is_Deleted || '').trim().toUpperCase() === 'TRUE') continue;
    var docId = String(d.DocumentID || '').trim();
    var dfid = extractDriveIdFromStringGas_(d.DriveFileID || d.DRIVE_FILE_ID || '');
    var fid = extractDriveIdFromStringGas_(d.File_ID || d.FileID || '');
    if (docId === lookupId || dfid === lookupId || fid === lookupId) {
      matchedDocs.push(d);
    }
  }
  // Prefer non-replaced latest row
  var doc = null;
  for (var mi = matchedDocs.length - 1; mi >= 0; mi--) {
    if (String(matchedDocs[mi].IsReplaced || '').trim().toUpperCase() !== 'TRUE') {
      doc = matchedDocs[mi];
      break;
    }
  }
  if (!doc && matchedDocs.length > 0) doc = matchedDocs[matchedDocs.length - 1];

  var driveFileId = doc ? extractDriveIdFromStringGas_(doc.DriveFileID || doc.DRIVE_FILE_ID || doc.File_ID || doc.FileID || '') : '';
  var fileName = doc ? String(doc.FileName || '').trim() : '';
  var uploadDate = doc ? formatDubaiStrGas_(doc.UploadDate || '') : '';
  var resolvedDocId = doc ? String(doc.DocumentID || lookupId) : lookupId;
  var relatedRiderId = doc ? String(doc.RiderID || '').trim().toUpperCase() : '';
  var relatedBikeId = doc ? String(doc.BikeID || '').trim().toUpperCase() : '';
  var docType = doc ? normalizeDocTypeGas_(doc.DocumentType) : '';

  // Also consult Drive_Files registry if driveFileId is missing or local FILE-* ID was used
  if (!driveFileId || /^FILE-/i.test(driveFileId)) {
    try {
      var regRows = getAllRows_(FLEDX_SHEETS.DRIVE_FILES);
      for (var rg = 0; rg < regRows.length; rg++) {
        var rRow = regRows[rg];
        var rFid = String(rRow.File_ID || '').trim();
        var rDfid = extractDriveIdFromStringGas_(rRow.Drive_File_ID || rRow.DRIVE_FILE_ID || '');
        if (idMatchesAnyGas_(rFid, lookupId, driveFileId) || idMatchesAnyGas_(rDfid, lookupId, driveFileId)) {
          if (rDfid && !/^FILE-/i.test(rDfid)) {
            driveFileId = rDfid;
          } else if (!driveFileId && rFid) {
            driveFileId = rFid;
          }
          fileName = fileName || String(rRow.File_Name || rRow.FILE_NAME || '').trim();
          uploadDate = uploadDate || formatDubaiStrGas_(rRow.Uploaded_At || rRow.UPLOAD_DATE || '');
          relatedRiderId = relatedRiderId || String(rRow.Related_Rider_ID || rRow.RIDER_ID || '').trim().toUpperCase();
          relatedBikeId = relatedBikeId || String(rRow.Related_Bike_ID || rRow.BIKE_NUMBER || '').trim().toUpperCase();
          docType = docType || normalizeDocTypeGas_(rRow.File_Type || rRow.FILE_TYPE || '');
          break;
        }
      }
    } catch (e) {}
  }

  // Also consult Rider_Documents & Bike_Documents so Admin-uploaded permits and Mulkiya resolve cleanly
  var riderDocRowMatch = null;
  var bikeDocRowMatch = null;
  try {
    var rDocRows = getAllRows_(FLEDX_SHEETS.RIDER_DOCUMENTS);
    for (var rdi = 0; rdi < rDocRows.length; rdi++) {
      var rdr = rDocRows[rdi];
      if (String(rdr.Is_Deleted || '').trim().toUpperCase() === 'TRUE') continue;
      if (
        String(rdr.Document_ID || '').trim() === lookupId ||
        idMatchesAnyGas_(extractDriveIdFromStringGas_(rdr.Drive_File_ID || ''), lookupId, driveFileId) ||
        idMatchesAnyGas_(extractDriveIdFromStringGas_(rdr.File_ID || ''), lookupId, driveFileId)
      ) {
        riderDocRowMatch = rdr;
        var rdDfid = extractDriveIdFromStringGas_(rdr.Drive_File_ID || rdr.File_ID || '');
        if ((!driveFileId || /^FILE-/i.test(driveFileId)) && rdDfid) driveFileId = rdDfid;
        fileName = fileName || String(rdr.File_Name || '').trim();
        uploadDate = uploadDate || formatDubaiStrGas_(rdr.Created_At || '');
        relatedRiderId = relatedRiderId || String(rdr.Rider_ID || '').trim().toUpperCase();
        resolvedDocId = String(rdr.Document_ID || resolvedDocId);
        break;
      }
    }
  } catch (e) {}
  try {
    var bDocRows = getAllRows_(FLEDX_SHEETS.BIKE_DOCUMENTS);
    for (var bdi = 0; bdi < bDocRows.length; bdi++) {
      var bdr = bDocRows[bdi];
      if (String(bdr.Is_Deleted || '').trim().toUpperCase() === 'TRUE') continue;
      if (
        String(bdr.Document_ID || '').trim() === lookupId ||
        idMatchesAnyGas_(extractDriveIdFromStringGas_(bdr.Drive_File_ID || ''), lookupId, driveFileId) ||
        idMatchesAnyGas_(extractDriveIdFromStringGas_(bdr.File_ID || ''), lookupId, driveFileId)
      ) {
        bikeDocRowMatch = bdr;
        var bdDfid = extractDriveIdFromStringGas_(bdr.Drive_File_ID || bdr.File_ID || '');
        if ((!driveFileId || /^FILE-/i.test(driveFileId)) && bdDfid) driveFileId = bdDfid;
        fileName = fileName || String(bdr.File_Name || '').trim();
        uploadDate = uploadDate || formatDubaiStrGas_(bdr.Created_At || '');
        relatedBikeId = relatedBikeId || String(bdr.Bike_ID || '').trim().toUpperCase();
        resolvedDocId = String(bdr.Document_ID || resolvedDocId);
        break;
      }
    }
  } catch (e) {}

  if (!driveFileId) {
    driveFileId = lookupId;
  }

  var allowed = false;
  if (sess.type === 'ADMIN') {
    allowed = true;
  } else if (sess.type === 'RIDER') {
    var rid = String(sess.subjectId || '').trim().toUpperCase();
    var activeBike = getActiveBikeForRider_(rid);
    var activeBikeId = activeBike ? String(activeBike.BikeID || '').trim().toUpperCase() : '';
    var activeBikePlate = activeBike ? normPlateKeyGas_(activeBike.RegistrationNumber) : '';
    if (riderDocRowMatch) {
      allowed = String(riderDocRowMatch.Rider_ID || '').trim().toUpperCase() === rid;
    }
    if (!allowed && bikeDocRowMatch && activeBike) {
      var bdBid = String(bikeDocRowMatch.Bike_ID || '').trim().toUpperCase();
      var bdPlate = normPlateKeyGas_(bikeDocRowMatch.Bike_Number || bikeDocRowMatch.RegistrationNumber);
      allowed = Boolean((activeBikeId && bdBid === activeBikeId) || (activeBikePlate && bdPlate === activeBikePlate));
    }
    if (!allowed && relatedRiderId && relatedRiderId === rid) {
      allowed = docType !== 'MULKIYA' || Boolean(activeBikeId && activeBikeId === relatedBikeId);
    }
    if (!allowed && docType === 'MULKIYA' && activeBikeId && relatedBikeId === activeBikeId) {
      allowed = true;
    }
    if (!allowed) {
      var riderRow = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', rid);
      if (riderRow && idMatchesAnyGas_(riderRow.ProfilePhotoFileID, lookupId, driveFileId)) {
        allowed = true;
      }
    }
    if (!allowed && activeBike) {
      if (idMatchesAnyGas_(activeBike.MulkiyaFileID, lookupId, driveFileId) || idMatchesAnyGas_(activeBike.Mulkiya_Drive_File_ID, lookupId, driveFileId)) {
        allowed = true;
      }
    }
    if (!allowed && activeBikeId) {
      var bRow = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', activeBikeId);
      if (bRow && (idMatchesAnyGas_(bRow.MulkiyaFileID, lookupId, driveFileId) || idMatchesAnyGas_(bRow.Mulkiya_Drive_File_ID, lookupId, driveFileId))) {
        allowed = true;
      }
    }
    if (!allowed) {
      // Check matching Documents & Drive_Files rows owned by rider
      for (var md = 0; md < matchedDocs.length; md++) {
        if (String(matchedDocs[md].RiderID || '').trim().toUpperCase() === rid && normalizeDocTypeGas_(matchedDocs[md].DocumentType) !== 'MULKIYA') {
          allowed = true;
          break;
        }
      }
    }
    if (!allowed) {
      var oils = getAllRows_(FLEDX_SHEETS.OIL_CHANGE);
      for (var o = 0; o < oils.length; o++) {
        if (String(oils[o].Rider_ID || oils[o].RiderID || '').trim().toUpperCase() === rid &&
            (idMatchesAnyGas_(oils[o].Invoice_Drive_File_ID, lookupId, driveFileId) ||
             idMatchesAnyGas_(oils[o].DRIVE_FILE_ID, lookupId, driveFileId) ||
             String(oils[o].Attached_Files_JSON || '').indexOf(driveFileId) !== -1 ||
             String(oils[o].Attached_Files_JSON || '').indexOf(lookupId) !== -1)) {
          allowed = true;
          break;
        }
      }
    }
    if (!allowed) {
      var fps = getAllRows_(FLEDX_SHEETS.FINE_PAYMENTS);
      for (var fp = 0; fp < fps.length; fp++) {
        if (String(fps[fp].Rider_ID || '').trim().toUpperCase() === rid &&
            (idMatchesAnyGas_(fps[fp].Receipt_File_ID, lookupId, driveFileId) ||
             idMatchesAnyGas_(fps[fp].Receipt_Drive_File_ID, lookupId, driveFileId))) {
          allowed = true;
          break;
        }
      }
    }
    if (!allowed) {
      try {
        var fds = getAllRows_(FLEDX_SHEETS.FINE_DISPUTES);
        for (var fd = 0; fd < fds.length; fd++) {
          var fdSup = String(fds[fd].Supporting_Photo_FileIDs || '');
          if (String(fds[fd].Rider_ID || '').trim().toUpperCase() === rid &&
              (fdSup.indexOf(driveFileId) !== -1 || fdSup.indexOf(lookupId) !== -1)) {
            allowed = true;
            break;
          }
        }
      } catch (e) {}
    }
    if (!allowed) {
      try {
        var prs = getAllRows_(FLEDX_SHEETS.RIDER_PART_REQUESTS);
        for (var pr = 0; pr < prs.length; pr++) {
          if (String(prs[pr].Rider_ID || '').trim().toUpperCase() === rid &&
              idMatchesAnyGas_(prs[pr].Photo_File_ID, lookupId, driveFileId)) {
            allowed = true;
            break;
          }
        }
      } catch (e) {}
    }
    if (!allowed) {
      try {
        var rrs = getAllRows_(FLEDX_SHEETS.REPAIR_REQUESTS);
        for (var rr = 0; rr < rrs.length; rr++) {
          if (String(rrs[rr].Rider_ID || '').trim().toUpperCase() === rid &&
              idMatchesAnyGas_(rrs[rr].Photo_File_ID, lookupId, driveFileId)) {
            allowed = true;
            break;
          }
        }
      } catch (e) {}
    }
    if (!allowed) {
      try {
        var cms = getAllRows_(FLEDX_SHEETS.CHAT_MESSAGES);
        for (var cm = 0; cm < cms.length; cm++) {
          if (String(cms[cm].RiderID || '').trim().toUpperCase() === rid &&
              idMatchesAnyGas_(cms[cm].AttachmentFileID, lookupId, driveFileId)) {
            allowed = true;
            break;
          }
        }
      } catch (e) {}
    }
    if (!allowed) {
      return jsonErr_('FORBIDDEN: You do not have permission to view this document.');
    }
  } else if (sess.type === 'MECHANIC' || sess.type === 'OIL_MECHANIC') {
    var mid = String(sess.subjectId || '').trim().toUpperCase();
    var mOils = getAllRows_(FLEDX_SHEETS.OIL_CHANGE);
    for (var mo = 0; mo < mOils.length; mo++) {
      var oRow = mOils[mo];
      if (String(oRow.Mechanic_ID || '').trim().toUpperCase() === mid) {
        if (idMatchesAnyGas_(oRow.Invoice_Drive_File_ID, lookupId, driveFileId) ||
            idMatchesAnyGas_(oRow.DRIVE_FILE_ID, lookupId, driveFileId) ||
            String(oRow.Attached_Files_JSON || '').indexOf(driveFileId) !== -1 ||
            String(oRow.Attached_Files_JSON || '').indexOf(lookupId) !== -1) {
          allowed = true;
          break;
        }
        var oBikeId = String(oRow.Bike_ID || '').trim().toUpperCase();
        if (oBikeId && relatedBikeId === oBikeId && docType === 'MULKIYA') {
          allowed = true;
          break;
        }
        if (oBikeId) {
          var mb = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', oBikeId);
          if (mb && (idMatchesAnyGas_(mb.MulkiyaFileID, lookupId, driveFileId) || idMatchesAnyGas_(mb.Mulkiya_Drive_File_ID, lookupId, driveFileId))) {
            allowed = true;
            break;
          }
        }
      }
    }
    if (!allowed) {
      var mJobs = getAllRows_(FLEDX_SHEETS.MECHANIC_JOBS);
      for (var mj = 0; mj < mJobs.length; mj++) {
        if (String(mJobs[mj].MechanicID || '').trim().toUpperCase() === mid) {
          if (String(mJobs[mj].PhotoFileIDs || '').indexOf(driveFileId) !== -1 ||
              String(mJobs[mj].PhotoFileIDs || '').indexOf(lookupId) !== -1) {
            allowed = true;
            break;
          }
          var jBikeId = String(mJobs[mj].BikeID || '').trim().toUpperCase();
          if (jBikeId && relatedBikeId === jBikeId && docType === 'MULKIYA') {
            allowed = true;
            break;
          }
        }
      }
    }
    if (!allowed && bikeDocRowMatch) {
      allowed = true;
    }
    if (!allowed) {
      return jsonErr_('FORBIDDEN: This document is not linked to your assigned jobs.');
    }
  } else {
    return jsonErr_('UNAUTHORIZED: Invalid session type.');
  }

  if (/^FILE-/i.test(driveFileId)) {
    return jsonErr_('This file ("' + driveFileId + '") was uploaded offline/locally and has not synced to Google Drive yet. Please re-upload it.');
  }

  try {
    var file = DriveApp.getFileById(driveFileId);
    if (!file || file.isTrashed()) {
      return jsonErr_('Document file is missing or deleted in Google Drive.');
    }
    var blob = file.getBlob();
    var resolvedFileName = fileName || file.getName();
    return jsonOk_('Document retrieved securely.', {
      DocumentID: resolvedDocId,
      FileID: driveFileId,
      DriveFileID: driveFileId,
      FileName: resolvedFileName,
      MimeType: inferMimeType_(blob.getContentType() || file.getMimeType(), resolvedFileName),
      UploadDate: uploadDate,
      Base64Data: Utilities.base64Encode(blob.getBytes())
    });
  } catch (err) {
    return jsonErr_('Unable to read protected file from Google Drive: ' + (err && err.message ? err.message : 'File not found or access denied.'));
  }
}

function handleBulkUploadDocuments_(payload) {
  return withLock_(function () {
    var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
    var files = Array.isArray(payload.files) ? payload.files : [];
    if (!files.length) return jsonErr_('No files provided for bulk document upload.');

    var riders = getAllRows_(FLEDX_SHEETS.RIDERS);
    var bikes = getAllRows_(FLEDX_SHEETS.BIKES);
    var now = nowDubai_();
    var uploadedCount = 0;
    var results = [];

    for (var i = 0; i < files.length; i++) {
      var f = files[i] || {};
      var fileName = String(f.fileName || f.FileName || ('doc_' + (i + 1))).trim();
      var mimeType = String(f.mimeType || f.MimeType || 'application/octet-stream');
      var b64 = String(f.base64 || f.Base64Data || '');
      if (b64.indexOf(',') !== -1) b64 = b64.split(',')[1];
      if (!b64) {
        results.push({ FileName: fileName, matchedTo: '', status: 'SKIPPED_EMPTY' });
        continue;
      }

      var upperName = fileName.toUpperCase();
      var matchedRider = null;
      var matchedBike = null;
      if (f.RiderID) {
        matchedRider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', String(f.RiderID).trim());
      } else if (!f.BikeID) {
        for (var r = 0; r < riders.length; r++) {
          var rid = String(riders[r].RiderID || '').trim().toUpperCase();
          if (rid && upperName.indexOf(rid) !== -1) { matchedRider = riders[r]; break; }
        }
      }
      if (f.BikeID) {
        matchedBike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', String(f.BikeID).trim());
      } else if (!matchedRider) {
        for (var b = 0; b < bikes.length; b++) {
          var bid = String(bikes[b].BikeID || '').trim().toUpperCase();
          var reg = String(bikes[b].RegistrationNumber || '').replace(/[^A-Z0-9]/gi, '').toUpperCase();
          if ((bid && upperName.indexOf(bid) !== -1) || (reg && reg.length >= 3 && upperName.replace(/[^A-Z0-9]/gi, '').indexOf(reg) !== -1)) {
            matchedBike = bikes[b];
            break;
          }
        }
      }

      var docType = normalizeDocTypeGas_(f.DocumentType || (matchedBike ? 'MULKIYA' : 'OTHER'));
      var expiryDate = String(f.ExpiryDate || f.expiryDate || '').trim();
      var remarks = String(f.AdminRemarks || f.remarks || 'Uploaded by Admin').trim();
      var resolvedMime = inferMimeType_(mimeType, fileName);
      var folderKey = docType === 'MULKIYA' ? PROP_KEYS.MULKIYA_FOLDER_ID : PROP_KEYS.DOCS_FOLDER_ID;
      var matchedRiderId = matchedRider ? String(matchedRider.RiderID).trim().toUpperCase() : '';
      var matchedBikeId = matchedBike ? String(matchedBike.BikeID).trim().toUpperCase() : '';
      var ownerId = matchedRiderId || matchedBikeId || 'UNMATCHED';
      var newDocId = generateId_('DOC');
      var uploaded = savePrivateDriveFileWithMeta_(
        folderKey,
        ownerId,
        ownerId + '_' + docType + '_' + fileName,
        resolvedMime,
        b64,
        {
          fileType: docType,
          relatedRecordId: newDocId,
          relatedRiderId: matchedRiderId,
          relatedBikeId: matchedBikeId,
          uploadedBy: String(ctx.admin.AdminEmail),
          documentStatus: 'ACTIVE'
        }
      );

      var prevDocId = '';
      if (docType === 'MULKIYA' && matchedBikeId) {
        var existingDocs = getAllRows_(FLEDX_SHEETS.DOCUMENTS);
        for (var ed = 0; ed < existingDocs.length; ed++) {
          var eRow = existingDocs[ed];
          if (
            String(eRow.BikeID || '').trim().toUpperCase() === matchedBikeId &&
            normalizeDocTypeGas_(eRow.DocumentType) === 'MULKIYA' &&
            String(eRow.IsReplaced || '').trim().toUpperCase() !== 'TRUE'
          ) {
            if (!prevDocId) prevDocId = String(eRow.DocumentID || '');
            updateRowObj_(FLEDX_SHEETS.DOCUMENTS, eRow._rowIndex, {
              IsReplaced: 'TRUE',
              Document_Status: 'REPLACED',
              ReplacedAt: now,
              ReplacedBy: String(ctx.admin.AdminEmail),
              ReplacedByDocID: newDocId
            });
          }
        }
      }

      appendRowObj_(FLEDX_SHEETS.DOCUMENTS, {
        DocumentID: newDocId,
        RiderID: matchedRiderId,
        BikeID: matchedBikeId,
        DocumentType: docType,
        DriveFileID: uploaded.fileId,
        File_ID: uploaded.fileId,
        Drive_View_Link: uploaded.driveViewLink,
        Drive_Download_Link: uploaded.driveDownloadLink,
        FileName: fileName,
        UploadDate: now,
        ExpiryDate: expiryDate,
        ReviewStatus: 'APPROVED',
        Document_Status: 'ACTIVE',
        IsReplaced: 'FALSE',
        PreviousDocumentID: prevDocId,
        ReplacedByDocID: '',
        ReplacedBy: '',
        ReplacedAt: '',
        AdminRemarks: remarks,
        ReviewedBy: String(ctx.admin.AdminEmail),
        ReviewedAt: now
      });

      if (docType === 'MULKIYA' && matchedBike) {
        var nextExpiry = expiryDate || String(matchedBike.MulkiyaExpiry || '');
        var mInfo = computeMulkiyaInfo_(nextExpiry, uploaded.fileId);
        updateRowObj_(FLEDX_SHEETS.BIKES, matchedBike._rowIndex, {
          MulkiyaFileID: uploaded.fileId,
          MulkiyaExpiry: nextExpiry,
          Mulkiya_Expiry_Date: mInfo.Mulkiya_Expiry_Date,
          Mulkiya_Status: mInfo.Mulkiya_Status,
          Days_To_Expiry: mInfo.Days_To_Expiry === null ? '' : mInfo.Days_To_Expiry,
          Mulkiya_Drive_File_ID: uploaded.fileId,
          Mulkiya_View_Link: uploaded.driveViewLink,
          UpdatedAt: now,
          Last_Updated_At: now
        });
      }
      if (matchedRiderId) {
        createNotification_(matchedRiderId, 'New Document Uploaded', 'Admin uploaded ' + docType + ' (' + fileName + ') to your profile.', 'DOCUMENT_APPROVED');
      }

      uploadedCount++;
      results.push({ FileName: fileName, DocumentID: newDocId, DriveFileID: uploaded.fileId, matchedTo: ownerId, status: 'UPLOADED' });
    }

    logActivity_('ADMIN', ctx.admin.AdminEmail, 'BULK_UPLOAD_DOCS', 'Uploaded ' + uploadedCount + ' document(s) to private Google Drive.');
    bumpSyncVersionSafe_('Documents', 'bulkUploadDocuments');
    return jsonOk_('Uploaded ' + uploadedCount + ' document(s) to private Google Drive.', {
      uploadedCount: uploadedCount,
      results: results
    });
  });
}

function handleSyncPendingDriveFiles_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return jsonOk_('All Apps Script uploads save directly to private Google Drive.', {
    syncedCount: 0,
    remainingPending: 0,
    errors: []
  });
}

