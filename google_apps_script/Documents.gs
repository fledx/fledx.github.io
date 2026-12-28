/**
 * FLEDX DELIVERY SERVICE — Private Document Upload & Secure Retrieval
 */

function handleUploadDocument_(payload) {
  var ctx = requireRiderSession_(payload);
  var docType = String(payload.DocumentType || '').trim().toUpperCase();
  var fileName = String(payload.FileName || 'document.jpg').trim();
  var mimeType = String(payload.MimeType || '').trim();
  var base64Data = String(payload.Base64Data || '').trim();
  var expiryDate = String(payload.ExpiryDate || '').trim();

  if (['EMIRATES_ID', 'DRIVING_LICENCE'].indexOf(docType) === -1) {
    return jsonErr_('Riders may only upload EMIRATES_ID or DRIVING_LICENCE.');
  }
  if (!base64Data || !mimeType) {
    return jsonErr_('File payload and MIME type are required.');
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
  return jsonOk_('Document uploaded securely and queued for Admin review.', {
    DocumentID: docId,
    File_ID: uploaded.fileId,
    Drive_View_Link: uploaded.driveViewLink,
    ReviewStatus: 'PENDING'
  });
}

function handleGetMyDocuments_(payload) {
  var ctx = requireRiderSession_(payload);
  var docs = getAllRows_(FLEDX_SHEETS.DOCUMENTS).filter(function (d) {
    return d.RiderID === ctx.rider.RiderID && d.DocumentType !== 'MULKIYA' && String(d.IsReplaced || '').toUpperCase() !== 'TRUE';
  }).reverse();
  return jsonOk_('Documents loaded.', docs);
}

function handleGetDocumentSecurely_(payload) {
  var sess = getSession_(payload && payload.token);
  if (!sess) return jsonErr_('UNAUTHORIZED: Please sign in again to view this document.');
  var lookupId = String(
    (payload && (payload.DocumentID || payload.FileID || payload.fileId || payload.DriveFileID)) || ''
  ).trim();
  if (!lookupId) return jsonErr_('Document ID or File ID is required.');

  var docs = getAllRows_(FLEDX_SHEETS.DOCUMENTS);
  var doc = null;
  for (var i = 0; i < docs.length; i++) {
    var d = docs[i];
    if (
      String(d.DocumentID || '').trim() === lookupId ||
      String(d.DriveFileID || '').trim() === lookupId ||
      String(d.File_ID || '').trim() === lookupId
    ) {
      doc = d;
      break;
    }
  }

  var driveFileId = doc ? String(doc.DriveFileID || doc.File_ID || '').trim() : '';
  var fileName = doc ? String(doc.FileName || '').trim() : '';
  var uploadDate = doc ? String(doc.UploadDate || '').trim() : '';
  var resolvedDocId = doc ? String(doc.DocumentID || lookupId) : lookupId;
  var relatedRiderId = doc ? String(doc.RiderID || '').trim().toUpperCase() : '';
  var relatedBikeId = doc ? String(doc.BikeID || '').trim().toUpperCase() : '';
  var docType = doc ? String(doc.DocumentType || '').trim().toUpperCase() : '';
  var allowed = false;

  if (!driveFileId) {
    // Resolve from Drive_Files registry if not a Documents tab row
    try {
      var regRows = getAllRows_(FLEDX_SHEETS.DRIVE_FILES);
      for (var rg = 0; rg < regRows.length; rg++) {
        var rRow = regRows[rg];
        if (
          String(rRow.File_ID || '').trim() === lookupId ||
          String(rRow.Drive_File_ID || '').trim() === lookupId ||
          String(rRow.DRIVE_FILE_ID || '').trim() === lookupId
        ) {
          driveFileId = String(rRow.Drive_File_ID || rRow.DRIVE_FILE_ID || rRow.File_ID || '').trim();
          fileName = fileName || String(rRow.File_Name || rRow.FILE_NAME || '').trim();
          uploadDate = uploadDate || String(rRow.Uploaded_At || rRow.UPLOAD_DATE || '').trim();
          relatedRiderId = relatedRiderId || String(rRow.Related_Rider_ID || rRow.RIDER_ID || '').trim().toUpperCase();
          relatedBikeId = relatedBikeId || String(rRow.Related_Bike_ID || rRow.BIKE_NUMBER || '').trim().toUpperCase();
          docType = docType || String(rRow.File_Type || rRow.FILE_TYPE || '').trim().toUpperCase();
          break;
        }
      }
    } catch (e) {}
  }

  if (!driveFileId) {
    // Fallback: direct Drive file ID referenced in Bikes/Riders/Oil_Change/Fine_Payments/Fine_Disputes
    driveFileId = lookupId;
  }

  if (sess.type === 'ADMIN') {
    allowed = true;
  } else if (sess.type === 'RIDER') {
    var rid = String(sess.subjectId || '').trim().toUpperCase();
    var activeBike = getActiveBikeForRider_(rid);
    if (relatedRiderId && relatedRiderId === rid) {
      allowed = docType !== 'MULKIYA' || (activeBike && String(activeBike.BikeID || '').toUpperCase() === relatedBikeId);
    } else if (docType === 'MULKIYA' && activeBike && String(activeBike.BikeID || '').toUpperCase() === relatedBikeId) {
      allowed = true;
    } else {
      // Check rider profile photo, active bike mulkiya, oil change receipts, and fine payment receipts
      var riderRow = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', rid);
      if (riderRow && String(riderRow.ProfilePhotoFileID || '').trim() === driveFileId) {
        allowed = true;
      }
      if (!allowed && activeBike) {
        var bRow = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', activeBike.BikeID);
        if (bRow && (String(bRow.MulkiyaFileID || '').trim() === driveFileId || String(bRow.Mulkiya_Drive_File_ID || '').trim() === driveFileId)) {
          allowed = true;
        }
      }
      if (!allowed) {
        var oils = getAllRows_(FLEDX_SHEETS.OIL_CHANGE);
        for (var o = 0; o < oils.length; o++) {
          if (String(oils[o].Rider_ID || '').trim().toUpperCase() === rid &&
              (String(oils[o].Invoice_Drive_File_ID || '').trim() === driveFileId ||
               String(oils[o].DRIVE_FILE_ID || '').trim() === driveFileId ||
               String(oils[o].Attached_Files_JSON || '').indexOf(driveFileId) !== -1)) {
            allowed = true;
            break;
          }
        }
      }
      if (!allowed) {
        var fps = getAllRows_(FLEDX_SHEETS.FINE_PAYMENTS);
        for (var fp = 0; fp < fps.length; fp++) {
          if (String(fps[fp].Rider_ID || '').trim().toUpperCase() === rid &&
              (String(fps[fp].Receipt_File_ID || '').trim() === driveFileId ||
               String(fps[fp].Receipt_Drive_File_ID || '').trim() === driveFileId)) {
            allowed = true;
            break;
          }
        }
      }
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
        if (String(oRow.Invoice_Drive_File_ID || '').trim() === driveFileId ||
            String(oRow.DRIVE_FILE_ID || '').trim() === driveFileId ||
            String(oRow.Attached_Files_JSON || '').indexOf(driveFileId) !== -1) {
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
          if (mb && (String(mb.MulkiyaFileID || '').trim() === driveFileId || String(mb.Mulkiya_Drive_File_ID || '').trim() === driveFileId)) {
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
          if (String(mJobs[mj].PhotoFileIDs || '').indexOf(driveFileId) !== -1) {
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
    if (!allowed) {
      return jsonErr_('FORBIDDEN: This document is not linked to your assigned jobs.');
    }
  } else {
    return jsonErr_('UNAUTHORIZED: Invalid session type.');
  }

  try {
    var file = DriveApp.getFileById(driveFileId);
    if (!file || file.isTrashed()) {
      return jsonErr_('Document file is missing or deleted in Google Drive.');
    }
    var blob = file.getBlob();
    return jsonOk_('Document retrieved securely.', {
      DocumentID: resolvedDocId,
      FileID: driveFileId,
      DriveFileID: driveFileId,
      FileName: fileName || file.getName(),
      MimeType: blob.getContentType() || file.getMimeType() || 'application/octet-stream',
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
      } else {
        for (var r = 0; r < riders.length; r++) {
          var rid = String(riders[r].RiderID || '').trim().toUpperCase();
          if (rid && upperName.indexOf(rid) !== -1) { matchedRider = riders[r]; break; }
        }
      }
      if (!matchedRider) {
        for (var b = 0; b < bikes.length; b++) {
          var reg = String(bikes[b].RegistrationNumber || '').replace(/[^A-Z0-9]/gi, '').toUpperCase();
          if (reg && reg.length >= 3 && upperName.replace(/[^A-Z0-9]/gi, '').indexOf(reg) !== -1) {
            matchedBike = bikes[b];
            break;
          }
        }
      }

      var docType = String(f.DocumentType || (matchedBike ? 'MULKIYA' : 'OTHER')).toUpperCase();
      var folderKey = docType === 'MULKIYA' ? PROP_KEYS.MULKIYA_FOLDER_ID : PROP_KEYS.RIDER_DOCS_FOLDER_ID;
      var ownerId = matchedRider ? String(matchedRider.RiderID) : (matchedBike ? String(matchedBike.BikeID) : 'UNMATCHED');
      var fileId = savePrivateDriveFile_(folderKey, ownerId, fileName, mimeType, b64);

      appendRowObj_(FLEDX_SHEETS.DOCUMENTS, {
        DocumentID: generateId_('DOC'),
        RiderID: matchedRider ? String(matchedRider.RiderID) : '',
        BikeID: matchedBike ? String(matchedBike.BikeID) : '',
        DocumentType: docType,
        FileName: fileName,
        DriveFileID: fileId,
        UploadedAt: now,
        UploadedBy: String(ctx.admin.AdminEmail),
        Status: 'APPROVED'
      });
      uploadedCount++;
      results.push({ FileName: fileName, matchedTo: ownerId, status: 'UPLOADED' });
    }

    logActivity_('ADMIN', ctx.admin.AdminEmail, 'BULK_UPLOAD_DOCS', 'Uploaded ' + uploadedCount + ' document(s) to private Google Drive.');
    bumpSyncVersionSafe_('documents', 'bulkUploadDocuments');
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

