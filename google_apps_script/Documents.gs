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
  if (!sess) return jsonErr_('UNAUTHORIZED');
  var docId = String(payload.DocumentID || '').trim();
  var doc = findRowObj_(FLEDX_SHEETS.DOCUMENTS, 'DocumentID', docId);
  if (!doc) return jsonErr_('Document not found.');

  if (sess.type === 'RIDER') {
    if (doc.DocumentType === 'MULKIYA') {
      var activeBike = getActiveBikeForRider_(sess.subjectId);
      if (!activeBike || activeBike.BikeID !== doc.BikeID) {
        return jsonErr_('FORBIDDEN: You do not have active assignment access to this Mulkiya.');
      }
    } else if (doc.RiderID !== sess.subjectId) {
      return jsonErr_('FORBIDDEN: You may only access your own documents.');
    }
  } else if (sess.type !== 'ADMIN') {
    return jsonErr_('UNAUTHORIZED');
  }

  var file = DriveApp.getFileById(doc.DriveFileID);
  var blob = file.getBlob();
  return jsonOk_('Document retrieved securely.', {
    DocumentID: doc.DocumentID,
    FileName: doc.FileName || file.getName(),
    MimeType: blob.getContentType(),
    Base64Data: Utilities.base64Encode(blob.getBytes())
  });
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

