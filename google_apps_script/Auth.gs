/**
 * FLEDX DELIVERY SERVICE — Authentication Actions (Rider & Admin)
 */

var RIDER_SIM_TYPE_OPTS_ = ['COMPANY SIM', 'NOON FOOD SIM', 'PERSONAL SIM', 'OTHER'];
var RIDER_BOX_BRAND_OPTS_ = ['NOON FOOD', 'KEETA', 'CAREEM', 'LULU', 'AMAZON', 'CARREFOUR', 'TALABAT', 'NOON MINUTES', 'CAREFOUR', 'WHITE', 'OTHER'];
var RIDER_HELMET_BRAND_OPTS_ = ['NOON FOOD', 'KEETA', 'CAREEM', 'LULU', 'AMAZON', 'CARREFOUR', 'TALABAT', 'NOON MINUTES', 'CAREFOUR', 'BLACK', 'OTHER'];

var RIDER_LEGACY_SIM_MAP_ = {
  'COMPANY': 'COMPANY SIM',
  'COMPANY SIM': 'COMPANY SIM',
  'NOON FOOD': 'NOON FOOD SIM',
  'NOON FOOD SIM': 'NOON FOOD SIM',
  'PERSONAL': 'PERSONAL SIM',
  'PERSONAL SIM': 'PERSONAL SIM',
  'OTHER': 'OTHER'
};
var RIDER_LEGACY_BOX_MAP_ = { 'LULU WHITE': 'LULU', 'NOON': 'NOON FOOD' };
var RIDER_LEGACY_HELMET_MAP_ = { 'NOON': 'NOON FOOD' };

function normalizeBrandingChoiceGas_(rawVal, allowed, aliasMap) {
  var trimmed = String(rawVal === undefined || rawVal === null ? '' : rawVal).trim();
  if (!trimmed) return '';
  var upper = trimmed.toUpperCase();
  if (aliasMap && aliasMap[upper]) return aliasMap[upper];
  for (var i = 0; i < allowed.length; i++) {
    if (allowed[i].toUpperCase() === upper) return allowed[i];
  }
  return trimmed;
}

function validateOptionalPhoneGas_(rawVal, label) {
  var trimmed = String(rawVal === undefined || rawVal === null ? '' : rawVal).trim();
  if (!trimmed) return { ok: true, value: '' };
  if (!/^[+\d\s\-()]+$/.test(trimmed)) {
    return { ok: false, error: label + ' can only contain digits, +, spaces, dashes, or parentheses.' };
  }
  var digits = trimmed.replace(/\D/g, '');
  if (digits.length < 6 || digits.length > 18) {
    return { ok: false, error: label + ' must contain between 6 and 18 digits.' };
  }
  return { ok: true, value: trimmed };
}

function normalizeRiderEquipmentGas_(payload, existing) {
  var rawCompanyNum = payload.Company_Number !== undefined
    ? payload.Company_Number
    : (existing ? existing.Company_Number : '');
  var companyNumCheck = validateOptionalPhoneGas_(rawCompanyNum, 'Company Number');
  if (!companyNumCheck.ok) return { ok: false, error: companyNumCheck.error };

  var rawPersonalNum = payload.Personal_Number !== undefined
    ? payload.Personal_Number
    : (existing ? existing.Personal_Number : '');
  var personalNumCheck = validateOptionalPhoneGas_(rawPersonalNum, 'Personal Number');
  if (!personalNumCheck.ok) return { ok: false, error: personalNumCheck.error };

  var specs = [
    { newKey: 'SIM_Type', newOtherKey: 'SIM_Type_Other', legacyKey: 'SIM_Company', legacyOtherKey: 'SIM_Company_Other', label: 'SIM Type', allowed: RIDER_SIM_TYPE_OPTS_, aliasMap: RIDER_LEGACY_SIM_MAP_ },
    { newKey: 'Box_Brand', newOtherKey: 'Box_Brand_Other', legacyKey: 'Box_Branding', legacyOtherKey: 'Box_Branding_Other', label: 'Box Brand', allowed: RIDER_BOX_BRAND_OPTS_, aliasMap: RIDER_LEGACY_BOX_MAP_ },
    { newKey: 'Helmet_Brand', newOtherKey: 'Helmet_Brand_Other', legacyKey: 'Helmet_Branding', legacyOtherKey: 'Helmet_Branding_Other', label: 'Helmet Brand', allowed: RIDER_HELMET_BRAND_OPTS_, aliasMap: RIDER_LEGACY_HELMET_MAP_ }
  ];
  var fields = {
    SIM_Type: '',
    SIM_Type_Other: '',
    Company_Number: companyNumCheck.value,
    Personal_Number: personalNumCheck.value,
    Box_Brand: '',
    Box_Brand_Other: '',
    Helmet_Brand: '',
    Helmet_Brand_Other: '',
    Helmet_Branding: '',
    Helmet_Branding_Other: '',
    Box_Branding: '',
    Box_Branding_Other: '',
    SIM_Company: '',
    SIM_Company_Other: ''
  };
  for (var i = 0; i < specs.length; i++) {
    var spec = specs[i];
    var primaryProvided = payload[spec.newKey] !== undefined || payload[spec.legacyKey] !== undefined;
    var rawPrimary;
    if (payload[spec.newKey] !== undefined) rawPrimary = payload[spec.newKey];
    else if (payload[spec.legacyKey] !== undefined) rawPrimary = payload[spec.legacyKey];
    else if (existing && String(existing[spec.newKey] || '').trim() !== '') rawPrimary = existing[spec.newKey];
    else rawPrimary = existing ? existing[spec.legacyKey] : '';

    var normalizedPrimary = normalizeBrandingChoiceGas_(rawPrimary, spec.allowed, spec.aliasMap);
    if (normalizedPrimary) {
      var foundAllowed = false;
      for (var j = 0; j < spec.allowed.length; j++) {
        if (spec.allowed[j].toUpperCase() === normalizedPrimary.toUpperCase()) {
          foundAllowed = true;
          break;
        }
      }
      if (!foundAllowed) {
        return { ok: false, error: 'Invalid ' + spec.label + ' selection "' + normalizedPrimary + '".' };
      }
    }
    var otherVal = '';
    if (normalizedPrimary === 'OTHER') {
      var rawOther;
      if (payload[spec.newOtherKey] !== undefined) rawOther = payload[spec.newOtherKey];
      else if (payload[spec.legacyOtherKey] !== undefined) rawOther = payload[spec.legacyOtherKey];
      else if (primaryProvided) rawOther = '';
      else if (existing && String(existing[spec.newOtherKey] || '').trim() !== '') rawOther = existing[spec.newOtherKey];
      else rawOther = existing ? existing[spec.legacyOtherKey] : '';

      otherVal = String(rawOther === undefined || rawOther === null ? '' : rawOther).trim();
      if (!otherVal) {
        return { ok: false, error: 'Please enter a custom value for Other ' + spec.label + '.' };
      }
    }
    fields[spec.newKey] = normalizedPrimary;
    fields[spec.newOtherKey] = otherVal;
    fields[spec.legacyKey] = normalizedPrimary;
    fields[spec.legacyOtherKey] = otherVal;
  }
  return { ok: true, fields: fields };
}

function handleRegisterRider_(payload) {
  var fullName = String(payload.FullName || '').trim();
  var riderId = String(payload.RiderID || '').replace(/\s+/g, '').toUpperCase();
  var mobile = String(payload.Mobile || '').trim();
  var email = String(payload.Email || '').trim();
  var project = String(payload.Project || '').trim();
  var bikeBrand = String(payload.BikeBrand || '').trim();
  var bikeOwner = String(payload.BikeOwner || '').trim();
  var workLocation = String(payload.WorkLocation || '').trim();
  var pin = String(payload.PIN || '').trim();
  var confirmPin = String(payload.ConfirmPIN || '').trim();

  if (!fullName || !riderId || !mobile || !pin) {
    return jsonErr_('Full Name, Rider ID, Mobile Number, and PIN are required.');
  }
  if (pin.length < 4 || !/^\d+$/.test(pin)) {
    return jsonErr_('PIN must be at least 4 numeric digits.');
  }
  if (pin !== confirmPin) {
    return jsonErr_('PIN and Confirm PIN do not match.');
  }
  var equip = normalizeRiderEquipmentGas_(payload, null);
  if (!equip.ok) {
    return jsonErr_(equip.error);
  }

  return withLock_(function () {
    var existing = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
    if (existing) {
      return jsonErr_('Rider ID "' + riderId + '" is already registered.');
    }

    var bikeNumber = String(payload.BikeNumber || '').trim().toUpperCase();
    var profilePhotoFileId = '';
    if (payload.PhotoBase64) {
      var mime = inferMimeType_(payload.PhotoMimeType, payload.PhotoFileName || 'photo.jpg');
      if (mime.indexOf('image/') !== 0) {
        return jsonErr_('Profile photo must be an image file.');
      }
      var cleanB64 = String(payload.PhotoBase64);
      if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
      var folderKey = getProp_(PROP_KEYS.RIDER_PROFILE_FOLDER_ID) ? PROP_KEYS.RIDER_PROFILE_FOLDER_ID : PROP_KEYS.DOCS_FOLDER_ID;
      try {
        profilePhotoFileId = savePrivateDriveFile_(
          folderKey,
          riderId,
          riderId + '_PROFILE_' + (payload.PhotoFileName || 'photo.jpg'),
          mime,
          cleanB64
        );
      } catch (photoErr) {
        Logger.log('Optional profile photo upload skipped during registration for ' + riderId + ': ' + photoErr);
      }
    }

    var now = nowDubai_();
    appendRowObj_(FLEDX_SHEETS.RIDERS, {
      RiderID: riderId,
      FullName: fullName,
      Mobile: mobile,
      Email: email,
      Project: project,
      BikeBrand: bikeBrand,
      BikeOwner: bikeOwner,
      WorkLocation: workLocation,
      BikeNumber: bikeNumber,
      SIM_Type: equip.fields.SIM_Type,
      SIM_Type_Other: equip.fields.SIM_Type_Other,
      Company_Number: equip.fields.Company_Number,
      Personal_Number: equip.fields.Personal_Number,
      Box_Brand: equip.fields.Box_Brand,
      Box_Brand_Other: equip.fields.Box_Brand_Other,
      Helmet_Brand: equip.fields.Helmet_Brand,
      Helmet_Brand_Other: equip.fields.Helmet_Brand_Other,
      Helmet_Branding: equip.fields.Helmet_Branding,
      Helmet_Branding_Other: equip.fields.Helmet_Branding_Other,
      Box_Branding: equip.fields.Box_Branding,
      Box_Branding_Other: equip.fields.Box_Branding_Other,
      SIM_Company: equip.fields.SIM_Company,
      SIM_Company_Other: equip.fields.SIM_Company_Other,
      ProfilePhotoFileID: profilePhotoFileId,
      PINHash: hashSecret_(pin),
      Status: 'PENDING',
      Account_Status: 'Pending',
      Account_Status_Reason: '',
      RegistrationDate: now,
      ApprovedBy: '',
      ApprovalDate: '',
      RejectionReason: '',
      LastLogin: '',
      CreatedAt: now,
      UpdatedAt: now,
      Is_Deleted: 'FALSE',
      ProfileLocked: 'FALSE',
      ProfileUpdatedOnceAt: ''
    });
    logActivity_('RIDER', riderId, 'REGISTER', 'New rider registered (pending Admin approval): ' + fullName + (bikeNumber ? ' · Bike: ' + bikeNumber : ''));
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_('Riders', 'registerRider', riderId, riderId);
    }
    return jsonOk_('Registration submitted! Please wait for Admin approval before logging in.', {
      RiderID: riderId,
      Status: 'PENDING',
      BikeNumber: bikeNumber,
      RegistrationDate: now,
      ProfilePhotoFileID: profilePhotoFileId
    });
  });
}

function handleLoginRider_(payload) {
  var riderId = String(payload.RiderID || '').replace(/\s+/g, '').toUpperCase();
  var pin = String(payload.PIN || '').trim();
  if (!riderId || !pin) {
    return jsonErr_('Rider ID and PIN are required.');
  }
  var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
  if (!rider) {
    return jsonErr_('Invalid Rider ID or PIN.');
  }
  if (!verifySecret_(pin, rider.PINHash)) {
    return jsonErr_('Invalid Rider ID or PIN.');
  }
  var riderStatus = String(rider.Status || '').trim().toUpperCase();
  if (riderStatus === 'PENDING') {
    return jsonErr_('Your registration is awaiting Admin approval.', { status: 'PENDING' });
  }
  if (riderStatus === 'REJECTED') {
    return jsonErr_(
      'Registration rejected' + (rider.RejectionReason ? ': ' + rider.RejectionReason : '.'),
      { status: 'REJECTED' }
    );
  }
  if (riderStatus === 'SUSPENDED') {
    return jsonErr_('Your account has been suspended. Please contact FLEDX Admin.', { status: 'SUSPENDED' });
  }
  if (riderStatus !== 'APPROVED') {
    return jsonErr_('Account status does not permit login.');
  }

  var session = createSession_('RIDER', rider.RiderID, { fullName: rider.FullName });
  var now = nowDubai_();
  updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, { LastLogin: now, UpdatedAt: now });
  logActivity_('RIDER', rider.RiderID, 'LOGIN', 'Rider logged in successfully.');

  return jsonOk_('Login successful.', {
    token: session.token,
    expiresAt: session.expiresAt,
    rider: sanitizeRider_(rider)
  });
}

function handleValidateSession_(payload) {
  var ctx = requireRiderSession_(payload);
  return jsonOk_('Session valid.', { rider: sanitizeRider_(ctx.rider) });
}

function handleLogoutRider_(payload) {
  if (payload && payload.token) {
    revokeSession_(payload.token);
  }
  return jsonOk_('Logged out successfully.', null);
}

function handleAdminLogin_(payload) {
  var identifier = String(payload.AdminIdentifier || payload.AdminName || payload.AdminEmail || '').trim();
  var pin = String(payload.PIN || '').trim();
  var password = String(payload.Password || '').trim();
  var authMode = String(payload.AuthMode || (pin && !password ? 'PIN' : 'PASSWORD')).trim().toUpperCase();
  var deviceInfo = String(payload.DeviceInfo || 'Admin Web').trim();

  if (!identifier) {
    return jsonErr_('Admin Name, ID, or Email is required.');
  }
  if (authMode === 'PIN') {
    if (!/^\d{4}$/.test(pin)) {
      return jsonErr_('A valid 4-digit numeric PIN is required.');
    }
  } else if (!password && !pin) {
    return jsonErr_('Password or 4-digit PIN is required.');
  }

  var admin = findAdminAccountByIdentifier_(identifier);
  if (!admin || String(admin.IsActive).toUpperCase() !== 'TRUE') {
    recordAdminLoginHistory_(
      admin || { AdminID: '', AdminName: identifier, AdminEmail: identifier },
      'LOGIN_FAILED',
      authMode,
      deviceInfo,
      admin ? 'Admin account inactive' : 'Unknown admin identifier'
    );
    return jsonErr_('Invalid admin credentials or inactive account.');
  }

  var verified = false;
  if (authMode === 'PIN' || (pin && !password)) {
    verified = Boolean(admin.PINHash && verifySecret_(pin, admin.PINHash));
  } else {
    verified = Boolean(admin.PasswordHash && verifySecret_(password, admin.PasswordHash));
  }

  if (!verified) {
    recordAdminLoginHistory_(admin, 'LOGIN_FAILED', authMode, deviceInfo, 'Invalid ' + (authMode === 'PIN' ? 'PIN' : 'password'));
    return jsonErr_(authMode === 'PIN' ? 'Invalid Admin Name or 4-digit PIN.' : 'Invalid admin email or password.');
  }

  var session = createSession_('ADMIN', admin.AdminID, {
    role: admin.Role,
    email: admin.AdminEmail,
    adminName: admin.AdminName,
    deviceInfo: deviceInfo
  });
  recordAdminLoginHistory_(admin, 'LOGIN_SUCCESS', authMode, deviceInfo, 'Session ' + session.sessionId + ' created');
  logActivity_('ADMIN', admin.AdminID, 'ADMIN_LOGIN', 'Admin ' + admin.AdminEmail + ' logged in (' + authMode + ').');
  return jsonOk_('Admin login successful.', {
    token: session.token,
    expiresAt: session.expiresAt,
    sessionId: session.sessionId,
    admin: {
      AdminID: admin.AdminID,
      AdminName: admin.AdminName,
      AdminEmail: admin.AdminEmail,
      Role: admin.Role,
      Permissions_JSON: admin.Permissions_JSON || ''
    }
  });
}

function verifyGoogleOAuthTokenGas_(idToken, firebaseIdToken) {
  var oauthTok = String(idToken || '').trim();
  var fbTok = String(firebaseIdToken || '').trim();
  var expectedSenderPrefix = '524978838755-';
  var expectedClientId = String(
    PropertiesService.getScriptProperties().getProperty('GOOGLE_CLIENT_ID') || ''
  ).trim();

  if (oauthTok && oauthTok.split('.').length === 3) {
    try {
      var res = UrlFetchApp.fetch(
        'https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(oauthTok),
        { muteHttpExceptions: true }
      );
      if (res.getResponseCode() === 200) {
        var data = JSON.parse(res.getContentText() || '{}');
        var iss = String(data.iss || '');
        var expSec = Number(data.exp || 0);
        var email = String(data.email || '').trim().toLowerCase();
        var emailVerified = String(data.email_verified || '').toLowerCase() === 'true';
        var aud = String(data.aud || '').trim();
        var audOk = expectedClientId
          ? aud === expectedClientId
          : (!aud || aud.indexOf(expectedSenderPrefix) === 0);
        if (
          (iss === 'https://accounts.google.com' || iss === 'accounts.google.com') &&
          expSec * 1000 > Date.now() &&
          email &&
          emailVerified &&
          audOk
        ) {
          return {
            ok: true,
            email: email,
            name: String(data.name || email.split('@')[0]),
            uid: String(data.sub || '')
          };
        }
      }
    } catch (e) {}
  }

  var fbApiKey = String(
    PropertiesService.getScriptProperties().getProperty('FIREBASE_WEB_API_KEY') || ''
  ).trim();
  if (fbTok && fbApiKey) {
    try {
      var fbRes = UrlFetchApp.fetch(
        'https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + encodeURIComponent(fbApiKey),
        {
          method: 'post',
          contentType: 'application/json',
          payload: JSON.stringify({ idToken: fbTok }),
          muteHttpExceptions: true
        }
      );
      if (fbRes.getResponseCode() === 200) {
        var fbData = JSON.parse(fbRes.getContentText() || '{}');
        var user = fbData.users && fbData.users[0];
        if (user && !user.disabled && user.emailVerified && user.email) {
          return {
            ok: true,
            email: String(user.email).trim().toLowerCase(),
            name: String(user.displayName || String(user.email).split('@')[0]),
            uid: String(user.localId || '')
          };
        }
      }
    } catch (e2) {}
  }

  return {
    ok: false,
    error: 'Google authentication token could not be verified. Please sign in with Google again.'
  };
}

function handleAdminGoogleSignIn_(payload) {
  var idToken = String((payload && payload.idToken) || '').trim();
  var firebaseIdToken = String((payload && payload.firebaseIdToken) || '').trim();
  var deviceInfo = String((payload && payload.DeviceInfo) || 'Admin Web Browser').trim();

  var verified = verifyGoogleOAuthTokenGas_(idToken, firebaseIdToken);
  if (!verified.ok || !verified.email) {
    return jsonErr_(verified.error || 'Google authentication failed.');
  }

  var email = verified.email;
  var rows = getAllRows_(FLEDX_SHEETS.ADMIN_USERS);
  var admin = null;
  for (var i = 0; i < rows.length; i++) {
    var row = rows[i];
    if (String(row.Is_Deleted || '').trim().toUpperCase() === 'TRUE') continue;
    if (String(row.AdminEmail || '').trim().toLowerCase() === email) {
      admin = row;
      break;
    }
  }

  if (!admin) {
    recordAdminLoginHistory_(
      { AdminID: '', AdminName: verified.name || email, AdminEmail: email },
      'LOGIN_FAILED',
      'GOOGLE_OAUTH',
      deviceInfo,
      'Gmail not registered in Admin_Users'
    );
    return jsonErr_(
      'Gmail account "' + email + '" is not authorized in FLEDX Admin_Users. Ask Super Admin to add and approve your account.'
    );
  }

  var accStatus = String(admin.Account_Status || '').trim().toUpperCase();
  var isActive = String(admin.IsActive || '').trim().toUpperCase();
  if ((accStatus && accStatus !== 'APPROVED' && accStatus !== 'ACTIVE') || isActive !== 'TRUE') {
    recordAdminLoginHistory_(
      admin,
      'LOGIN_FAILED',
      'GOOGLE_OAUTH',
      deviceInfo,
      'Account status is ' + (accStatus || 'INACTIVE')
    );
    return jsonErr_(
      'Your Admin account is currently ' + (accStatus || 'inactive').toLowerCase() + '. Contact Super Admin.'
    );
  }

  var now = nowDubai_();
  try {
    updateRowObj_(FLEDX_SHEETS.ADMIN_USERS, admin._rowIndex, {
      Last_Login: now,
      Last_Activity: now,
      Google_UID: verified.uid || admin.Google_UID || '',
      Updated_At: now
    });
  } catch (updErr) {}

  var session = createSession_('ADMIN', admin.AdminID, {
    role: admin.Role,
    email: admin.AdminEmail,
    adminName: admin.AdminName,
    deviceInfo: deviceInfo
  });
  recordAdminLoginHistory_(admin, 'LOGIN_SUCCESS', 'GOOGLE_OAUTH', deviceInfo, 'Session ' + session.sessionId + ' created');
  logActivity_('ADMIN', admin.AdminID, 'LOGIN_GOOGLE', 'Signed in with verified Gmail ' + email);

  return jsonOk_('Signed in as ' + admin.AdminName + ' (' + email + ').', {
    token: session.token,
    expiresAt: session.expiresAt,
    sessionId: session.sessionId,
    admin: {
      AdminID: admin.AdminID,
      AdminName: admin.AdminName,
      AdminEmail: admin.AdminEmail,
      Role: admin.Role,
      Permissions_JSON: admin.Permissions_JSON || ''
    }
  });
}

function handleValidateAdminSession_(payload) {
  var ctx = requireAdminSession_(payload);
  return jsonOk_('Admin session valid.', {
    sessionId: ctx.session.sessionId || '',
    expiresAt: ctx.session.expiresAt,
    admin: {
      AdminID: ctx.admin.AdminID,
      AdminName: ctx.admin.AdminName,
      AdminEmail: ctx.admin.AdminEmail,
      Role: ctx.admin.Role
    }
  });
}

function handleRefreshAdminSession_(payload) {
  var ctx = requireAdminSession_(payload);
  var refreshed = refreshAdminSession_(payload && payload.token, payload && payload.DeviceInfo);
  if (!refreshed) {
    return jsonErr_('UNAUTHORIZED: Invalid or expired admin session.');
  }
  return jsonOk_('Admin session refreshed.', {
    token: refreshed.token,
    expiresAt: refreshed.expiresAt,
    sessionId: refreshed.sessionId,
    admin: {
      AdminID: ctx.admin.AdminID,
      AdminName: ctx.admin.AdminName,
      AdminEmail: ctx.admin.AdminEmail,
      Role: ctx.admin.Role
    }
  });
}

function handleAdminLogout_(payload) {
  var token = payload && payload.token ? String(payload.token).trim() : '';
  var sess = getSession_(token);
  if (token) {
    revokeSession_(token, sess && sess.extra ? sess.extra.email : 'ADMIN', 'Admin signed out');
  }
  if (sess && sess.type === 'ADMIN') {
    recordAdminLoginHistory_(
      { AdminID: sess.subjectId, AdminName: sess.extra && sess.extra.adminName, AdminEmail: sess.extra && sess.extra.email },
      'LOGOUT',
      'SESSION',
      (payload && payload.DeviceInfo) || 'Admin Web',
      'Signed out session ' + (sess.sessionId || '')
    );
  }
  return jsonOk_('Admin signed out successfully.', null);
}

function handleAdminLogoutAllDevices_(payload) {
  var ctx = requireAdminSession_(payload);
  var targetId = String((payload && payload.TargetAdminID) || ctx.admin.AdminID).trim();
  if (targetId.toUpperCase() !== String(ctx.admin.AdminID || '').toUpperCase() && String(ctx.admin.Role || '').toUpperCase() !== 'SUPER_ADMIN') {
    return jsonErr_('FORBIDDEN: Only Super Admin can revoke other admins sessions.');
  }
  var revokedCount = purgeSubjectSessions_(targetId, ctx.admin.AdminEmail, 'Logout all devices requested');
  recordAdminLoginHistory_(
    ctx.admin,
    'LOGOUT_ALL_DEVICES',
    'SESSION',
    (payload && payload.DeviceInfo) || 'Admin Web',
    'Revoked ' + revokedCount + ' session(s) for ' + targetId
  );
  logActivity_('ADMIN', ctx.admin.AdminID, 'LOGOUT_ALL_DEVICES', 'Revoked ' + revokedCount + ' session(s) for ' + targetId);
  return jsonOk_('Revoked ' + revokedCount + ' active admin session(s).', { revokedCount: revokedCount });
}

function handleAdminGetSessionAudit_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  ensureSheetWithHeaders_(FLEDX_SHEETS.ADMIN_SESSIONS);
  ensureSheetWithHeaders_(FLEDX_SHEETS.ADMIN_LOGIN_HISTORY);
  var sessions = getAllRows_(FLEDX_SHEETS.ADMIN_SESSIONS).map(function (s) {
    var copy = {};
    var keys = Object.keys(s);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i] !== 'Token_Hash' && keys[i] !== '_rowIndex') copy[keys[i]] = s[keys[i]];
    }
    return copy;
  }).reverse();
  var history = getAllRows_(FLEDX_SHEETS.ADMIN_LOGIN_HISTORY).slice(-200).reverse();
  return jsonOk_('Admin session & login audit loaded.', {
    sessions: sessions,
    loginHistory: history
  });
}
