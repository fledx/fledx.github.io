/**
 * FLEDX DELIVERY SERVICE — Central Drive Structure, Individual Gmail Sharing & Real-Time Version Sync
 * Uses DriveApp, SpreadsheetApp, LockService, CacheService, and Asia/Dubai timezone.
 */

var FLEDX_CENTRAL_DRIVE_ROOT_NAME = 'FLEDX Master Fleet System';
var FLEDX_CENTRAL_DRIVE_SUBFOLDERS = [
  'Riders',
  'Rider Documents',
  'Rider Photos',
  'Bikes',
  'Bike Photos',
  'Mechanics',
  'Mechanic Documents',
  'Invoices',
  'Maintenance',
  'Oil Changes',
  'Other Attachments',
  'Archived Files'
];

function getOrBumpSyncVersion_(moduleName, actionName, recordId, actorEmail) {
  var props = PropertiesService.getScriptProperties();
  var cache = null;
  try { cache = CacheService.getScriptCache(); } catch (e) {}
  var nowMs = new Date().getTime();
  var cachedPrev = cache ? Number(cache.get('FLEDX_DB_VERSION') || 0) : 0;
  var propPrev = Number(props.getProperty('FLEDX_DB_VERSION') || 0);
  var prev = Math.max(cachedPrev, propPrev);
  var next = Math.max(prev + 1, nowMs);
  var meta = {
    version: next,
    updatedAt: nowDubai_(),
    module: String(moduleName || 'general'),
    action: String(actionName || 'UPDATE'),
    recordId: String(recordId || ''),
    actor: String(actorEmail || '')
  };
  var metaStr = JSON.stringify(meta);
  if (cache) {
    try {
      cache.put('FLEDX_DB_VERSION', String(next), 300);
      cache.put('FLEDX_DB_VERSION_META', metaStr, 300);
    } catch (e) {}
  }
  props.setProperty('FLEDX_DB_VERSION', String(next));
  props.setProperty('FLEDX_DB_VERSION_META', metaStr);
  return meta;
}

function handleGetSyncVersion_() {
  var cache = null;
  try {
    cache = CacheService.getScriptCache();
    var cached = cache.get('FLEDX_DB_VERSION_META');
    if (cached) {
      return jsonOk_('Sync version ready.', JSON.parse(cached));
    }
  } catch (e) {}
  var props = PropertiesService.getScriptProperties();
  var raw = props.getProperty('FLEDX_DB_VERSION_META');
  if (raw) {
    try {
      if (cache) cache.put('FLEDX_DB_VERSION_META', raw, 300);
      return jsonOk_('Sync version ready.', JSON.parse(raw));
    } catch (e) {}
  }
  var fallbackMeta = {
    version: Number(props.getProperty('FLEDX_DB_VERSION') || Date.now()),
    updatedAt: nowDubai_(),
    module: 'system',
    action: 'READY',
    recordId: '',
    actor: ''
  };
  if (cache) {
    try { cache.put('FLEDX_DB_VERSION_META', JSON.stringify(fallbackMeta), 300); } catch (e) {}
  }
  return jsonOk_('Sync version ready.', fallbackMeta);
}

function ensureCentralFledxDriveFolders_() {
  return withLock_(function () {
    var props = PropertiesService.getScriptProperties();
    var rootId =
      props.getProperty('CENTRAL_DRIVE_FOLDER_ID') ||
      props.getProperty(PROP_KEYS.ROOT_FOLDER_ID) ||
      '';
    var rootFolder = null;
    if (rootId) {
      try {
        rootFolder = DriveApp.getFolderById(rootId);
        if (rootFolder.isTrashed()) rootFolder = null;
      } catch (e) {
        rootFolder = null;
      }
    }
    if (!rootFolder) {
      var found = DriveApp.getFoldersByName(FLEDX_CENTRAL_DRIVE_ROOT_NAME);
      rootFolder = found.hasNext() ? found.next() : null;
      if (!rootFolder) {
        var foundLegacy = DriveApp.getFoldersByName('FLEDX');
        rootFolder = foundLegacy.hasNext() ? foundLegacy.next() : DriveApp.createFolder(FLEDX_CENTRAL_DRIVE_ROOT_NAME);
      }
    }
    var verifiedRootId = rootFolder.getId();
    props.setProperty('CENTRAL_DRIVE_FOLDER_ID', verifiedRootId);
    props.setProperty(PROP_KEYS.ROOT_FOLDER_ID, verifiedRootId);
    try { rootFolder.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE); } catch (e) {}

    var map = {};
    for (var i = 0; i < FLEDX_CENTRAL_DRIVE_SUBFOLDERS.length; i++) {
      var name = FLEDX_CENTRAL_DRIVE_SUBFOLDERS[i];
      var subIt = rootFolder.getFoldersByName(name);
      var subFolder = subIt.hasNext() ? subIt.next() : rootFolder.createFolder(name);
      map[name] = subFolder.getId();
    }
    props.setProperty('CENTRAL_DRIVE_SUBFOLDERS_JSON', JSON.stringify(map));

    return {
      rootFolderId: verifiedRootId,
      rootFolderUrl: rootFolder.getUrl(),
      subfolders: map
    };
  });
}

function shareCentralAccessForAdmin_(targetEmail, role, allowDirectDriveShare) {
  var email = String(targetEmail || '').trim().toLowerCase();
  var roleUp = String(role || '').toUpperCase();
  var result = {
    driveStatus: 'NOT_SHARED',
    driveError: '',
    sheetStatus: 'NOT_SHARED',
    sheetError: ''
  };

  if (!email) {
    result.driveStatus = 'SHARING_FAILED';
    result.driveError = 'Missing Gmail address.';
    result.sheetStatus = 'SHARING_FAILED';
    result.sheetError = 'Missing Gmail address.';
    return result;
  }

  // SECURITY SAFEGUARD: Never automatically share the owner's central Google Drive folder
  // or Master Spreadsheet with regular workers, ADMIN, or VIEWER Gmail accounts.
  // Workers access only authorized records through the FLEDX app backend proxy.
  if (allowDirectDriveShare !== true || roleUp !== 'SUPER_ADMIN') {
    result.driveStatus = 'NOT_SHARED';
    result.driveError = 'Direct Google Drive sharing is locked to the owner/Super Admin account. Workers access authorized files securely inside FLEDX apps.';
    result.sheetStatus = 'NOT_SHARED';
    result.sheetError = 'Direct Google Sheet sharing is locked to the owner/Super Admin account.';
    return result;
  }

  var isViewer = roleUp === 'VIEWER';

  // Share Central Drive Folder (Super Admin only when explicitly enabled)
  try {
    var folders = ensureCentralFledxDriveFolders_();
    var folder = DriveApp.getFolderById(folders.rootFolderId);
    if (isViewer) {
      try { folder.removeEditor(email); } catch (e) {}
      folder.addViewer(email);
    } else {
      try { folder.removeViewer(email); } catch (e) {}
      folder.addEditor(email);
    }
    result.driveStatus = 'SHARED_SUCCESSFULLY';
  } catch (err) {
    result.driveStatus = 'SHARING_FAILED';
    result.driveError = String(err && err.message ? err.message : err);
  }

  // Share Master Google Spreadsheet
  try {
    var ss = getSpreadsheet_();
    if (isViewer) {
      try { ss.removeEditor(email); } catch (e) {}
      ss.addViewer(email);
    } else {
      try { ss.removeViewer(email); } catch (e) {}
      ss.addEditor(email);
    }
    result.sheetStatus = 'SHARED_SUCCESSFULLY';
  } catch (err2) {
    result.sheetStatus = 'SHARING_FAILED';
    result.sheetError = String(err2 && err2.message ? err2.message : err2);
  }

  return result;
}

function revokeCentralAccessForAdmin_(targetEmail) {
  var email = String(targetEmail || '').trim().toLowerCase();
  var result = {
    driveStatus: 'ACCESS_REVOKED',
    driveError: '',
    sheetStatus: 'ACCESS_REVOKED',
    sheetError: ''
  };
  if (!email) return result;

  try {
    var rootId = PropertiesService.getScriptProperties().getProperty('CENTRAL_DRIVE_FOLDER_ID') || '';
    if (rootId) {
      var folder = DriveApp.getFolderById(rootId);
      try { folder.removeEditor(email); } catch (e) {}
      try { folder.removeViewer(email); } catch (e) {}
    }
  } catch (err) {
    result.driveStatus = 'SHARING_FAILED';
    result.driveError = String(err && err.message ? err.message : err);
  }

  try {
    var ss = getSpreadsheet_();
    try { ss.removeEditor(email); } catch (e) {}
    try { ss.removeViewer(email); } catch (e) {}
  } catch (err2) {
    result.sheetStatus = 'SHARING_FAILED';
    result.sheetError = String(err2 && err2.message ? err2.message : err2);
  }

  return result;
}

function handleEnsureCentralDriveFolders_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN']);
  var folders = ensureCentralFledxDriveFolders_();
  logActivity_('ADMIN', ctx.admin.AdminID, 'ENSURE_DRIVE_FOLDERS', 'Verified central Drive folder ' + folders.rootFolderId);
  return jsonOk_('Central FLEDX Google Drive folders ready.', folders);
}

function handleShareAdminAccessGas_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN']);
  var email = String(payload.AdminEmail || '').trim().toLowerCase();
  var role = String(payload.Role || 'ADMIN').toUpperCase();
  var mode = String(payload.Mode || 'SHARE').toUpperCase();
  var allowDirect = payload.AllowDirectDriveShare === true;
  if (mode !== 'REVOKE' && (!allowDirect || role !== 'SUPER_ADMIN')) {
    return jsonErr_('Direct Google Drive & Sheet sharing is restricted to owner/Super Admin accounts only. Regular workers use the FLEDX app securely without Drive access.');
  }
  var res = mode === 'REVOKE' ? revokeCentralAccessForAdmin_(email) : shareCentralAccessForAdmin_(email, role, true);
  var adminRow = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminEmail', email);
  if (adminRow) {
    updateRowObj_(FLEDX_SHEETS.ADMIN_USERS, adminRow._rowIndex, {
      Drive_Sharing_Status: res.driveStatus,
      Sheet_Sharing_Status: res.sheetStatus,
      Drive_Share_Error: res.driveError,
      Sheet_Share_Error: res.sheetError,
      Updated_At: nowDubai_()
    });
  }
  getOrBumpSyncVersion_('Admin_Users', mode === 'REVOKE' ? 'REVOKE_ACCESS' : 'SHARE_ACCESS', email, ctx.admin.AdminEmail);
  logActivity_('ADMIN', ctx.admin.AdminID, mode === 'REVOKE' ? 'REVOKE_GOOGLE_ACCESS' : 'SHARE_GOOGLE_ACCESS', email + ' => Drive:' + res.driveStatus + ', Sheet:' + res.sheetStatus);
  return jsonOk_('Google Drive and Sheets sharing status updated.', res);
}
