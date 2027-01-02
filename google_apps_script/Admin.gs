/**
 * FLEDX DELIVERY SERVICE — Admin Panel & Forms App Backend Actions
 */

function handleGetAdminDashboard_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var safeRows_ = function (sheetName) {
    try {
      return getAllRows_(sheetName);
    } catch (e) {
      return [];
    }
  };
  var tombMap = typeof getActiveTombstoneMapGas_ === 'function' ? getActiveTombstoneMapGas_() : {};
  var riders = safeRows_(FLEDX_SHEETS.RIDERS).filter(function (r) {
    return String(r.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      (typeof isRecordTombstonedGas_ !== 'function' || !isRecordTombstonedGas_(FLEDX_SHEETS.RIDERS, r.RiderID, tombMap, 'HARD_DELETE'));
  });
  var bikes = safeRows_(FLEDX_SHEETS.BIKES).filter(function (b) {
    return String(b.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      (typeof isRecordTombstonedGas_ !== 'function' || !isRecordTombstonedGas_(FLEDX_SHEETS.BIKES, b.BikeID, tombMap, 'HARD_DELETE'));
  });
  var handovers = safeRows_(FLEDX_SHEETS.HANDOVER);
  var receivings = safeRows_(FLEDX_SHEETS.RECEIVING);
  var penalties = safeRows_(FLEDX_SHEETS.PENALTY_RECORDS);
  var inspections = safeRows_(FLEDX_SHEETS.BIKE_INSPECTIONS);
  var maintenance = safeRows_(FLEDX_SHEETS.MAINTENANCE_HISTORY);
  var assignments = safeRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
    return String(a.AssignmentStatus || '').trim().toUpperCase() === 'ACTIVE';
  });
  var oilRows = safeRows_(FLEDX_SHEETS.OIL_CHANGE);
  var partReqs = safeRows_(FLEDX_SHEETS.RIDER_PART_REQUESTS);
  var otherPartReqs = safeRows_(FLEDX_SHEETS.OTHER_PART_REQUESTS);
  var repairReqs = safeRows_(FLEDX_SHEETS.REPAIR_REQUESTS);
  var bikeDamages = safeRows_(FLEDX_SHEETS.BIKE_DAMAGE);
  var fineDisputes = safeRows_(FLEDX_SHEETS.FINE_DISPUTES);
  var chatMessages = safeRows_(FLEDX_SHEETS.CHAT_MESSAGES);
  var mechanics = safeRows_(FLEDX_SHEETS.MECHANICS);

  var activeRiderMap = {};
  for (var x = 0; x < assignments.length; x++) {
    var rKey = String(assignments[x].RiderID || '').trim().toUpperCase();
    if (rKey) activeRiderMap[rKey] = true;
  }

  var openDamageBikeMap = {};
  for (var d = 0; d < bikeDamages.length; d++) {
    var dm = bikeDamages[d];
    var dmSt = String(dm.Status || '').trim().toUpperCase();
    if (String(dm.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' && dmSt !== 'RESOLVED' && dmSt !== 'CLOSED' && dmSt !== 'FIXED') {
      var bKey = String(dm.BikeID || '').trim();
      if (bKey) openDamageBikeMap[bKey] = true;
    }
  }

  var countBy = function (arr, field, val) {
    var target = String(val || '').trim().toUpperCase();
    return arr.filter(function (x) {
      return String(x[field] || '').trim().toUpperCase() === target;
    }).length;
  };
  var groupBy = function (arr, field) {
    var map = {};
    for (var i = 0; i < arr.length; i++) {
      var k = String(arr[i][field] || '').trim() || 'Unspecified';
      map[k] = (map[k] || 0) + 1;
    }
    return map;
  };

  var mulkiyaCounts = { valid: 0, expiringSoon: 0, urgent: 0, expired: 0, notUploaded: 0 };
  for (var bi = 0; bi < bikes.length; bi++) {
    var bk = bikes[bi];
    var mStatus = '';
    if (typeof computeMulkiyaInfo_ === 'function') {
      try {
        mStatus = String(computeMulkiyaInfo_(bk.MulkiyaExpiry || bk.Mulkiya_Expiry_Date, bk.MulkiyaFileID || bk.Mulkiya_Drive_File_ID).Mulkiya_Status || '').toUpperCase();
      } catch (e) {
        mStatus = String(bk.Mulkiya_Status || '').toUpperCase();
      }
    } else {
      mStatus = String(bk.Mulkiya_Status || '').toUpperCase();
    }
    if (mStatus === 'VALID') mulkiyaCounts.valid++;
    else if (mStatus === 'EXPIRING_SOON') mulkiyaCounts.expiringSoon++;
    else if (mStatus === 'URGENT') mulkiyaCounts.urgent++;
    else if (mStatus === 'EXPIRED') mulkiyaCounts.expired++;
    else mulkiyaCounts.notUploaded++;
  }

  var parkingBikes = bikes.filter(function (b) {
    return String(b.BikeStatus || '').trim().toUpperCase() === 'PARKING';
  });

  var damagedCount = countBy(bikes, 'BikeStatus', 'DAMAGED') || Object.keys(openDamageBikeMap).length;

  return jsonOk_('Admin dashboard loaded.', {
    riderStats: {
      total: riders.length,
      approved: countBy(riders, 'Status', 'APPROVED'),
      pending: countBy(riders, 'Status', 'PENDING'),
      rejected: countBy(riders, 'Status', 'REJECTED'),
      suspended: countBy(riders, 'Status', 'SUSPENDED'),
      active: Object.keys(activeRiderMap).length
    },
    bikeStats: {
      total: bikes.length,
      assigned: countBy(bikes, 'BikeStatus', 'ASSIGNED'),
      available: countBy(bikes, 'BikeStatus', 'AVAILABLE'),
      parking: parkingBikes.length,
      maintenance: countBy(bikes, 'BikeStatus', 'MAINTENANCE'),
      damaged: damagedCount
    },
    mulkiyaStats: mulkiyaCounts,
    mulkiyaAlerts: [],
    operationsStats: {
      totalHandovers: handovers.length,
      totalReceivings: receivings.length,
      pendingPenalties: penalties.filter(function (p) {
        var st = String(p.ApprovalStatus || '').trim().toUpperCase();
        return String(p.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' && (st === 'PENDING' || st === 'PENDING_ADMIN_APPROVAL');
      }).length,
      openMaintenance: countBy(maintenance, 'Status', 'OPEN'),
      totalInspections: inspections.length,
      pendingOilRequests: oilRows.filter(function (o) {
        var st = String(o.Workflow_Status || o.RequestStatus || '').toUpperCase();
        return st === 'PENDING_ADMIN_APPROVAL' || st === 'COMPLETED_PENDING_ADMIN_VERIFICATION';
      }).length,
      pendingPartsRequests:
        partReqs.filter(function (r) { return String(r.Workflow_Status) === 'PENDING_ADMIN_APPROVAL'; }).length +
        otherPartReqs.filter(function (r) { return String(r.Workflow_Status) === 'PENDING_ADMIN_APPROVAL'; }).length +
        repairReqs.filter(function (r) { return String(r.Workflow_Status) === 'PENDING_ADMIN_APPROVAL'; }).length,
      openDisputes: fineDisputes.filter(function (fd) {
        var st = String(fd.Status || 'Pending').trim().toUpperCase();
        return String(fd.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' && (st === 'PENDING' || st === 'UNDER REVIEW');
      }).length,
      unreadMessages: chatMessages.filter(function (m) {
        return String(m.SenderType || '').trim().toUpperCase() === 'RIDER' && String(m.IsRead || '').trim().toUpperCase() !== 'TRUE';
      }).length,
      activeMechanics: mechanics.filter(function (m) {
        return String(m.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
          String(m.Status || '').trim().toUpperCase() === 'APPROVED' &&
          String(m.IsActive || 'TRUE').trim().toUpperCase() === 'TRUE';
      }).length
    },
    reports: {
      ridersByProject: groupBy(riders, 'Project'),
      bikesByBrand: groupBy(bikes, 'BikeBrand'),
      ridersByLocation: groupBy(riders, 'WorkLocation'),
      bikesByLocation: groupBy(bikes, 'WorkLocation'),
      bikesByParking: groupBy(parkingBikes, 'ParkingLocation'),
      activeAssignmentsCount: assignments.length
    },
    currentAssignments: assignments
  });
}

function handleSearchRiders_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var q = String(payload.query || '').trim().toLowerCase();
  var tombMap = typeof getActiveTombstoneMapGas_ === 'function' ? getActiveTombstoneMapGas_() : {};
  var riders = getAllRows_(FLEDX_SHEETS.RIDERS).filter(function (r) {
    return String(r.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      (typeof isRecordTombstonedGas_ !== 'function' || !isRecordTombstonedGas_(FLEDX_SHEETS.RIDERS, r.RiderID, tombMap, 'HARD_DELETE'));
  });
  var bikes = getAllRows_(FLEDX_SHEETS.BIKES);
  var activeList = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
    return String(a.AssignmentStatus || '').trim().toUpperCase() === 'ACTIVE';
  });

  var out = [];
  for (var i = 0; i < riders.length; i++) {
    var r = sanitizeRider_(riders[i]);
    var asn = null;
    for (var j = 0; j < activeList.length; j++) {
      if (activeList[j].RiderID === r.RiderID) {
        asn = activeList[j];
        break;
      }
    }
    var bike = null;
    if (asn) {
      for (var k = 0; k < bikes.length; k++) {
        if (bikes[k].BikeID === asn.BikeID) {
          bike = bikes[k];
          break;
        }
      }
    }
    r.AssignmentStatus = asn ? 'ASSIGNED' : 'UNASSIGNED';
    r.AssignedBike = bike ? {
      AssignmentID: asn.AssignmentID,
      BikeID: bike.BikeID,
      RegistrationNumber: bike.RegistrationNumber,
      BikeBrand: bike.BikeBrand,
      BikeModel: bike.BikeModel,
      BikeOwner: bike.BikeOwner,
      WorkLocation: bike.WorkLocation,
      AssignedDate: asn.AssignedDate
    } : null;

    if (!q) {
      out.push(r);
    } else {
      var plate = r.AssignedBike ? String(r.AssignedBike.RegistrationNumber || '').toLowerCase() : '';
      if (
        String(r.RiderID || '').toLowerCase().indexOf(q) !== -1 ||
        String(r.FullName || '').toLowerCase().indexOf(q) !== -1 ||
        String(r.Mobile || '').toLowerCase().indexOf(q) !== -1 ||
        plate.indexOf(q) !== -1
      ) {
        out.push(r);
      }
    }
  }
  return jsonOk_('Riders search results loaded.', out);
}

function handleGetAvailableBikes_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var tombMap = getActiveTombstoneMapGas_();
  var bikes = getAllRows_(FLEDX_SHEETS.BIKES)
    .filter(function (b) {
      return String(b.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
        !isRecordTombstonedGas_(FLEDX_SHEETS.BIKES, b.BikeID, tombMap, 'HARD_DELETE') &&
        String(b.BikeStatus || '').trim().toUpperCase() === 'AVAILABLE';
    })
    .map(function (b) {
      var info = computeMulkiyaInfo_(b.MulkiyaExpiry || b.Mulkiya_Expiry_Date, b.MulkiyaFileID || b.Mulkiya_Drive_File_ID);
      b.BikeStatus = String(b.BikeStatus || '').trim().toUpperCase();
      b.Mulkiya_Expiry_Date = info.Mulkiya_Expiry_Date;
      b.Mulkiya_Status = info.Mulkiya_Status;
      b.Days_To_Expiry = info.Days_To_Expiry;
      b.Indicator_Color = info.Indicator_Color;
      return b;
    });
  return jsonOk_('Available bikes loaded.', bikes);
}

function handleSearchBikes_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var q = String(payload.query || '').trim().toLowerCase();
  var tombMap = getActiveTombstoneMapGas_();
  var bikes = getAllRows_(FLEDX_SHEETS.BIKES).filter(function (b) {
    return String(b.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      !isRecordTombstonedGas_(FLEDX_SHEETS.BIKES, b.BikeID, tombMap, 'HARD_DELETE');
  });
  var activeList = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
    return String(a.AssignmentStatus || '').trim().toUpperCase() === 'ACTIVE';
  });
  var activeByBike = {};
  for (var j = 0; j < activeList.length; j++) {
    var abid = String(activeList[j].BikeID || '').trim().toUpperCase();
    if (abid) activeByBike[abid] = activeList[j];
  }
  var out = [];
  for (var i = 0; i < bikes.length; i++) {
    var b = bikes[i];
    if (
      !q ||
      String(b.BikeID || '').toLowerCase().indexOf(q) !== -1 ||
      String(b.RegistrationNumber || '').toLowerCase().indexOf(q) !== -1 ||
      String(b.BikeBrand || '').toLowerCase().indexOf(q) !== -1
    ) {
      var bid = String(b.BikeID || '').trim().toUpperCase();
      var info = computeMulkiyaInfo_(b.MulkiyaExpiry || b.Mulkiya_Expiry_Date, b.MulkiyaFileID || b.Mulkiya_Drive_File_ID);
      b.BikeStatus = String(b.BikeStatus || 'AVAILABLE').trim().toUpperCase() || 'AVAILABLE';
      b.Mulkiya_Expiry_Date = info.Mulkiya_Expiry_Date;
      b.Mulkiya_Status = info.Mulkiya_Status;
      b.Days_To_Expiry = info.Days_To_Expiry;
      b.Indicator_Color = info.Indicator_Color;
      b.CurrentAssignment = activeByBike[bid] || null;
      out.push(b);
    }
  }
  return jsonOk_('Bikes search results loaded.', out);
}

function handleGetAllRiders_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var tombMap = getActiveTombstoneMapGas_();
  var riders = getAllRows_(FLEDX_SHEETS.RIDERS)
    .filter(function (r) {
      return String(r.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
        !isRecordTombstonedGas_(FLEDX_SHEETS.RIDERS, r.RiderID, tombMap, 'HARD_DELETE');
    })
    .map(sanitizeRider_)
    .sort(function (a, b) {
      var aPend = a.Status === 'PENDING' ? 0 : 1;
      var bPend = b.Status === 'PENDING' ? 0 : 1;
      if (aPend !== bPend) return aPend - bPend;
      return parseChatTimestampMs_(b.RegistrationDate || b.CreatedAt) - parseChatTimestampMs_(a.RegistrationDate || a.CreatedAt);
    });
  return jsonOk_('Riders loaded.', riders);
}

function handleApproveRider_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var riderId = String(payload.RiderID || '').trim().toUpperCase();
  var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
  if (!rider) return jsonErr_('Rider not found.');
  var now = nowDubai_();
  updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, {
    Status: 'APPROVED',
    Account_Status: 'Active',
    Account_Status_Reason: '',
    ApprovedBy: ctx.admin.AdminEmail,
    ApprovalDate: now,
    RejectionReason: '',
    UpdatedAt: now
  });
  var updated = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
  createNotification_(riderId, 'Registration Approved', 'Welcome to FLEDX! Your rider account is now approved.', 'REGISTRATION_APPROVED');
  logActivity_('ADMIN', ctx.admin.AdminID, 'APPROVE_RIDER', 'Approved rider ' + riderId);
  if (typeof getOrBumpSyncVersion_ === 'function') {
    getOrBumpSyncVersion_('Riders', 'approveRider', riderId, ctx.admin.AdminEmail);
  }
  return jsonOk_('Rider approved.', sanitizeRider_(updated));
}

function handleRejectRider_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var riderId = String(payload.RiderID || '').trim().toUpperCase();
  var reason = String(payload.RejectionReason || 'Does not meet requirements').trim();
  var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
  if (!rider) return jsonErr_('Rider not found.');
  var now = nowDubai_();
  updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, {
    Status: 'REJECTED',
    Account_Status: 'Inactive',
    Account_Status_Reason: reason,
    ApprovedBy: ctx.admin.AdminEmail,
    ApprovalDate: now,
    RejectionReason: reason,
    UpdatedAt: now
  });
  var updated = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
  createNotification_(riderId, 'Registration Rejected', 'Reason: ' + reason, 'REGISTRATION_REJECTED');
  logActivity_('ADMIN', ctx.admin.AdminID, 'REJECT_RIDER', 'Rejected rider ' + riderId + ': ' + reason);
  if (typeof getOrBumpSyncVersion_ === 'function') {
    getOrBumpSyncVersion_('Riders', 'rejectRider', riderId, ctx.admin.AdminEmail);
  }
  return jsonOk_('Rider rejected.', sanitizeRider_(updated));
}

function handleSuspendRider_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var riderId = String(payload.RiderID || '').trim().toUpperCase();
  var nextStatus = String(payload.Status || 'SUSPENDED').trim().toUpperCase();
  if (['SUSPENDED', 'APPROVED'].indexOf(nextStatus) === -1) return jsonErr_('Invalid status.');
  var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
  if (!rider) return jsonErr_('Rider not found.');
  var now = nowDubai_();
  var upd = {
    Status: nextStatus,
    Account_Status: nextStatus === 'SUSPENDED' ? 'Suspended' : 'Active',
    UpdatedAt: now
  };
  if (nextStatus === 'APPROVED') {
    upd.ApprovedBy = ctx.admin.AdminEmail;
    upd.ApprovalDate = now;
    upd.RejectionReason = '';
    upd.Account_Status_Reason = '';
  }
  updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, upd);
  var updated = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
  logActivity_('ADMIN', ctx.admin.AdminID, nextStatus === 'SUSPENDED' ? 'SUSPEND_RIDER' : 'REACTIVATE_RIDER', 'Set ' + riderId + ' to ' + nextStatus);
  if (typeof getOrBumpSyncVersion_ === 'function') {
    getOrBumpSyncVersion_('Riders', 'suspendRider', riderId, ctx.admin.AdminEmail);
  }
  return jsonOk_('Rider status updated to ' + nextStatus + '.', sanitizeRider_(updated));
}

function handleAdminAddRider_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var fullName = String(payload.FullName || '').trim();
  var riderId = String(payload.RiderID || '').replace(/\s+/g, '').toUpperCase();
  var mobile = String(payload.Mobile || '').trim();
  var email = String(payload.Email || '').trim();
  var project = String(payload.Project || '').trim();
  var bikeBrand = String(payload.BikeBrand || '').trim();
  var bikeOwner = String(payload.BikeOwner || '').trim();
  var workLocation = String(payload.WorkLocation || '').trim();
  var pin = String(payload.PIN !== undefined && payload.PIN !== '' ? payload.PIN : '1234').trim();
  var status = String(payload.Status || 'APPROVED').trim().toUpperCase();
  if (['APPROVED', 'PENDING'].indexOf(status) === -1) status = 'APPROVED';

  if (!fullName || !riderId || !mobile) {
    return jsonErr_('Full Name, Rider ID, and Mobile Number are required.');
  }
  if (pin.length < 4 || !/^\d+$/.test(pin)) {
    return jsonErr_('PIN must be at least 4 numeric digits.');
  }
  var equip = normalizeRiderEquipmentGas_(payload, null);
  if (!equip.ok) {
    return jsonErr_(equip.error);
  }

  return withLock_(function () {
    var existing = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
    if (existing) {
      return jsonErr_('Rider ID "' + riderId + '" already exists.');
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
      BikeNumber: String(payload.BikeNumber || '').trim().toUpperCase(),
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
      ProfilePhotoFileID: '',
      PINHash: hashSecret_(pin),
      Status: status,
      Account_Status: status === 'APPROVED' ? 'Active' : 'Pending',
      Account_Status_Reason: '',
      RegistrationDate: now,
      ApprovedBy: status === 'APPROVED' ? String(ctx.admin.AdminEmail || ctx.admin.AdminID) : '',
      ApprovalDate: status === 'APPROVED' ? now : '',
      RejectionReason: '',
      LastLogin: '',
      CreatedAt: now,
      UpdatedAt: now,
      Is_Deleted: 'FALSE',
      ProfileLocked: 'FALSE',
      ProfileUpdatedOnceAt: ''
    });
    logActivity_('ADMIN', ctx.admin.AdminID, 'ADD_RIDER', 'Added rider ' + riderId + ' (' + fullName + ').');
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_('Riders', 'adminAddRider', riderId, ctx.admin.AdminEmail);
    }
    return jsonOk_(
      'Rider "' + fullName + '" (' + riderId + ') added successfully.',
      sanitizeRider_(findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId))
    );
  });
}

function handleAdminUpdateRider_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var targetRiderId = String(payload.RiderID || '').trim().toUpperCase();
  if (!targetRiderId) return jsonErr_('Rider ID is required.');
  var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', targetRiderId);
  if (!rider) return jsonErr_('Rider "' + targetRiderId + '" not found.');
  var equip = normalizeRiderEquipmentGas_(payload, rider);
  if (!equip.ok) {
    return jsonErr_(equip.error);
  }
  var ts = nowDubai_();
  var updates = {
    UpdatedAt: ts,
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
    SIM_Company_Other: equip.fields.SIM_Company_Other
  };
  var cols = ['FullName', 'Mobile', 'Email', 'Project', 'BikeBrand', 'BikeOwner', 'WorkLocation', 'BikeNumber'];
  for (var i = 0; i < cols.length; i++) {
    var k = cols[i];
    if (payload[k] !== undefined) {
      updates[k] = k === 'BikeNumber' ? String(payload[k]).trim().toUpperCase() : String(payload[k]).trim();
    }
  }
  var lockNote = '';
  if (payload.ProfileLocked !== undefined) {
    var nextLock = String(payload.ProfileLocked).trim().toUpperCase() === 'TRUE' ? 'TRUE' : 'FALSE';
    updates.ProfileLocked = nextLock;
    if (nextLock === 'FALSE') {
      updates.ProfileUpdatedOnceAt = '';
      lockNote = ' (unlocked Rider profile editing)';
    } else {
      updates.ProfileUpdatedOnceAt = String(rider.ProfileUpdatedOnceAt || ts);
      lockNote = ' (locked Rider profile editing)';
    }
  }
  updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, updates);
  logActivity_('ADMIN', ctx.admin.AdminID, 'UPDATE_RIDER', 'Updated rider ' + rider.RiderID + lockNote);
  if (typeof getOrBumpSyncVersion_ === 'function') {
    getOrBumpSyncVersion_('Riders', 'adminUpdateRider', rider.RiderID, ctx.admin.AdminEmail);
  }
  var msg = payload.ProfileLocked !== undefined
    ? (updates.ProfileLocked === 'FALSE' ? 'Rider profile editing unlocked.' : 'Rider profile editing locked.')
    : 'Rider updated.';
  return jsonOk_(msg, sanitizeRider_(findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', rider.RiderID)));
}

function handleGetAllBikes_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var tombMap = getActiveTombstoneMapGas_();
  var bikes = getAllRows_(FLEDX_SHEETS.BIKES).filter(function (b) {
    return String(b.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      !isRecordTombstonedGas_(FLEDX_SHEETS.BIKES, b.BikeID, tombMap, 'HARD_DELETE');
  });
  return jsonOk_('Bikes loaded.', bikes);
}

function handleAddBike_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var bikeId = String(payload.BikeID || generateId_('BIKE')).trim().toUpperCase();
    var regNo = String(payload.RegistrationNumber || '').trim().toUpperCase();
    if (findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', bikeId)) {
      return jsonErr_('Bike ID "' + bikeId + '" already exists.');
    }
    var bikes = getAllRows_(FLEDX_SHEETS.BIKES);
    if (regNo) {
      for (var i = 0; i < bikes.length; i++) {
        if (normalizePlate_(bikes[i].RegistrationNumber) === normalizePlate_(regNo)) {
          return jsonErr_('Registration Number "' + regNo + '" already exists.');
        }
      }
    }

    var rawStatus = String(payload.BikeStatus || 'AVAILABLE').trim().toUpperCase();
    var bikeStatus = ['AVAILABLE', 'PARKING', 'MAINTENANCE'].indexOf(rawStatus) !== -1 ? rawStatus : 'AVAILABLE';
    var now = nowDubai_();

    var docId = generateId_('DOC');
    var mulkiyaFileId = '';
    var mulkiyaViewLink = '';
    if (payload.MulkiyaBase64 && payload.MulkiyaMimeType) {
      var cleanB64 = String(payload.MulkiyaBase64);
      if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
      var uploaded = savePrivateDriveFileWithMeta_(
        PROP_KEYS.MULKIYA_FOLDER_ID,
        bikeId,
        bikeId + '_MULKIYA_' + (payload.MulkiyaFileName || 'mulkiya.jpg'),
        payload.MulkiyaMimeType,
        cleanB64,
        {
          fileType: 'MULKIYA',
          relatedRecordId: docId,
          relatedBikeId: bikeId,
          uploadedBy: ctx.admin.AdminEmail,
          documentStatus: 'ACTIVE'
        }
      );
      mulkiyaFileId = uploaded.fileId;
      mulkiyaViewLink = uploaded.driveViewLink;
      appendRowObj_(FLEDX_SHEETS.DOCUMENTS, {
        DocumentID: docId,
        RiderID: '',
        BikeID: bikeId,
        DocumentType: 'MULKIYA',
        DriveFileID: mulkiyaFileId,
        File_ID: mulkiyaFileId,
        Drive_View_Link: uploaded.driveViewLink,
        Drive_Download_Link: uploaded.driveDownloadLink,
        FileName: payload.MulkiyaFileName || 'mulkiya.jpg',
        UploadDate: now,
        ExpiryDate: payload.MulkiyaExpiry || '',
        ReviewStatus: 'APPROVED',
        Document_Status: 'ACTIVE',
        IsReplaced: 'FALSE',
        PreviousDocumentID: '',
        ReplacedByDocID: '',
        ReplacedBy: '',
        ReplacedAt: '',
        AdminRemarks: 'Uploaded during bike registration',
        ReviewedBy: ctx.admin.AdminEmail,
        ReviewedAt: now
      });
    }

    var mInfo = computeMulkiyaInfo_(String(payload.MulkiyaExpiry || '').trim(), mulkiyaFileId);
    var newBike = {
      BikeID: bikeId,
      BikeBrand: String(payload.BikeBrand || '').trim(),
      BikeModel: String(payload.BikeModel || '').trim(),
      RegistrationNumber: regNo,
      ChassisNumber: String(payload.ChassisNumber || '').trim(),
      EngineNumber: String(payload.EngineNumber || '').trim(),
      CurrentKM: Number(payload.CurrentKM || 0),
      BikeStatus: bikeStatus,
      BikeOwner: String(payload.BikeOwner || '').trim(),
      WorkLocation: String(payload.WorkLocation || '').trim(),
      ParkingLocation: bikeStatus === 'PARKING' ? String(payload.WorkLocation || '').trim() : '',
      MulkiyaFileID: mulkiyaFileId,
      MulkiyaExpiry: String(payload.MulkiyaExpiry || '').trim(),
      Mulkiya_Expiry_Date: mInfo.Mulkiya_Expiry_Date,
      Mulkiya_Status: mInfo.Mulkiya_Status,
      Days_To_Expiry: mInfo.Days_To_Expiry === null ? '' : mInfo.Days_To_Expiry,
      Mulkiya_Drive_File_ID: mulkiyaFileId,
      Mulkiya_View_Link: mulkiyaViewLink,
      CreatedAt: now,
      UpdatedAt: now,
      Last_Updated_At: now
    };
    appendRowObj_(FLEDX_SHEETS.BIKES, newBike);
    if (bikeStatus === 'MAINTENANCE') {
      appendRowObj_(FLEDX_SHEETS.MAINTENANCE_HISTORY, {
        MaintenanceID: generateId_('MNT'),
        BikeID: bikeId,
        RegistrationNumber: regNo,
        InspectionID: '',
        IssueSummary: 'Registered directly into MAINTENANCE status',
        Status: 'OPEN',
        ReportedBy: ctx.admin.AdminEmail,
        ResolvedBy: '',
        ResolvedAt: '',
        ResolutionNotes: '',
        CreatedAt: now
      });
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'ADD_BIKE', 'Added bike ' + bikeId + ' (' + (regNo || 'No Plate') + ') [' + bikeStatus + ']');
    return jsonOk_('Bike saved successfully.', newBike);
  });
}

function handleUpdateBike_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', payload.BikeID);
  if (!bike) return jsonErr_('Bike not found.');

  var mulkiyaFileId = bike.MulkiyaFileID;
  var mulkiyaViewLink = bike.Mulkiya_View_Link || '';
  if (payload.MulkiyaBase64 && payload.MulkiyaMimeType) {
    var cleanB64 = String(payload.MulkiyaBase64);
    if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
    var newDocId = generateId_('DOC');
    var uploaded = savePrivateDriveFileWithMeta_(
      PROP_KEYS.MULKIYA_FOLDER_ID,
      bike.BikeID,
      bike.BikeID + '_MULKIYA_' + (payload.MulkiyaFileName || 'mulkiya.pdf'),
      payload.MulkiyaMimeType,
      cleanB64,
      {
        fileType: 'MULKIYA',
        relatedRecordId: newDocId,
        relatedBikeId: bike.BikeID,
        uploadedBy: ctx.admin.AdminEmail,
        documentStatus: 'ACTIVE'
      }
    );
    mulkiyaFileId = uploaded.fileId;
    mulkiyaViewLink = uploaded.driveViewLink;
    var allDocs = getAllRows_(FLEDX_SHEETS.DOCUMENTS);
    var prevDocId = '';
    for (var dIdx = 0; dIdx < allDocs.length; dIdx++) {
      var dRow = allDocs[dIdx];
      if (String(dRow.BikeID) === String(bike.BikeID) && String(dRow.DocumentType).toUpperCase() === 'MULKIYA' && String(dRow.IsReplaced || '').toUpperCase() !== 'TRUE') {
        prevDocId = dRow.DocumentID;
        updateRowObj_(FLEDX_SHEETS.DOCUMENTS, dRow._rowIndex, {
          IsReplaced: 'TRUE',
          Document_Status: 'REPLACED',
          ReplacedByDocID: newDocId,
          ReplacedBy: ctx.admin.AdminEmail,
          ReplacedAt: nowDubai_()
        });
      }
    }
    appendRowObj_(FLEDX_SHEETS.DOCUMENTS, {
      DocumentID: newDocId,
      RiderID: '',
      BikeID: bike.BikeID,
      DocumentType: 'MULKIYA',
      DriveFileID: mulkiyaFileId,
      File_ID: mulkiyaFileId,
      Drive_View_Link: uploaded.driveViewLink,
      Drive_Download_Link: uploaded.driveDownloadLink,
      FileName: payload.MulkiyaFileName || 'mulkiya.pdf',
      UploadDate: nowDubai_(),
      ExpiryDate: payload.MulkiyaExpiry || bike.MulkiyaExpiry || '',
      ReviewStatus: 'APPROVED',
      Document_Status: 'ACTIVE',
      IsReplaced: 'FALSE',
      PreviousDocumentID: prevDocId,
      ReplacedByDocID: '',
      ReplacedBy: '',
      ReplacedAt: '',
      AdminRemarks: prevDocId ? 'Replaced Mulkiya by Admin' : 'Uploaded by Admin',
      ReviewedBy: ctx.admin.AdminEmail,
      ReviewedAt: nowDubai_()
    });
  }

  var nextExpiryVal = payload.MulkiyaExpiry !== undefined ? payload.MulkiyaExpiry : bike.MulkiyaExpiry;
  var mInfo = computeMulkiyaInfo_(nextExpiryVal, mulkiyaFileId);
  var nowTs = nowDubai_();
  updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, {
    BikeBrand: payload.BikeBrand !== undefined ? payload.BikeBrand : bike.BikeBrand,
    BikeModel: payload.BikeModel !== undefined ? payload.BikeModel : bike.BikeModel,
    RegistrationNumber: payload.RegistrationNumber !== undefined ? payload.RegistrationNumber : bike.RegistrationNumber,
    ChassisNumber: payload.ChassisNumber !== undefined ? payload.ChassisNumber : bike.ChassisNumber,
    EngineNumber: payload.EngineNumber !== undefined ? payload.EngineNumber : bike.EngineNumber,
    CurrentKM: payload.CurrentKM !== undefined ? Number(payload.CurrentKM) : bike.CurrentKM,
    BikeStatus: payload.BikeStatus !== undefined ? payload.BikeStatus : bike.BikeStatus,
    BikeOwner: payload.BikeOwner !== undefined ? payload.BikeOwner : bike.BikeOwner,
    WorkLocation: payload.WorkLocation !== undefined ? payload.WorkLocation : bike.WorkLocation,
    ParkingLocation: payload.ParkingLocation !== undefined ? payload.ParkingLocation : bike.ParkingLocation,
    MulkiyaFileID: mulkiyaFileId,
    MulkiyaExpiry: nextExpiryVal,
    Mulkiya_Expiry_Date: mInfo.Mulkiya_Expiry_Date,
    Mulkiya_Status: mInfo.Mulkiya_Status,
    Days_To_Expiry: mInfo.Days_To_Expiry === null ? '' : mInfo.Days_To_Expiry,
    Mulkiya_Drive_File_ID: mulkiyaFileId,
    Mulkiya_View_Link: mulkiyaViewLink,
    UpdatedAt: nowTs,
    Last_Updated_At: nowTs
  });
  logActivity_('ADMIN', ctx.admin.AdminID, 'UPDATE_BIKE', 'Updated bike ' + bike.BikeID);
  return jsonOk_('Bike updated.', null);
}

function handleCreateHandover_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var riderId = String(payload.RiderID || '').trim().toUpperCase();
    var bikeId = String(payload.BikeID || '').trim().toUpperCase();
    if (!riderId) return jsonErr_('Please select an approved rider for handover.');
    if (!bikeId) return jsonErr_('Please select an AVAILABLE bike for handover.');

    var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
    if (!rider || rider.Status !== 'APPROVED') return jsonErr_('Selected rider must be APPROVED.');

    var activeAssignments = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
      return String(a.AssignmentStatus || '').trim().toUpperCase() === 'ACTIVE';
    });
    var normRiderId = String(rider.RiderID || '').trim().toUpperCase();
    for (var i = 0; i < activeAssignments.length; i++) {
      if (String(activeAssignments[i].RiderID || '').trim().toUpperCase() === normRiderId) return jsonErr_('RIDER ALREADY HAS A BIKE');
      if (String(activeAssignments[i].BikeID || '').trim().toUpperCase() === bikeId) return jsonErr_('Bike already has an active assignment.');
    }

    var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', bikeId);
    if (!bike) return jsonErr_('Selected bike not found.');
    if (String(bike.BikeStatus || '').toUpperCase() !== 'AVAILABLE') {
      return jsonErr_('Selected bike is currently ' + bike.BikeStatus + '. Only AVAILABLE bikes can be handed over.');
    }

    var now = nowDubai_();
    var handoverDate = String(payload.HandoverDate || todayDubai_()).trim() || todayDubai_();
    var handoverTime = String(payload.HandoverTime || now.split(' ')[1].substring(0, 5)).trim();
    var projectVal = String(payload.Project || rider.Project || '').trim();
    var locationVal = String(payload.WorkLocation || rider.WorkLocation || bike.WorkLocation || '').trim();
    var brandVal = String(payload.BikeBrand || bike.BikeBrand || '').trim();
    var ownerVal = String(payload.BikeOwner || bike.BikeOwner || '').trim();

    var bikePhotoFileId = '';
    if (payload.BikePhotoBase64 && payload.BikePhotoMimeType) {
      var cleanB64 = String(payload.BikePhotoBase64);
      if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
      var folderKey = getProp_(PROP_KEYS.HANDOVER_FOLDER_ID) ? PROP_KEYS.HANDOVER_FOLDER_ID : PROP_KEYS.BIKE_PHOTOS_FOLDER_ID;
      bikePhotoFileId = savePrivateDriveFile_(
        folderKey,
        bike.BikeID,
        bike.BikeID + '_HANDOVER_' + (payload.BikePhotoFileName || 'handover.jpg'),
        payload.BikePhotoMimeType,
        cleanB64
      );
    }

    var hndRecord = {
      HandoverID: generateId_('HND'),
      RiderID: rider.RiderID,
      RiderName: rider.FullName,
      BikeID: bike.BikeID,
      RegistrationNumber: bike.RegistrationNumber,
      BikeBrand: brandVal,
      BikeOwner: ownerVal,
      Project: projectVal,
      WorkLocation: locationVal,
      MulkiyaGiven: String(payload.MulkiyaGiven || ''),
      HelmetGiven: String(payload.HelmetGiven || ''),
      BikePhotoFileID: bikePhotoFileId,
      HandoverDate: handoverDate,
      HandoverTime: handoverTime,
      AdminEmail: ctx.admin.AdminEmail,
      Remarks: payload.Remarks || '',
      CreatedAt: now
    };
    appendRowObj_(FLEDX_SHEETS.HANDOVER, hndRecord);

    appendRowObj_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES, {
      AssignmentID: generateId_('ASN'),
      RiderID: rider.RiderID,
      RiderName: rider.FullName,
      BikeID: bike.BikeID,
      BikeBrand: brandVal,
      RegistrationNumber: bike.RegistrationNumber,
      WorkLocation: locationVal,
      AssignedDate: handoverDate,
      AssignmentStatus: 'ACTIVE',
      UpdatedAt: now
    });

    updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, {
      BikeStatus: 'ASSIGNED',
      ParkingLocation: '',
      WorkLocation: locationVal || bike.WorkLocation,
      UpdatedAt: now
    });
    updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, {
      Project: projectVal || rider.Project,
      WorkLocation: locationVal || rider.WorkLocation,
      UpdatedAt: now
    });

    createNotification_(rider.RiderID, 'Bike Assigned', 'Bike ' + (brandVal || bike.BikeBrand) + ' (' + bike.RegistrationNumber + ') has been handed over to you.', 'BIKE_ASSIGNED');
    logActivity_('ADMIN', ctx.admin.AdminID, 'BIKE_HANDOVER', 'Handed over ' + bike.BikeID + ' to ' + rider.RiderID);
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_('Handover', 'CREATE_HANDOVER', hndRecord.HandoverID, ctx.admin.AdminEmail);
    }
    return jsonOk_('Bike handover completed successfully.', hndRecord);
  });
}

function handleCreateReceiving_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var riderId = String(payload.RiderID || '').trim().toUpperCase();
    if (!riderId) return jsonErr_('Please select a rider.');

    var active = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
      return String(a.RiderID || '').trim().toUpperCase() === riderId &&
        String(a.AssignmentStatus || '').trim().toUpperCase() === 'ACTIVE';
    })[0];
    if (!active) return jsonErr_('NO BIKE ASSIGNED');

    var rawNext = String(payload.NextBikeStatus || 'PARKING').trim().toUpperCase();
    var nextBikeStatus = ['PARKING', 'AVAILABLE', 'MAINTENANCE'].indexOf(rawNext) !== -1 ? rawNext : 'PARKING';
    var allowedParking = ['HALA CARS', 'ABU DHABI', 'MADINA ZAYED', 'DUBAI', 'AL AIN'];
    var parkingLocation = nextBikeStatus === 'PARKING' ? String(payload.ParkingLocation || '').trim().toUpperCase() : '';
    if (nextBikeStatus === 'PARKING' && allowedParking.indexOf(parkingLocation) === -1) {
      return jsonErr_('Valid Parking Location is required when Next Bike Status is Parking (HALA CARS, ABU DHABI, MADINA ZAYED, DUBAI, AL AIN).');
    }

    var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', active.BikeID);
    var now = nowDubai_();
    var rcvId = generateId_('RCV');

    var photoIds = [];
    var photoInputs = Array.isArray(payload.Photos) ? payload.Photos : [];
    if (!photoInputs.length && payload.PhotoBase64 && payload.PhotoMimeType) {
      photoInputs.push({ Base64Data: payload.PhotoBase64, MimeType: payload.PhotoMimeType, FileName: payload.PhotoFileName });
    }
    var folderKey = getProp_(PROP_KEYS.RECEIVING_FOLDER_ID) ? PROP_KEYS.RECEIVING_FOLDER_ID : PROP_KEYS.BIKE_PHOTOS_FOLDER_ID;
    for (var i = 0; i < photoInputs.length; i++) {
      var p = photoInputs[i];
      if (p && p.Base64Data && p.MimeType) {
        var cleanB64 = String(p.Base64Data);
        if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
        photoIds.push(savePrivateDriveFile_(folderKey, active.BikeID, active.BikeID + '_RCV_' + (i + 1) + '_' + (p.FileName || 'photo.jpg'), p.MimeType, cleanB64));
      }
    }

    var damageList = Array.isArray(payload.DamageChecklist) ? payload.DamageChecklist.join(', ') : String(payload.DamageChecklist || '');
    var missingList = Array.isArray(payload.MissingItemsChecklist) ? payload.MissingItemsChecklist.join(', ') : String(payload.MissingItemsChecklist || '');
    var penaltyProposed = String(payload.PenaltyProposed || '').toUpperCase() === 'TRUE' || payload.PenaltyProposed === true;
    var penaltyAmount = penaltyProposed ? Number(payload.PenaltyAmount || 0) : 0;
    var penaltyReason = penaltyProposed ? String(payload.PenaltyReason || '').trim() : '';

    var recDate = String(payload.ReceivingDate || todayDubai_()).trim() || todayDubai_();
    var recTime = String(payload.ReceivingTime || now.split(' ')[1].substring(0, 5)).trim();

    var rcvRecord = {
      ReceivingID: rcvId,
      RiderID: active.RiderID,
      RiderName: active.RiderName,
      BikeID: active.BikeID,
      RegistrationNumber: active.RegistrationNumber,
      ReceivingDate: recDate,
      ReceivingTime: recTime,
      MulkiyaReturned: String(payload.MulkiyaReturned || ''),
      HelmetReturned: String(payload.HelmetReturned || ''),
      BikeCondition: String(payload.BikeCondition || ''),
      DamageChecklist: damageList,
      MissingItemsChecklist: missingList,
      PenaltyProposed: penaltyProposed ? 'TRUE' : 'FALSE',
      PenaltyAmount: penaltyAmount,
      PenaltyReason: penaltyReason,
      NextBikeStatus: nextBikeStatus,
      ParkingLocation: parkingLocation,
      PhotoFileIDs: photoIds.join(','),
      AdminEmail: ctx.admin.AdminEmail,
      Remarks: String(payload.Remarks || ''),
      CreatedAt: now
    };
    appendRowObj_(FLEDX_SHEETS.RECEIVING, rcvRecord);

    updateRowObj_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES, active._rowIndex, {
      AssignmentStatus: 'INACTIVE',
      UpdatedAt: now
    });
    if (bike) {
      updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, {
        BikeStatus: nextBikeStatus,
        ParkingLocation: parkingLocation,
        WorkLocation: parkingLocation || bike.WorkLocation,
        UpdatedAt: now
      });
    }

    if (nextBikeStatus === 'MAINTENANCE') {
      appendRowObj_(FLEDX_SHEETS.MAINTENANCE_HISTORY, {
        MaintenanceID: generateId_('MNT'),
        BikeID: active.BikeID,
        RegistrationNumber: active.RegistrationNumber,
        InspectionID: '',
        IssueSummary: [payload.BikeCondition, damageList, missingList, payload.Remarks].filter(Boolean).join(' · ') || 'Moved to maintenance via Receiving',
        Status: 'OPEN',
        ReportedBy: ctx.admin.AdminEmail,
        ResolvedBy: '',
        ResolvedAt: '',
        ResolutionNotes: '',
        CreatedAt: now
      });
    }

    if (penaltyProposed && penaltyAmount > 0) {
      var penId = generateId_('PEN');
      var penReason = penaltyReason || 'Receiving damage/missing item proposal';
      appendRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, {
        PenaltyID: penId,
        PenaltyDate: recDate,
        Source: 'RECEIVING',
        ReferenceID: rcvId,
        RiderID: active.RiderID,
        RiderName: active.RiderName,
        BikeID: active.BikeID,
        RegistrationNumber: active.RegistrationNumber,
        ProposedAmount: penaltyAmount,
        FinalAmount: penaltyAmount,
        PaidAmount: 0,
        OutstandingBalance: 0,
        PaymentStatus: 'N/A',
        Reason: penReason,
        Description: [damageList, missingList, payload.Remarks].filter(Boolean).join(' · '),
        ApprovalStatus: 'PENDING',
        RejectionReason: '',
        ProposedBy: ctx.admin.AdminEmail,
        ReviewedBy: '',
        ReviewedAt: '',
        PaidAt: '',
        AdminRemarks: '',
        CreatedAt: now,
        UpdatedAt: now,
        Is_Deleted: 'FALSE'
      });
      createNotification_(
        active.RiderID,
        'New Penalty Proposed (Pending Admin Approval)',
        'Penalty ' + penId + ' for ' + penaltyAmount + ' AED (' + penReason + ') was proposed during bike receiving and awaits Admin approval.',
        'PENALTY_PROPOSED'
      );
    }

    createNotification_(active.RiderID, 'Bike Received', 'Bike ' + active.RegistrationNumber + ' has been received back by FLEDX.', 'BIKE_RECEIVED');
    logActivity_('ADMIN', ctx.admin.AdminID, 'BIKE_RECEIVING', 'Received ' + active.BikeID + ' from ' + active.RiderID + ' -> ' + nextBikeStatus);
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_('Receiving', 'CREATE_RECEIVING', rcvId, ctx.admin.AdminEmail);
    }
    return jsonOk_('Bike received and rider bike access closed.', rcvRecord);
  });
}

function handleCreateBikeInspection_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var bikeId = String(payload.BikeID || '').trim().toUpperCase();
    if (!bikeId) return jsonErr_('Please select a bike to inspect.');
    var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', bikeId);
    if (!bike) return jsonErr_('Selected bike not found.');

    var now = nowDubai_();
    var inspId = generateId_('INS');
    var photoIds = [];
    var photoInputs = Array.isArray(payload.Photos) ? payload.Photos : [];
    var folderKey = getProp_(PROP_KEYS.INSPECTION_FOLDER_ID) ? PROP_KEYS.INSPECTION_FOLDER_ID : PROP_KEYS.BIKE_PHOTOS_FOLDER_ID;
    for (var i = 0; i < photoInputs.length; i++) {
      var p = photoInputs[i];
      if (p && p.Base64Data && p.MimeType) {
        var cleanB64 = String(p.Base64Data);
        if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
        photoIds.push(savePrivateDriveFile_(folderKey, bike.BikeID, bike.BikeID + '_INS_' + (i + 1) + '_' + (p.FileName || 'insp.jpg'), p.MimeType, cleanB64));
      }
    }

    var issues = Array.isArray(payload.IssueChecklist) ? payload.IssueChecklist.join(', ') : String(payload.IssueChecklist || '');
    var rawNext = String(payload.NextBikeStatus || '').trim().toUpperCase();
    var validNext = ['AVAILABLE', 'MAINTENANCE', 'PARKING'].indexOf(rawNext) !== -1 ? rawNext : '';

    var record = {
      InspectionID: inspId,
      BikeID: bike.BikeID,
      RegistrationNumber: bike.RegistrationNumber,
      BikeBrand: bike.BikeBrand,
      InspectionResult: String(payload.InspectionResult || ''),
      IssueChecklist: issues,
      Description: String(payload.Description || ''),
      Remarks: String(payload.Remarks || ''),
      NextBikeStatus: validNext || bike.BikeStatus,
      PhotoFileIDs: photoIds.join(','),
      InspectedBy: ctx.admin.AdminEmail,
      InspectionDate: todayDubai_(),
      CreatedAt: now
    };
    appendRowObj_(FLEDX_SHEETS.BIKE_INSPECTIONS, record);

    if (validNext) {
      updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, { BikeStatus: validNext, UpdatedAt: now });
    }
    if (validNext === 'MAINTENANCE' || String(payload.InspectionResult || '') === 'Maintenance Required') {
      appendRowObj_(FLEDX_SHEETS.MAINTENANCE_HISTORY, {
        MaintenanceID: generateId_('MNT'),
        BikeID: bike.BikeID,
        RegistrationNumber: bike.RegistrationNumber,
        InspectionID: inspId,
        IssueSummary: [payload.InspectionResult, issues, payload.Description, payload.Remarks].filter(Boolean).join(' · ') || 'Inspection flagged maintenance',
        Status: 'OPEN',
        ReportedBy: ctx.admin.AdminEmail,
        ResolvedBy: '',
        ResolvedAt: '',
        ResolutionNotes: '',
        CreatedAt: now
      });
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'BIKE_INSPECTION', 'Inspected ' + bike.BikeID + ' -> ' + record.NextBikeStatus);
    return jsonOk_('Bike inspection saved.', record);
  });
}

function handleGetBikeInspections_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Bike inspections loaded.', getAllRows_(FLEDX_SHEETS.BIKE_INSPECTIONS).reverse());
}

function handleGetMaintenanceHistory_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Maintenance history loaded.', getAllRows_(FLEDX_SHEETS.MAINTENANCE_HISTORY).reverse());
}

function handleResolveMaintenance_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var bikeId = String(payload.BikeID || '').trim().toUpperCase();
  var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', bikeId);
  if (!bike) return jsonErr_('Bike not found.');
  var now = nowDubai_();
  var nextStatus = String(payload.NextBikeStatus || 'AVAILABLE').toUpperCase();
  if (['AVAILABLE', 'PARKING'].indexOf(nextStatus) === -1) nextStatus = 'AVAILABLE';
  updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, { BikeStatus: nextStatus, UpdatedAt: now });
  var rows = getAllRows_(FLEDX_SHEETS.MAINTENANCE_HISTORY);
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].BikeID).toUpperCase() === bikeId && rows[i].Status === 'OPEN') {
      updateRowObj_(FLEDX_SHEETS.MAINTENANCE_HISTORY, rows[i]._rowIndex, {
        Status: 'COMPLETED',
        ResolvedBy: ctx.admin.AdminEmail,
        ResolvedAt: now,
        ResolutionNotes: String(payload.ResolutionNotes || '')
      });
    }
  }
  logActivity_('ADMIN', ctx.admin.AdminID, 'RESOLVE_MAINTENANCE', 'Marked ' + bikeId + ' as ' + nextStatus);
  return jsonOk_('Bike ' + bikeId + ' marked ' + nextStatus + '.', null);
}

function handleGetPenaltyRecords_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var rows = getAllRows_(FLEDX_SHEETS.PENALTY_RECORDS)
    .filter(isPenaltyNotDeletedGas_)
    .map(normalizePenaltyRecordGas_)
    .reverse();
  return jsonOk_('Penalty records loaded.', rows);
}

function handleCreatePenalty_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var riderId = String(payload.RiderID || '').trim().toUpperCase();
    if (!riderId) return jsonErr_('Please select a Rider.');
    var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
    if (!rider || String(rider.Is_Deleted || '').toUpperCase() === 'TRUE') {
      return jsonErr_('Rider "' + riderId + '" not found.');
    }
    var amount = roundAedGas_(payload.ProposedAmount !== undefined ? payload.ProposedAmount : (payload.Amount !== undefined ? payload.Amount : payload.FinalAmount));
    if (!isFinite(amount) || amount <= 0) return jsonErr_('Penalty amount must be greater than 0 AED.');
    var reason = String(payload.Reason || '').trim();
    if (!reason) return jsonErr_('Penalty reason is required.');

    var bikeId = String(payload.BikeID || '').trim().toUpperCase();
    var bike = bikeId ? findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', bikeId) : getActiveBikeForRider_(riderId);
    var now = nowDubai_();
    var penaltyDate = String(payload.PenaltyDate || todayDubai_()).trim().slice(0, 10) || todayDubai_();
    var penId = generateId_('PEN');

    var record = {
      PenaltyID: penId,
      PenaltyDate: penaltyDate,
      Source: String(payload.Source || 'ADMIN_MANUAL').trim().toUpperCase(),
      ReferenceID: String(payload.ReferenceID || '').trim(),
      RiderID: rider.RiderID,
      RiderName: rider.FullName || rider.RiderID,
      BikeID: bike ? String(bike.BikeID || '') : bikeId,
      RegistrationNumber: bike ? String(bike.RegistrationNumber || '') : String(payload.RegistrationNumber || ''),
      ProposedAmount: amount,
      FinalAmount: amount,
      PaidAmount: 0,
      OutstandingBalance: 0,
      PaymentStatus: 'N/A',
      Reason: reason,
      Description: String(payload.Description || '').trim(),
      ApprovalStatus: 'PENDING',
      RejectionReason: '',
      ProposedBy: ctx.admin.AdminEmail || ctx.admin.AdminID,
      ReviewedBy: '',
      ReviewedAt: '',
      PaidAt: '',
      AdminRemarks: String(payload.AdminRemarks || '').trim(),
      CreatedAt: now,
      UpdatedAt: now,
      Is_Deleted: 'FALSE'
    };
    appendRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, record);
    createNotification_(
      rider.RiderID,
      'New Penalty Proposed (Pending Admin Approval)',
      'Penalty ' + penId + ' for ' + amount + ' AED (' + reason + ') was proposed and is awaiting Admin approval.',
      'PENALTY_PROPOSED'
    );
    logActivity_('ADMIN', ctx.admin.AdminID, 'CREATE_PENALTY', 'Proposed ' + penId + ' for ' + rider.RiderID + ': ' + amount + ' AED');
    return jsonOk_('Penalty proposal created with status PENDING ADMIN APPROVAL.', normalizePenaltyRecordGas_(record));
  });
}

function handleReviewPenalty_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var pen = findRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, 'PenaltyID', payload.PenaltyID);
    if (!pen) return jsonErr_('Penalty record not found.');
    var status = String(payload.ApprovalStatus || '').trim().toUpperCase();
    if (['APPROVED', 'REJECTED', 'CANCELLED', 'DISPUTED'].indexOf(status) === -1) {
      return jsonErr_('ApprovalStatus must be APPROVED, REJECTED, CANCELLED, or DISPUTED.');
    }
    var remarks = String(payload.AdminRemarks || '').trim();
    var rejReason = String(payload.RejectionReason || remarks || '').trim();
    if (status === 'REJECTED' && !rejReason) {
      return jsonErr_('Rejection reason is required when rejecting a penalty.');
    }
    var finalAmt = payload.FinalAmount !== undefined && payload.FinalAmount !== ''
      ? roundAedGas_(payload.FinalAmount)
      : roundAedGas_(pen.FinalAmount || pen.ProposedAmount || 0);
    if (!isFinite(finalAmt) || finalAmt < 0) return jsonErr_('Invalid FinalAmount.');

    var now = nowDubai_();
    var updates = {
      ApprovalStatus: status,
      FinalAmount: finalAmt,
      AdminRemarks: remarks || rejReason || String(pen.AdminRemarks || ''),
      ReviewedBy: ctx.admin.AdminEmail || ctx.admin.AdminID,
      ReviewedAt: now,
      UpdatedAt: now
    };
    if (status === 'REJECTED') {
      updates.RejectionReason = rejReason;
      updates.PaidAmount = 0;
      updates.OutstandingBalance = 0;
      updates.PaymentStatus = 'N/A';
    } else if (status === 'CANCELLED') {
      updates.PaidAmount = 0;
      updates.OutstandingBalance = 0;
      updates.PaymentStatus = 'CANCELLED';
    } else {
      updates.RejectionReason = '';
      var curPaid = Math.min(finalAmt, Math.max(0, roundAedGas_(pen.PaidAmount || 0)));
      updates.PaidAmount = curPaid;
      updates.OutstandingBalance = roundAedGas_(Math.max(0, finalAmt - curPaid));
      updates.PaymentStatus = finalAmt > 0 && curPaid >= finalAmt ? 'PAID' : (curPaid > 0 ? 'PARTIALLY_PAID' : 'UNPAID');
    }

    updateRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, pen._rowIndex, updates);
    if (pen.RiderID) {
      if (status === 'APPROVED') {
        createNotification_(pen.RiderID, 'Penalty Approved', 'Penalty ' + pen.PenaltyID + ' of ' + finalAmt + ' AED (' + pen.Reason + ') was approved by Admin.', 'PENALTY_APPROVED');
      } else if (status === 'REJECTED') {
        createNotification_(pen.RiderID, 'Penalty Rejected', 'Penalty ' + pen.PenaltyID + ' (' + pen.Reason + ') was rejected by Admin. Reason: ' + rejReason, 'PENALTY_REJECTED');
      } else if (status === 'CANCELLED') {
        createNotification_(pen.RiderID, 'Penalty Cancelled', 'Penalty ' + pen.PenaltyID + ' (' + pen.Reason + ') was cancelled by Admin.', 'PENALTY_CANCELLED');
      } else if (status === 'DISPUTED') {
        createNotification_(pen.RiderID, 'Penalty Marked Disputed', 'Penalty ' + pen.PenaltyID + ' (' + pen.Reason + ') status updated to DISPUTED by Admin.', 'PENALTY_UPDATED');
      }
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'REVIEW_PENALTY', pen.PenaltyID + ' -> ' + status);
    var updated = findRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, 'PenaltyID', pen.PenaltyID);
    return jsonOk_('Penalty ' + status.toLowerCase() + '.', normalizePenaltyRecordGas_(updated || pen));
  });
}

function handleRecordPenaltyPayment_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var pen = findRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, 'PenaltyID', payload.PenaltyID);
    if (!pen) return jsonErr_('Penalty record not found.');
    var appStatus = String(pen.ApprovalStatus || 'PENDING').trim().toUpperCase();
    if (['APPROVED', 'DISPUTED'].indexOf(appStatus) === -1) {
      return jsonErr_('Cannot record payment when penalty status is ' + appStatus + '. Approve the penalty first.');
    }
    var finalAmt = roundAedGas_(pen.FinalAmount || pen.ProposedAmount || 0);
    var markFull = payload.MarkFullPaid === true || String(payload.MarkFullPaid || '').toUpperCase() === 'TRUE';
    var newPaid = markFull
      ? finalAmt
      : (payload.PaymentDelta !== undefined
          ? roundAedGas_(Number(pen.PaidAmount || 0) + Number(payload.PaymentDelta || 0))
          : roundAedGas_(payload.PaidAmount || 0));
    if (!isFinite(newPaid) || newPaid < 0) return jsonErr_('Paid amount cannot be negative.');
    if (newPaid > finalAmt) newPaid = finalAmt;
    var outstanding = roundAedGas_(Math.max(0, finalAmt - newPaid));
    var payStatus = finalAmt > 0 && newPaid >= finalAmt ? 'PAID' : (newPaid > 0 ? 'PARTIALLY_PAID' : 'UNPAID');
    var now = nowDubai_();

    var updates = {
      PaidAmount: newPaid,
      OutstandingBalance: outstanding,
      PaymentStatus: payStatus,
      PaidAt: (payStatus === 'PAID' || payStatus === 'PARTIALLY_PAID') ? String(payload.PaidAt || now).trim() : '',
      UpdatedAt: now
    };
    if (payload.AdminRemarks !== undefined) {
      updates.AdminRemarks = String(payload.AdminRemarks).trim();
    }
    updateRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, pen._rowIndex, updates);

    if (pen.RiderID) {
      createNotification_(
        pen.RiderID,
        payStatus === 'PAID' ? 'Penalty Marked Paid' : 'Penalty Payment Updated',
        payStatus === 'PAID'
          ? 'Penalty ' + pen.PenaltyID + ' (' + finalAmt + ' AED · ' + pen.Reason + ') has been marked PAID.'
          : 'Payment recorded on Penalty ' + pen.PenaltyID + ': ' + newPaid + ' AED paid, ' + outstanding + ' AED outstanding.',
        payStatus === 'PAID' ? 'PENALTY_PAID' : 'PENALTY_UPDATED'
      );
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'PENALTY_PAYMENT', pen.PenaltyID + ' -> ' + payStatus + ' (' + newPaid + '/' + finalAmt + ' AED)');
    var updated = findRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, 'PenaltyID', pen.PenaltyID);
    return jsonOk_('Penalty payment updated.', normalizePenaltyRecordGas_(updated || pen));
  });
}

function handleUpdatePenaltyRecord_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var pen = findRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, 'PenaltyID', payload.PenaltyID);
    if (!pen) return jsonErr_('Penalty record not found.');
    var now = nowDubai_();
    var updates = { UpdatedAt: now };
    if (payload.Reason !== undefined && String(payload.Reason).trim()) updates.Reason = String(payload.Reason).trim();
    if (payload.Description !== undefined) updates.Description = String(payload.Description).trim();
    if (payload.PenaltyDate !== undefined && String(payload.PenaltyDate).trim()) updates.PenaltyDate = String(payload.PenaltyDate).trim().slice(0, 10);
    if (payload.FinalAmount !== undefined && payload.FinalAmount !== '') {
      var amt = roundAedGas_(payload.FinalAmount);
      if (!isFinite(amt) || amt < 0) return jsonErr_('Invalid amount.');
      updates.FinalAmount = amt;
    }
    if (payload.AdminRemarks !== undefined) updates.AdminRemarks = String(payload.AdminRemarks).trim();
    if (payload.ApprovalStatus !== undefined && String(payload.ApprovalStatus).trim()) {
      var nextStatus = String(payload.ApprovalStatus).trim().toUpperCase();
      if (['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED', 'DISPUTED'].indexOf(nextStatus) === -1) {
        return jsonErr_('Invalid penalty status.');
      }
      if (nextStatus === 'REJECTED' && !String(payload.RejectionReason || payload.AdminRemarks || pen.AdminRemarks || '').trim()) {
        return jsonErr_('Rejection reason is required when rejecting a penalty.');
      }
      updates.ApprovalStatus = nextStatus;
      if (nextStatus === 'REJECTED') {
        updates.RejectionReason = String(payload.RejectionReason || payload.AdminRemarks || pen.AdminRemarks || '').trim();
      }
    }
    var merged = {};
    for (var k in pen) merged[k] = pen[k];
    for (var uk in updates) merged[uk] = updates[uk];
    var normalized = normalizePenaltyRecordGas_(merged);
    updates.PaidAmount = normalized.PaidAmount;
    updates.OutstandingBalance = normalized.OutstandingBalance;
    updates.PaymentStatus = normalized.PaymentStatus;
    updateRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, pen._rowIndex, updates);

    if (pen.RiderID) {
      var st = String(merged.ApprovalStatus || '');
      createNotification_(
        pen.RiderID,
        st === 'CANCELLED' ? 'Penalty Cancelled' : 'Penalty Record Updated',
        'Penalty ' + pen.PenaltyID + ' (' + normalized.Reason + ') was updated by Admin. Status: ' + normalized.DisplayStatus + ', Amount: ' + normalized.FinalAmount + ' AED.',
        st === 'CANCELLED' ? 'PENALTY_CANCELLED' : 'PENALTY_UPDATED'
      );
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'UPDATE_PENALTY', 'Updated ' + pen.PenaltyID);
    return jsonOk_('Penalty record updated.', normalized);
  });
}

function handleGetLiveAssignments_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var tombMap = getActiveTombstoneMapGas_();
  var active = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
    return a.AssignmentStatus === 'ACTIVE' &&
      String(a.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      !isRecordTombstonedGas_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES, a.AssignmentID, tombMap, 'HARD_DELETE');
  });
  var handovers = getAllRows_(FLEDX_SHEETS.HANDOVER).filter(function (h) {
    return String(h.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      !isRecordTombstonedGas_(FLEDX_SHEETS.HANDOVER, h.HandoverID, tombMap, 'HARD_DELETE');
  }).reverse();
  var receivings = getAllRows_(FLEDX_SHEETS.RECEIVING).filter(function (r) {
    return String(r.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      !isRecordTombstonedGas_(FLEDX_SHEETS.RECEIVING, r.ReceivingID, tombMap, 'HARD_DELETE');
  }).reverse();
  return jsonOk_('Live assignments loaded.', {
    active: active,
    handovers: handovers,
    receivings: receivings
  });
}

function handleGetAllDocuments_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var tombMap = getActiveTombstoneMapGas_();
  var docs = getAllRows_(FLEDX_SHEETS.DOCUMENTS).filter(function (d) {
    return String(d.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      !isRecordTombstonedGas_(FLEDX_SHEETS.DOCUMENTS, d.DocumentID, tombMap, 'HARD_DELETE');
  }).map(function (d) {
    var copy = {};
    for (var k in d) {
      if (Object.prototype.hasOwnProperty.call(d, k)) copy[k] = d[k];
    }
    var fid = String(d.DriveFileID || d.DRIVE_FILE_ID || d.File_ID || d.FileID || '').trim();
    copy.DocumentType = normalizeDocTypeGas_(d.DocumentType);
    copy.DriveFileID = fid;
    copy.File_ID = fid;
    copy.UploadDate = formatDubaiStrGas_(d.UploadDate || d.UploadedAt || '');
    copy.ExpiryDate = d.ExpiryDate ? String(d.ExpiryDate).slice(0, 10) : '';
    return copy;
  }).reverse();
  return jsonOk_('Documents loaded.', docs);
}

function handleGetDriveFilesRegistry_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Drive file registry loaded.', getAllRows_(FLEDX_SHEETS.DRIVE_FILES).reverse());
}

function handleRunMulkiyaExpiryCheck_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var res = checkMulkiyaExpiryDaily_();
  logActivity_('ADMIN', ctx.admin.AdminID, 'MULKIYA_EXPIRY_CHECK', 'Checked ' + res.checkedBikes + ' bikes (' + res.notificationsCreated + ' alerts).');
  return jsonOk_('Mulkiya expiry check complete.', res);
}

function handleReplaceDocument_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var targetDocId = String(payload.DocumentID || '').trim();
    var fileName = String(payload.FileName || 'replacement.pdf').trim();
    var mimeType = inferMimeType_(payload.MimeType, fileName);
    var base64Data = String(payload.Base64Data || '').trim();
    var expiryDate = String(payload.ExpiryDate || '').trim();
    var adminRemarks = String(payload.AdminRemarks || 'Uploaded by Admin').trim();
    if (!base64Data) return jsonErr_('Document file payload is required.');

    var oldDoc = targetDocId ? findRowObj_(FLEDX_SHEETS.DOCUMENTS, 'DocumentID', targetDocId) : null;
    var docType = normalizeDocTypeGas_((oldDoc && oldDoc.DocumentType) || payload.DocumentType || 'MULKIYA');
    var bikeId = String((oldDoc && oldDoc.BikeID) || payload.BikeID || '').trim().toUpperCase();
    var riderId = String((oldDoc && oldDoc.RiderID) || payload.RiderID || '').trim().toUpperCase();
    if (!oldDoc && !bikeId && !riderId) return jsonErr_('Document, Bike ID, or Rider ID is required.');

    var now = nowDubai_();
    var newDocId = generateId_('DOC');
    var rootProp = docType === 'MULKIYA' ? PROP_KEYS.MULKIYA_FOLDER_ID : PROP_KEYS.DOCS_FOLDER_ID;
    var subFolder = bikeId || riderId || 'GENERAL';
    var uploaded = savePrivateDriveFileWithMeta_(
      rootProp,
      subFolder,
      subFolder + '_' + docType + '_' + fileName,
      mimeType,
      base64Data,
      {
        fileType: docType,
        relatedRecordId: newDocId,
        relatedRiderId: riderId,
        relatedBikeId: bikeId,
        uploadedBy: ctx.admin.AdminEmail,
        documentStatus: 'ACTIVE'
      }
    );

    var allDocs = getAllRows_(FLEDX_SHEETS.DOCUMENTS);
    var prevId = '';
    for (var i = 0; i < allDocs.length; i++) {
      var d = allDocs[i];
      var match = (oldDoc && d.DocumentID === oldDoc.DocumentID) || (docType === 'MULKIYA' && bikeId && String(d.BikeID).toUpperCase() === bikeId && normalizeDocTypeGas_(d.DocumentType) === 'MULKIYA' && String(d.IsReplaced || '').toUpperCase() !== 'TRUE');
      if (match) {
        if (!prevId) prevId = d.DocumentID;
        updateRowObj_(FLEDX_SHEETS.DOCUMENTS, d._rowIndex, {
          IsReplaced: 'TRUE',
          Document_Status: 'REPLACED',
          ReplacedAt: now,
          ReplacedBy: ctx.admin.AdminEmail,
          ReplacedByDocID: newDocId
        });
      }
    }

    var nextExpiry = expiryDate || (oldDoc && oldDoc.ExpiryDate) || '';
    var newDoc = {
      DocumentID: newDocId,
      RiderID: riderId,
      BikeID: bikeId,
      DocumentType: docType,
      DriveFileID: uploaded.fileId,
      File_ID: uploaded.fileId,
      Drive_View_Link: uploaded.driveViewLink,
      Drive_Download_Link: uploaded.driveDownloadLink,
      FileName: fileName,
      UploadDate: now,
      ExpiryDate: nextExpiry,
      ReviewStatus: 'APPROVED',
      Document_Status: 'ACTIVE',
      IsReplaced: 'FALSE',
      PreviousDocumentID: prevId || targetDocId || '',
      ReplacedByDocID: '',
      ReplacedBy: '',
      ReplacedAt: '',
      AdminRemarks: adminRemarks,
      ReviewedBy: ctx.admin.AdminEmail,
      ReviewedAt: now
    };
    appendRowObj_(FLEDX_SHEETS.DOCUMENTS, newDoc);

    if (docType === 'MULKIYA' && bikeId) {
      var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', bikeId);
      if (bike) {
        var mInfo = computeMulkiyaInfo_(nextExpiry, uploaded.fileId);
        updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, {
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
    } else if (riderId) {
      createNotification_(
        riderId,
        oldDoc ? 'Document Updated' : 'New Document Uploaded',
        'Admin ' + (oldDoc ? 'updated' : 'uploaded') + ' your ' + docType + ' document (' + fileName + ').',
        'DOCUMENT_APPROVED'
      );
    }

    bumpSyncVersionSafe_('Documents', 'replaceDocument');
    logActivity_('ADMIN', ctx.admin.AdminID, oldDoc ? 'REPLACE_DOCUMENT' : 'UPLOAD_DOCUMENT', (oldDoc ? 'Replaced ' : 'Uploaded ') + docType + ' -> ' + newDocId);
    return jsonOk_(oldDoc ? 'Document replaced successfully and previous version preserved in history.' : 'Document uploaded and assigned successfully.', newDoc);
  });
}

function handleReviewDocument_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var doc = findRowObj_(FLEDX_SHEETS.DOCUMENTS, 'DocumentID', payload.DocumentID);
  if (!doc) return jsonErr_('Document not found.');
  var status = String(payload.ReviewStatus || '').trim();
  if (['APPROVED', 'REJECTED', 'EXPIRED'].indexOf(status) === -1) return jsonErr_('Invalid review status.');
  updateRowObj_(FLEDX_SHEETS.DOCUMENTS, doc._rowIndex, {
    ReviewStatus: status,
    Document_Status: status === 'APPROVED' ? 'ACTIVE' : status,
    AdminRemarks: payload.AdminRemarks || '',
    ReviewedBy: ctx.admin.AdminEmail,
    ReviewedAt: nowDubai_()
  });
  if (doc.RiderID) {
    createNotification_(doc.RiderID, 'Document ' + status, 'Your ' + doc.DocumentType + ' was marked ' + status + '.', 'DOCUMENT_' + status);
  }
  logActivity_('ADMIN', ctx.admin.AdminID, 'REVIEW_DOCUMENT', doc.DocumentID + ' -> ' + status);
  return jsonOk_('Document review saved.', null);
}

function handleGetAllRequests_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Requests loaded.', getAllRows_(FLEDX_SHEETS.REQUESTS).reverse());
}

function handleReviewRequest_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var reqRow = findRowObj_(FLEDX_SHEETS.REQUESTS, 'RequestID', payload.RequestID);
  if (!reqRow) return jsonErr_('Request not found.');
  var status = String(payload.Status || 'APPROVED').trim();
  updateRowObj_(FLEDX_SHEETS.REQUESTS, reqRow._rowIndex, {
    Status: status,
    AdminRemarks: String(payload.AdminRemarks || ''),
    UpdatedAt: nowDubai_()
  });
  createNotification_(reqRow.RiderID, 'Request ' + status, 'Your ' + reqRow.RequestType + ' request is now ' + status + '.', 'REQUEST_UPDATE');
  logActivity_('ADMIN', ctx.admin.AdminID, 'REVIEW_REQUEST', reqRow.RequestID + ' -> ' + status);
  return jsonOk_('Request updated.', null);
}

function handleGetOilBaselines_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Oil baseline entries loaded.', getAllRows_(FLEDX_SHEETS.OIL_BASELINE_KM).reverse());
}

function handleAddOilBaseline_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var rawPlate = String(payload.RegistrationNumber || '').trim().toUpperCase();
    var rawBikeId = String(payload.BikeID || '').trim().toUpperCase();
    var oldKm = Number(payload.OldKM);
    var serviceDate = String(payload.ServiceDate || todayDubai_()).slice(0, 10);
    if (!rawPlate && !rawBikeId) return jsonErr_('Bike Number (Registration Number) is required.');
    if (isNaN(oldKm) || oldKm < 0) return jsonErr_('Enter a valid numeric Old KM.');

    var bikes = getAllRows_(FLEDX_SHEETS.BIKES);
    var matchedBike = bikes.filter(function (b) {
      return (rawBikeId && String(b.BikeID).toUpperCase() === rawBikeId) || (rawPlate && normalizePlate_(b.RegistrationNumber) === normalizePlate_(rawPlate));
    })[0];

    var now = nowDubai_();
    var entry = {
      BaselineID: generateId_('BASE'),
      BikeID: matchedBike ? matchedBike.BikeID : rawBikeId,
      RegistrationNumber: matchedBike ? matchedBike.RegistrationNumber : rawPlate,
      OldKM: oldKm,
      ServiceDate: serviceDate,
      Notes: String(payload.Notes || 'Admin added Old KM entry'),
      AddedBy: ctx.admin.AdminEmail,
      CreatedAt: now
    };
    appendRowObj_(FLEDX_SHEETS.OIL_BASELINE_KM, entry);
    if (matchedBike && oldKm > Number(matchedBike.CurrentKM || 0)) {
      updateRowObj_(FLEDX_SHEETS.BIKES, matchedBike._rowIndex, { CurrentKM: oldKm, UpdatedAt: now });
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'ADD_OIL_BASELINE', 'Added Old KM ' + oldKm + ' for ' + entry.RegistrationNumber);
    return jsonOk_('Old KM entry added.', entry);
  });
}

function handleDeleteOilBaseline_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var row = findRowObj_(FLEDX_SHEETS.OIL_BASELINE_KM, 'BaselineID', payload.BaselineID);
  if (!row) return jsonErr_('Baseline entry not found.');
  getSpreadsheet_().getSheetByName(FLEDX_SHEETS.OIL_BASELINE_KM).deleteRow(row._rowIndex);
  logActivity_('ADMIN', ctx.admin.AdminID, 'DELETE_OIL_BASELINE', 'Deleted baseline ' + payload.BaselineID);
  return jsonOk_('Baseline entry deleted.', null);
}

function handleGetOilChangeRequests_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Oil change requests loaded.', getAllRows_(FLEDX_SHEETS.OIL_CHANGE).map(enrichOilChangeRow_).reverse());
}

function handleGetMechanicAssignments_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Mechanic assignments loaded.', getAllRows_(FLEDX_SHEETS.MECHANIC_ASSIGNMENTS).reverse());
}

function handleAdminAssignOilMechanic_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var oilRow = findOilRowById_(payload.Request_ID || payload.RequestID);
    if (!oilRow) return jsonErr_('Oil change request not found.');
    var mechId = String(payload.Mechanic_ID || payload.MechanicID || '').trim().toUpperCase();
    if (!mechId) return jsonErr_('Please select an active Oil Change Mechanic.');

    var wf = mapLegacyOilStatus_(oilRow.Workflow_Status || oilRow.RequestStatus);
    if (['APPROVED_WAITING_MECHANIC', 'MECHANIC_ACCEPTED', 'RETURNED_FOR_CORRECTION'].indexOf(wf) === -1) {
      return jsonErr_('Cannot assign mechanic when request is in status ' + wf + '.');
    }
    var mech = findMechanicById_(mechId);
    if (!mech) return jsonErr_('Mechanic "' + mechId + '" not found.');
    if (String(mech.Status || '').toUpperCase() !== 'APPROVED' || String(mech.IsActive || 'TRUE').toUpperCase() === 'FALSE') {
      return jsonErr_('Mechanic "' + mechId + '" is not active.');
    }
    var mechRole = String(mech.Role || 'WORKSHOP_MECHANIC').trim().toUpperCase();
    if (mechRole && ['OIL_CHANGE_MECHANIC', 'WORKSHOP_MECHANIC'].indexOf(mechRole) === -1) {
      return jsonErr_('Mechanic "' + mechId + '" has an unsupported role (' + mechRole + ').');
    }

    var now = nowDubai_();
    var adminId = ctx.admin.AdminEmail || ctx.admin.AdminID;
    var reqId = oilRow.Request_ID || oilRow.RequestID;
    updateRowObj_(FLEDX_SHEETS.OIL_CHANGE, oilRow._rowIndex, {
      Mechanic_ID: mechId,
      Mechanic_Name: mech.FullName || mechId,
      Mechanic_Assigned_Date: now,
      Updated_At: now
    });
    var assignment = upsertOilMechanicAssignment_({
      requestId: reqId,
      bikeId: oilRow.Bike_ID || oilRow.BikeID || '',
      registrationNumber: oilRow.Registration_Number || oilRow.RegistrationNumber || '',
      riderId: oilRow.Rider_ID || oilRow.RiderID || '',
      mechId: mechId,
      mechName: mech.FullName || mechId,
      assignedBy: adminId,
      assignmentStatus: 'ASSIGNED',
      notes: String(payload.Notes || '').trim()
    });
    createNotification_(mechId, 'New Oil Change Job Assigned', 'Bike ' + (oilRow.Registration_Number || oilRow.Bike_ID) + ' · Request ' + reqId + ' assigned to you.', 'OIL_JOB_ASSIGNED');
    createNotification_(String(oilRow.Rider_ID || oilRow.RiderID), 'Oil Change Mechanic Assigned', 'Mechanic ' + mech.FullName + ' (' + mechId + ') was assigned to your oil change request (' + reqId + ').', 'OIL_MECHANIC_ASSIGNED');
    logActivity_('ADMIN', ctx.admin.AdminID, 'OIL_ASSIGN_MECHANIC', 'Assigned ' + reqId + ' to ' + mechId);
    return jsonOk_('Assigned request ' + reqId + ' to ' + mech.FullName + ' (' + mechId + ').', {
      oilRow: enrichOilChangeRow_(findOilRowById_(reqId)),
      assignment: assignment
    });
  });
}

function handleAdminReviewOilRequest_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var oilRow = findOilRowById_(payload.Request_ID || payload.RequestID);
    if (!oilRow) return jsonErr_('Oil change request not found.');
    var wf = mapLegacyOilStatus_(oilRow.Workflow_Status || oilRow.RequestStatus);
    if (wf !== 'PENDING_ADMIN_APPROVAL') return jsonErr_('Request is already in status ' + wf + '.');

    var decision = String(payload.Decision || '').trim().toUpperCase();
    var now = nowDubai_();
    var adminId = ctx.admin.AdminEmail || ctx.admin.AdminID;
    var reqId = oilRow.Request_ID || oilRow.RequestID;

    if (decision === 'ACCEPT') {
      var requestedMechId = String(payload.Mechanic_ID || payload.MechanicID || '').trim().toUpperCase();
      var assignedMech = null;
      if (requestedMechId) {
        assignedMech = findMechanicById_(requestedMechId);
        if (!assignedMech) return jsonErr_('Assigned mechanic "' + requestedMechId + '" not found.');
        if (String(assignedMech.Status || '').toUpperCase() !== 'APPROVED' || String(assignedMech.IsActive || 'TRUE').toUpperCase() === 'FALSE') {
          return jsonErr_('Mechanic "' + requestedMechId + '" is not active.');
        }
        var assignedRole = String(assignedMech.Role || 'WORKSHOP_MECHANIC').trim().toUpperCase();
        if (assignedRole && ['OIL_CHANGE_MECHANIC', 'WORKSHOP_MECHANIC'].indexOf(assignedRole) === -1) {
          return jsonErr_('Mechanic "' + requestedMechId + '" has an unsupported role (' + assignedRole + ').');
        }
      }

      var upd = {
        Admin_Status: 'APPROVED',
        Admin_ID: adminId,
        Admin_Approval_Date: now,
        Rejection_Reason: '',
        Workflow_Status: 'APPROVED_WAITING_MECHANIC',
        Updated_At: now
      };
      if (assignedMech) {
        upd.Mechanic_ID = String(assignedMech.MechanicID).toUpperCase();
        upd.Mechanic_Name = assignedMech.FullName || upd.Mechanic_ID;
        upd.Mechanic_Assigned_Date = now;
      }
      updateRowObj_(FLEDX_SHEETS.OIL_CHANGE, oilRow._rowIndex, upd);

      if (assignedMech) {
        var mId = String(assignedMech.MechanicID).toUpperCase();
        upsertOilMechanicAssignment_({
          requestId: reqId,
          bikeId: oilRow.Bike_ID || oilRow.BikeID || '',
          registrationNumber: oilRow.Registration_Number || oilRow.RegistrationNumber || '',
          riderId: oilRow.Rider_ID || oilRow.RiderID || '',
          mechId: mId,
          mechName: assignedMech.FullName || mId,
          assignedBy: adminId,
          assignmentStatus: 'ASSIGNED',
          notes: 'Assigned on Stage 1 approval'
        });
        createNotification_(mId, 'New Oil Change Job Assigned', 'Bike ' + (oilRow.Registration_Number || oilRow.Bike_ID) + ' · Request ' + reqId + ' assigned to you.', 'OIL_JOB_ASSIGNED');
      }

      createNotification_(
        String(oilRow.Rider_ID || oilRow.RiderID),
        'Oil Change Request Approved',
        assignedMech
          ? 'Your oil change request (' + reqId + ') was approved and assigned to Oil Mechanic ' + assignedMech.FullName + '.'
          : 'Your oil change request (' + reqId + ') was approved by Admin and is awaiting mechanic assignment.',
        'OIL_APPROVED_WAITING_MECHANIC'
      );
      logActivity_('ADMIN', ctx.admin.AdminID, 'OIL_STAGE1_ACCEPT', 'Accepted ' + reqId + ' -> APPROVED_WAITING_MECHANIC');
      return jsonOk_(
        assignedMech ? ('Oil change request approved and assigned to ' + assignedMech.FullName + '.') : 'Oil change request approved. Select an active Oil Change Mechanic to assign.',
        enrichOilChangeRow_(findOilRowById_(reqId))
      );
    }

    if (decision === 'REJECT') {
      var reason = String(payload.Rejection_Reason || payload.RejectionReason || payload.AdminRemarks || '').trim();
      if (!reason) return jsonErr_('Rejection reason is required.');
      updateRowObj_(FLEDX_SHEETS.OIL_CHANGE, oilRow._rowIndex, {
        Admin_Status: 'REJECTED',
        Admin_ID: adminId,
        Admin_Approval_Date: now,
        Rejection_Reason: reason,
        Workflow_Status: 'REJECTED',
        Updated_At: now
      });
      createNotification_(String(oilRow.Rider_ID || oilRow.RiderID), 'Oil Change Request Rejected', 'Your oil change request (' + reqId + ') was rejected: ' + reason, 'OIL_REJECTED');
      logActivity_('ADMIN', ctx.admin.AdminID, 'OIL_STAGE1_REJECT', 'Rejected ' + reqId + ': ' + reason);
      return jsonOk_('Oil change request rejected.', enrichOilChangeRow_(findOilRowById_(reqId)));
    }

    return jsonErr_('Decision must be ACCEPT or REJECT.');
  });
}

function handleAdminVerifyOilCompletion_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var oilRow = findOilRowById_(payload.Request_ID || payload.RequestID);
    if (!oilRow) return jsonErr_('Oil change request not found.');
    var wf = mapLegacyOilStatus_(oilRow.Workflow_Status || oilRow.RequestStatus);
    if (wf !== 'COMPLETED_PENDING_ADMIN_VERIFICATION') {
      return jsonErr_('Cannot verify completion from status ' + wf + '.');
    }

    var decision = String(payload.Decision || '').trim().toUpperCase();
    var now = nowDubai_();
    var adminId = ctx.admin.AdminEmail || ctx.admin.AdminID;
    var reqId = oilRow.Request_ID || oilRow.RequestID;

    if (decision === 'APPROVE') {
      var actualKm = Number(oilRow.Actual_Service_KM || oilRow.Submitted_Current_KM || oilRow.SubmittedKM || 0);
      var serviceDate = String(oilRow.Service_Completion_Date || todayDubai_()).slice(0, 10);
      var invoiceNo = String(oilRow.Invoice_Number || oilRow.InvoiceNumber || ('INV-' + Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyyMMdd') + '-' + Math.floor(1000 + Math.random() * 9000)));
      updateRowObj_(FLEDX_SHEETS.OIL_CHANGE, oilRow._rowIndex, {
        Final_Admin_Status: 'APPROVED',
        Final_Admin_ID: adminId,
        Final_Approval_Date: now,
        Final_Rejection_Reason: '',
        Workflow_Status: 'COMPLETED',
        Invoice_Number: invoiceNo,
        Updated_At: now
      });
      var invRec = findRowObj_(FLEDX_SHEETS.OIL_CHANGE_INVOICES, 'Request_ID', reqId);
      if (invRec) {
        updateRowObj_(FLEDX_SHEETS.OIL_CHANGE_INVOICES, invRec._rowIndex, {
          Invoice_Status: 'APPROVED',
          Verified_By: adminId,
          Verified_At: now,
          Updated_At: now
        });
      }
      var usageRows = getAllRows_(FLEDX_SHEETS.OIL_CHANGE_PART_USAGE);
      for (var ui = 0; ui < usageRows.length; ui++) {
        if (String(usageRows[ui].Request_ID || '').trim() === String(reqId)) {
          updateRowObj_(FLEDX_SHEETS.OIL_CHANGE_PART_USAGE, usageRows[ui]._rowIndex, { Is_Approved_Item: 'TRUE' });
        }
      }
      if (oilRow.Mechanic_ID) {
        upsertOilMechanicAssignment_({
          requestId: reqId,
          bikeId: oilRow.Bike_ID || oilRow.BikeID || '',
          registrationNumber: oilRow.Registration_Number || oilRow.RegistrationNumber || '',
          riderId: oilRow.Rider_ID || oilRow.RiderID || '',
          mechId: String(oilRow.Mechanic_ID).toUpperCase(),
          mechName: oilRow.Mechanic_Name || oilRow.Mechanic_ID,
          assignedBy: adminId,
          assignmentStatus: 'COMPLETED'
        });
      }
      var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', oilRow.Bike_ID || oilRow.BikeID);
      if (bike) {
        if (actualKm > Number(bike.CurrentKM || 0)) {
          updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, { CurrentKM: actualKm, UpdatedAt: now });
        }
        appendRowObj_(FLEDX_SHEETS.OIL_BASELINE_KM, {
          BaselineID: generateId_('BASE'),
          BikeID: bike.BikeID,
          RegistrationNumber: bike.RegistrationNumber,
          OldKM: actualKm,
          ServiceDate: serviceDate,
          Notes: 'Final verified oil change (' + reqId + ' · ' + (oilRow.Oil_Type || 'Oil Service') + ')',
          AddedBy: adminId,
          CreatedAt: now
        });
      }
      createNotification_(String(oilRow.Rider_ID || oilRow.RiderID), 'Oil Change Completed & Verified', 'Final Admin verification completed for ' + reqId + '. Last Approved Service KM updated to ' + actualKm + ' KM.', 'OIL_COMPLETED');
      if (oilRow.Mechanic_ID) {
        createNotification_(String(oilRow.Mechanic_ID).toUpperCase(), 'Oil Service Verified', 'Admin verified your completed oil service (' + reqId + ') at ' + actualKm + ' KM.', 'OIL_COMPLETED');
      }
      logActivity_('ADMIN', ctx.admin.AdminID, 'OIL_FINAL_APPROVE', 'Verified ' + reqId + ' at ' + actualKm + ' KM');
      return jsonOk_('Service completion verified. Last Approved KM updated to ' + actualKm + ' KM.', { oilRow: enrichOilChangeRow_(findOilRowById_(reqId)) });
    }

    if (decision === 'REJECT') {
      var reason = String(payload.Final_Rejection_Reason || payload.FinalRejectionReason || payload.RejectionReason || '').trim();
      if (!reason) return jsonErr_('Rejection reason is required.');
      updateRowObj_(FLEDX_SHEETS.OIL_CHANGE, oilRow._rowIndex, {
        Final_Admin_Status: 'REJECTED',
        Final_Admin_ID: adminId,
        Final_Approval_Date: now,
        Final_Rejection_Reason: reason,
        Workflow_Status: 'RETURNED_FOR_CORRECTION',
        Updated_At: now
      });
      var rejInv = findRowObj_(FLEDX_SHEETS.OIL_CHANGE_INVOICES, 'Request_ID', reqId);
      if (rejInv) {
        updateRowObj_(FLEDX_SHEETS.OIL_CHANGE_INVOICES, rejInv._rowIndex, {
          Invoice_Status: 'RETURNED_FOR_CORRECTION',
          Remarks: reason,
          Updated_At: now
        });
      }
      if (oilRow.Mechanic_ID) {
        upsertOilMechanicAssignment_({
          requestId: reqId,
          bikeId: oilRow.Bike_ID || oilRow.BikeID || '',
          registrationNumber: oilRow.Registration_Number || oilRow.RegistrationNumber || '',
          riderId: oilRow.Rider_ID || oilRow.RiderID || '',
          mechId: String(oilRow.Mechanic_ID).toUpperCase(),
          mechName: oilRow.Mechanic_Name || oilRow.Mechanic_ID,
          assignedBy: adminId,
          assignmentStatus: 'RETURNED',
          notes: reason
        });
        createNotification_(String(oilRow.Mechanic_ID).toUpperCase(), 'Oil Service Returned for Correction', 'Request ' + reqId + ' returned by Admin: ' + reason, 'OIL_RETURNED_FOR_CORRECTION');
      }
      createNotification_(String(oilRow.Rider_ID || oilRow.RiderID), 'Oil Service Under Correction', 'Your oil change (' + reqId + ') was returned to workshop for correction: ' + reason, 'OIL_RETURNED_FOR_CORRECTION');
      logActivity_('ADMIN', ctx.admin.AdminID, 'OIL_FINAL_REJECT', 'Returned ' + reqId + ': ' + reason);
      return jsonOk_('Oil service returned to mechanic for correction.', { oilRow: enrichOilChangeRow_(findOilRowById_(reqId)) });
    }

    return jsonErr_('Decision must be APPROVE or REJECT.');
  });
}

function handleApproveOilChange_(payload) {
  payload.Decision = 'ACCEPT';
  return handleAdminReviewOilRequest_(payload);
}

function handleRejectOilChange_(payload) {
  payload.Decision = 'REJECT';
  payload.Rejection_Reason = payload.Rejection_Reason || payload.RejectionReason || payload.AdminRemarks || 'Rejected by Admin';
  return handleAdminReviewOilRequest_(payload);
}

function handleGetAllConversations_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var msgs = getAllRows_(FLEDX_SHEETS.CHAT_MESSAGES);
  var riders = getAllRows_(FLEDX_SHEETS.RIDERS);
  var assignments = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES);
  var bikes = getAllRows_(FLEDX_SHEETS.BIKES);

  var bikeById = {};
  for (var bi = 0; bi < bikes.length; bi++) {
    var bk = bikes[bi];
    var bkId = String(bk.BikeID || '').trim().toUpperCase();
    if (bkId) bikeById[bkId] = bk;
  }
  var activeAssignByRider = {};
  for (var ai = 0; ai < assignments.length; ai++) {
    var asn = assignments[ai];
    if (String(asn.AssignmentStatus || '').trim().toUpperCase() === 'ACTIVE') {
      var aRid = String(asn.RiderID || '').trim().toUpperCase();
      if (aRid) activeAssignByRider[aRid] = asn;
    }
  }
  var buildMeta = function (r, rid) {
    var asn = activeAssignByRider[rid];
    var bk = asn ? bikeById[String(asn.BikeID || '').trim().toUpperCase()] : null;
    return {
      RiderMobile: String((r && r.Mobile) || ''),
      Project: String((r && r.Project) || ''),
      WorkLocation: String((r && r.WorkLocation) || ''),
      RiderStatus: String((r && r.Status) || ''),
      BikeNumber: String((bk && bk.RegistrationNumber) || (asn && asn.RegistrationNumber) || ''),
      BikeStatus: String((bk && bk.BikeStatus) || ''),
      BikeBrand: String((bk && bk.BikeBrand) || (asn && asn.BikeBrand) || '')
    };
  };

  var convs = {};
  var riderObjById = {};
  for (var i = 0; i < riders.length; i++) {
    var r = riders[i];
    var rId = String(r.RiderID || '').trim().toUpperCase();
    if (!rId) continue;
    riderObjById[rId] = r;
    if (String(r.Is_Deleted || '').toUpperCase() !== 'TRUE') {
      var meta = buildMeta(r, rId);
      convs[rId] = {
        RiderID: rId,
        RiderName: String(r.FullName || rId),
        RiderMobile: meta.RiderMobile,
        Project: meta.Project,
        WorkLocation: meta.WorkLocation,
        RiderStatus: meta.RiderStatus,
        BikeNumber: meta.BikeNumber,
        BikeStatus: meta.BikeStatus,
        BikeBrand: meta.BikeBrand,
        unreadCount: 0,
        lastMessageText: '',
        lastSentAt: '',
        lastSenderType: '',
        messages: []
      };
    }
  }

  for (var j = 0; j < msgs.length; j++) {
    var m = normalizeChatMessageGas_(msgs[j]);
    var mRid = m.RiderID;
    if (!mRid) continue;
    if (!convs[mRid]) {
      var mRider = riderObjById[mRid] || null;
      var mMeta = buildMeta(mRider, mRid);
      convs[mRid] = {
        RiderID: mRid,
        RiderName: String((mRider && mRider.FullName) || mRid),
        RiderMobile: mMeta.RiderMobile,
        Project: mMeta.Project,
        WorkLocation: mMeta.WorkLocation,
        RiderStatus: mMeta.RiderStatus,
        BikeNumber: mMeta.BikeNumber,
        BikeStatus: mMeta.BikeStatus,
        BikeBrand: mMeta.BikeBrand,
        unreadCount: 0,
        lastMessageText: '',
        lastSentAt: '',
        lastSenderType: '',
        messages: []
      };
    }
    convs[mRid].messages.push(m);
    if (m.SenderType === 'RIDER' && m.IsRead !== 'TRUE') {
      convs[mRid].unreadCount++;
    }
  }

  var list = Object.keys(convs).map(function (k) {
    var c = convs[k];
    c.messages.sort(function (a, b) {
      var diff = parseChatTimestampMs_(a.SentAt) - parseChatTimestampMs_(b.SentAt);
      if (diff !== 0) return diff;
      return String(a.MessageID || '').localeCompare(String(b.MessageID || ''));
    });
    if (c.messages.length > 0) {
      var last = c.messages[c.messages.length - 1];
      c.lastMessageText = String(last.MessageText || (last.AttachmentFileID ? '[Attachment]' : '')).trim();
      c.lastSentAt = String(last.SentAt || '').trim();
      c.lastSenderType = String(last.SenderType || '').trim().toUpperCase();
    }
    return c;
  });

  list.sort(function (a, b) {
    var au = a.unreadCount > 0 ? 1 : 0;
    var bu = b.unreadCount > 0 ? 1 : 0;
    if (au !== bu) return bu - au;
    var aMs = parseChatTimestampMs_(a.lastSentAt);
    var bMs = parseChatTimestampMs_(b.lastSentAt);
    if (aMs !== bMs) return bMs - aMs;
    return String(a.RiderName || a.RiderID).localeCompare(String(b.RiderName || b.RiderID));
  });

  return jsonOk_('Conversations loaded.', list);
}

function handleMarkAdminConversationRead_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var riderId = String(payload.RiderID || '').trim().toUpperCase();
  if (!riderId) return jsonOk_('Marked read.', null);
  var rows = getAllRows_(FLEDX_SHEETS.CHAT_MESSAGES);
  var unreadIndices = [];
  for (var i = 0; i < rows.length; i++) {
    if (
      String(rows[i].RiderID || '').trim().toUpperCase() === riderId &&
      String(rows[i].SenderType || '').toUpperCase() === 'RIDER' &&
      String(rows[i].IsRead).toUpperCase() !== 'TRUE'
    ) {
      unreadIndices.push(rows[i]._rowIndex);
    }
  }
  if (unreadIndices.length > 0) {
    var sheet = getSheet_(FLEDX_SHEETS.CHAT_MESSAGES);
    if (sheet && sheet.getLastRow() >= 2 && sheet.getLastColumn() >= 1) {
      var sheetHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(function (h) {
        return String(h || '').trim();
      });
      var isReadCol = sheetHeaders.indexOf('IsRead') + 1;
      if (isReadCol > 0) {
        var range = sheet.getRange(2, isReadCol, sheet.getLastRow() - 1, 1);
        var colVals = range.getValues();
        var touched = false;
        for (var k = 0; k < unreadIndices.length; k++) {
          var rIdx = unreadIndices[k] - 2;
          if (rIdx >= 0 && rIdx < colVals.length) {
            colVals[rIdx][0] = 'TRUE';
            touched = true;
          }
        }
        if (touched) range.setValues(colVals);
      }
    }
  }
  return jsonOk_('Marked read.', null);
}

function handleSendAdminMessage_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var riderId = String(payload.RiderID || '').trim().toUpperCase();
  if (!riderId) return jsonErr_('Please select a rider.');
  var text = String(payload.MessageText || '').trim();
  var fileId = '';
  var attachType = '';

  if (payload.Base64Data) {
    var attachName = String(payload.FileName || 'photo.jpg').trim();
    var attachMime = inferMimeType_(payload.MimeType, attachName);
    var cleanB64 = String(payload.Base64Data || '');
    if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
    fileId = savePrivateDriveFile_(
      PROP_KEYS.CHAT_FOLDER_ID,
      riderId,
      riderId + '_ADMIN_' + attachName,
      attachMime,
      cleanB64
    );
    attachType = attachMime;
  }
  if (!text && !fileId) return jsonErr_('Message text or attachment required.');

  var now = nowDubai_();
  var msgRecord = {
    MessageID: generateId_('MSG'),
    ConversationID: 'CONV-' + riderId,
    RiderID: riderId,
    SenderType: 'ADMIN',
    MessageText: text,
    AttachmentFileID: fileId,
    AttachmentType: attachType,
    SentAt: now,
    IsRead: 'FALSE',
    MessageType: 'TEXT',
    Latitude: '',
    Longitude: '',
    Address: '',
    GoogleMapsUrl: ''
  };
  appendRowObj_(FLEDX_SHEETS.CHAT_MESSAGES, msgRecord);
  createNotification_(riderId, 'New Support Message', text || 'Admin sent an attachment.', 'ADMIN_CHAT');
  if (typeof getOrBumpSyncVersion_ === 'function') {
    getOrBumpSyncVersion_('Chat_Messages', 'sendAdminMessage', msgRecord.MessageID, ctx.admin.AdminEmail);
  }
  return jsonOk_('Reply sent.', normalizeChatMessageGas_(msgRecord));
}

function handleGetActivityLogs_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Activity logs loaded.', getAllRows_(FLEDX_SHEETS.ACTIVITY_LOGS).slice(-200).reverse());
}

function handleManageDropdowns_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var map = {
    projects: { sheet: FLEDX_SHEETS.PROJECTS, idCol: 'ProjectID', nameCol: 'ProjectName', prefix: 'PRJ-' },
    bikeBrands: { sheet: FLEDX_SHEETS.BIKE_BRANDS, idCol: 'BrandID', nameCol: 'BrandName', prefix: 'BRD-' },
    bikeOwners: { sheet: FLEDX_SHEETS.BIKE_OWNERS, idCol: 'OwnerID', nameCol: 'OwnerName', prefix: 'OWN-' },
    workLocations: { sheet: FLEDX_SHEETS.WORK_LOCATIONS, idCol: 'LocationID', nameCol: 'LocationName', prefix: 'LOC-' }
  };
  var meta = map[payload.Category];
  if (!meta) return jsonErr_('Invalid dropdown category.');

  if (payload.Operation === 'LIST') {
    return jsonOk_('Dropdown items loaded.', getAllRows_(meta.sheet));
  }
  if (payload.Operation === 'ADD') {
    var rowObj = {};
    rowObj[meta.idCol] = generateId_(meta.prefix.replace('-', ''));
    rowObj[meta.nameCol] = String(payload.Value || '').trim();
    rowObj.IsActive = 'TRUE';
    appendRowObj_(meta.sheet, rowObj);
    try { CacheService.getScriptCache().remove('FLEDX_DROPDOWNS_V1'); } catch (e) {}
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_(meta.sheet, 'manageDropdowns', rowObj[meta.idCol], ctx.admin.AdminEmail);
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'DROPDOWN_ADD', 'Added ' + payload.Value + ' to ' + payload.Category);
    return jsonOk_('Dropdown item added.', rowObj);
  }
  if (payload.Operation === 'TOGGLE' || payload.Operation === 'EDIT') {
    var item = findRowObj_(meta.sheet, meta.idCol, payload.ItemID);
    if (!item) return jsonErr_('Item not found.');
    var upd = {};
    if (payload.Value !== undefined) upd[meta.nameCol] = String(payload.Value).trim();
    if (payload.IsActive !== undefined) upd.IsActive = String(payload.IsActive).toUpperCase();
    updateRowObj_(meta.sheet, item._rowIndex, upd);
    try { CacheService.getScriptCache().remove('FLEDX_DROPDOWNS_V1'); } catch (e) {}
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_(meta.sheet, 'manageDropdowns', payload.ItemID, ctx.admin.AdminEmail);
    }
    return jsonOk_('Dropdown item updated.', null);
  }
  return jsonErr_('Unknown dropdown operation.');
}

function handleGetAdminUsers_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var users = getAllRows_(FLEDX_SHEETS.ADMIN_USERS).map(function (u) {
    var copy = {};
    var keys = Object.keys(u);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i] !== 'PasswordHash' && keys[i] !== 'PINHash' && keys[i] !== '_rowIndex') {
        copy[keys[i]] = u[keys[i]];
      }
    }
    copy.HasPIN = Boolean(u.PINHash && String(u.PINHash).indexOf('$') !== -1);
    return copy;
  });
  return jsonOk_('Admin users loaded.', users);
}

function handleManageAdminUser_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN']);
  var op = String(payload.Operation || 'ADD').toUpperCase();
  if (op === 'ADD') {
    var email = String(payload.AdminEmail || '').trim().toLowerCase();
    var name = String(payload.AdminName || '').trim();
    var password = String(payload.Password || '').trim();
    var pin = String(payload.PIN || '1234').trim();
    var role = String(payload.Role || 'ADMIN').toUpperCase();
    if (!email || !name || !password) return jsonErr_('Name, Email, and Password are required.');
    if (!/^\d{4}$/.test(pin)) return jsonErr_('Admin PIN must be a 4-digit number.');
    if (findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminEmail', email)) return jsonErr_('Admin email already exists.');
    var created = {
      AdminID: generateId_('ADM'),
      AdminName: name,
      AdminEmail: email,
      PasswordHash: hashSecret_(password),
      PINHash: hashSecret_(pin),
      Role: role,
      IsActive: 'TRUE',
      CreatedAt: nowDubai_()
    };
    appendRowObj_(FLEDX_SHEETS.ADMIN_USERS, created);
    logActivity_('ADMIN', ctx.admin.AdminID, 'ADD_ADMIN_USER', 'Created ' + role + ' ' + email);
    return jsonOk_('Admin user created.', {
      AdminID: created.AdminID,
      AdminName: created.AdminName,
      AdminEmail: created.AdminEmail,
      Role: created.Role,
      IsActive: created.IsActive,
      HasPIN: true,
      CreatedAt: created.CreatedAt
    });
  }
  if (op === 'RESET_PIN') {
    var targetPinUser = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminID', payload.AdminID);
    if (!targetPinUser) return jsonErr_('Admin user not found.');
    var newPin = String(payload.PIN || '').trim();
    if (!/^\d{4}$/.test(newPin)) return jsonErr_('New Admin PIN must be a 4-digit number.');
    updateRowObj_(FLEDX_SHEETS.ADMIN_USERS, targetPinUser._rowIndex, { PINHash: hashSecret_(newPin) });
    logActivity_('ADMIN', ctx.admin.AdminID, 'RESET_ADMIN_PIN', 'Reset 4-digit PIN for ' + targetPinUser.AdminEmail);
    return jsonOk_('4-digit Admin PIN updated.', null);
  }
  if (op === 'TOGGLE') {
    var target = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminID', payload.AdminID);
    if (!target) return jsonErr_('Admin user not found.');
    var next = String(target.IsActive).toUpperCase() === 'TRUE' ? 'FALSE' : 'TRUE';
    updateRowObj_(FLEDX_SHEETS.ADMIN_USERS, target._rowIndex, { IsActive: next });
    if (next === 'FALSE') {
      purgeSubjectSessions_(target.AdminID, ctx.admin.AdminEmail, 'Admin account deactivated');
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'TOGGLE_ADMIN_USER', target.AdminEmail + ' -> ' + next);
    return jsonOk_('Admin status updated.', null);
  }
  return jsonErr_('Invalid admin operation.');
}

function handleGetSettings_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Settings loaded.', getAllRows_(FLEDX_SHEETS.SETTINGS));
}

function handleUpdateSettings_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var updates = Array.isArray(payload.settings) ? payload.settings : [{ SettingKey: payload.SettingKey, SettingValue: payload.SettingValue }];
  for (var i = 0; i < updates.length; i++) {
    var item = updates[i];
    if (!item || !item.SettingKey) continue;
    var row = findRowObj_(FLEDX_SHEETS.SETTINGS, 'SettingKey', item.SettingKey);
    if (row) updateRowObj_(FLEDX_SHEETS.SETTINGS, row._rowIndex, { SettingValue: String(item.SettingValue || '') });
  }
  logActivity_('ADMIN', ctx.admin.AdminID, 'UPDATE_SETTINGS', 'Updated system settings.');
  return jsonOk_('Settings saved.', getAllRows_(FLEDX_SHEETS.SETTINGS));
}

function handleTestConnection_(payload) {
  var email = String(payload.AdminEmail || '').trim().toLowerCase();
  var password = String(payload.Password || '').trim();
  if (email && password) {
    var admin = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminEmail', email);
    if (!admin || String(admin.IsActive).toUpperCase() !== 'TRUE' || !verifySecret_(password, admin.PasswordHash)) {
      return jsonErr_('Invalid Apps Script Admin email or password.');
    }
  } else {
    requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  }

  var ss = getSpreadsheet_();
  var requiredTabs = Array.isArray(payload.requiredTabs) && payload.requiredTabs.length > 0
    ? payload.requiredTabs
    : Object.keys(FLEDX_HEADERS);
  var missingTabs = [];
  var missingColumnsByTab = {};
  for (var i = 0; i < requiredTabs.length; i++) {
    var tabName = requiredTabs[i];
    var sh = ss.getSheetByName(tabName);
    if (!sh) {
      missingTabs.push(tabName);
      continue;
    }
    var reqHeaders = FLEDX_HEADERS[tabName] || [];
    if (reqHeaders.length > 0) {
      var lc = sh.getLastColumn();
      var row1 = lc > 0 ? sh.getRange(1, 1, 1, lc).getValues()[0].map(function (c) { return String(c || '').trim(); }) : [];
      var row1Set = {};
      for (var rIdx = 0; rIdx < row1.length; rIdx++) {
        if (row1[rIdx]) row1Set[row1[rIdx]] = true;
      }
      var missingCols = [];
      for (var cIdx = 0; cIdx < reqHeaders.length; cIdx++) {
        if (!row1Set[reqHeaders[cIdx]]) missingCols.push(reqHeaders[cIdx]);
      }
      if (missingCols.length > 0) {
        missingColumnsByTab[tabName] = missingCols;
      }
    }
  }

  var ridersSheet = ss.getSheetByName(FLEDX_SHEETS.RIDERS);
  var bikesSheet = ss.getSheetByName(FLEDX_SHEETS.BIKES);
  var settingsSheet = ss.getSheetByName(FLEDX_SHEETS.SETTINGS);
  var readOk = Boolean(settingsSheet || ridersSheet || bikesSheet);
  var ridersCount = ridersSheet ? Math.max(0, ridersSheet.getLastRow() - 1) : 0;
  var bikesCount = bikesSheet ? Math.max(0, bikesSheet.getLastRow() - 1) : 0;

  var writeOk = false;
  if (settingsSheet) {
    var now = nowDubai_();
    try {
      settingsSheet.getRange(2, 2, Math.max(settingsSheet.getLastRow(), 200), 1).setNumberFormat('@');
    } catch (fmtErr) {}
    var existing = findRowObj_(FLEDX_SHEETS.SETTINGS, 'SettingKey', 'LAST_CONNECTION_TEST');
    if (existing) {
      try {
        settingsSheet.getRange(existing._rowIndex, 2).setNumberFormat('@');
      } catch (fmtCellErr) {}
      updateRowObj_(FLEDX_SHEETS.SETTINGS, existing._rowIndex, { SettingValue: now });
    } else {
      appendRowObj_(FLEDX_SHEETS.SETTINGS, {
        SettingKey: 'LAST_CONNECTION_TEST',
        SettingValue: now,
        Description: 'Timestamp of last verified Google Sheets connection test'
      });
    }
    SpreadsheetApp.flush();
    var readBack = findRowObj_(FLEDX_SHEETS.SETTINGS, 'SettingKey', 'LAST_CONNECTION_TEST');
    var rbVal = '';
    if (readBack && readBack.SettingValue !== undefined && readBack.SettingValue !== null) {
      if (Object.prototype.toString.call(readBack.SettingValue) === '[object Date]' && !isNaN(readBack.SettingValue.getTime())) {
        var tz = ss.getSpreadsheetTimeZone() || 'Asia/Dubai';
        rbVal = Utilities.formatDate(readBack.SettingValue, tz, 'yyyy-MM-dd HH:mm:ss');
      } else {
        rbVal = String(readBack.SettingValue).trim();
      }
    }
    writeOk = Boolean(readBack && (rbVal === now || rbVal === "'" + now));
  }

  var rootFolderId =
    getProp_(PROP_KEYS.ROOT_FOLDER_ID) ||
    getProp_('CENTRAL_DRIVE_FOLDER_ID') ||
    String(payload.rootFolderId || '').trim();
  var driveOk = false;
  if (rootFolderId) {
    try {
      var rf = DriveApp.getFolderById(rootFolderId);
      driveOk = !rf.isTrashed();
      if (driveOk) {
        if (!getProp_(PROP_KEYS.ROOT_FOLDER_ID)) setProp_(PROP_KEYS.ROOT_FOLDER_ID, rootFolderId);
        if (!getProp_('CENTRAL_DRIVE_FOLDER_ID')) setProp_('CENTRAL_DRIVE_FOLDER_ID', rootFolderId);
      }
    } catch (e) {
      driveOk = false;
    }
  }

  return jsonOk_('Google Sheets & Drive connection test complete.', {
    spreadsheetId: ss.getId(),
    spreadsheetName: ss.getName(),
    spreadsheetUrl: ss.getUrl(),
    tabsCount: ss.getSheets().length,
    missingTabs: missingTabs,
    missingColumnsByTab: missingColumnsByTab,
    readOk: readOk,
    ridersCount: ridersCount,
    bikesCount: bikesCount,
    writeOk: writeOk,
    driveOk: driveOk,
    rootFolderId: rootFolderId
  });
}

function getSoftDeleteModuleMeta_(moduleName) {
  var map = {
    Riders: { sheet: FLEDX_SHEETS.RIDERS, idCol: 'RiderID', labelCol: 'FullName' },
    Rider_Sessions: { sheet: FLEDX_SHEETS.RIDER_SESSIONS, idCol: 'Session_ID', labelCol: 'Rider_ID' },
    Admin_Users: { sheet: FLEDX_SHEETS.ADMIN_USERS, idCol: 'AdminID', labelCol: 'AdminEmail' },
    Bikes: { sheet: FLEDX_SHEETS.BIKES, idCol: 'BikeID', labelCol: 'RegistrationNumber' },
    Handover: { sheet: FLEDX_SHEETS.HANDOVER, idCol: 'HandoverID', labelCol: 'RegistrationNumber' },
    Receiving: { sheet: FLEDX_SHEETS.RECEIVING, idCol: 'ReceivingID', labelCol: 'RegistrationNumber' },
    Live_Assigned_Bikes: { sheet: FLEDX_SHEETS.LIVE_ASSIGNED_BIKES, idCol: 'AssignmentID', labelCol: 'RegistrationNumber' },
    Bike_Inspections: { sheet: FLEDX_SHEETS.BIKE_INSPECTIONS, idCol: 'InspectionID', labelCol: 'RegistrationNumber' },
    Maintenance_History: { sheet: FLEDX_SHEETS.MAINTENANCE_HISTORY, idCol: 'MaintenanceID', labelCol: 'IssueSummary' },
    Mechanics: { sheet: FLEDX_SHEETS.MECHANICS, idCol: 'MechanicID', labelCol: 'FullName' },
    Mechanic_Jobs: { sheet: FLEDX_SHEETS.MECHANIC_JOBS, idCol: 'JobID', labelCol: 'RegistrationNumber' },
    Mechanic_Attendance: { sheet: FLEDX_SHEETS.MECHANIC_ATTENDANCE, idCol: 'AttendanceID', labelCol: 'MechanicName' },
    Mechanic_Duty: { sheet: FLEDX_SHEETS.MECHANIC_DUTY, idCol: 'Duty_ID', labelCol: 'Mechanic_Name' },
    Mechanic_Overtime: { sheet: FLEDX_SHEETS.MECHANIC_OVERTIME, idCol: 'OvertimeID', labelCol: 'MechanicName' },
    Oil_Change: { sheet: FLEDX_SHEETS.OIL_CHANGE, idCol: 'Request_ID', labelCol: 'Registration_Number' },
    Oil_Change_Invoices: { sheet: FLEDX_SHEETS.OIL_CHANGE_INVOICES, idCol: 'Invoice_ID', labelCol: 'Invoice_Number' },
    Oil_Baseline_KM: { sheet: FLEDX_SHEETS.OIL_BASELINE_KM, idCol: 'BaselineID', labelCol: 'RegistrationNumber' },
    Oil_Change_Parts: { sheet: FLEDX_SHEETS.OIL_CHANGE_PARTS, idCol: 'Part_ID', labelCol: 'Part_Name' },
    Rider_Part_Requests: { sheet: FLEDX_SHEETS.RIDER_PART_REQUESTS, idCol: 'Part_Req_ID', labelCol: 'Registration_Number' },
    Repair_Requests: { sheet: FLEDX_SHEETS.REPAIR_REQUESTS, idCol: 'Repair_Req_ID', labelCol: 'Registration_Number' },
    Other_Part_Requests: { sheet: FLEDX_SHEETS.OTHER_PART_REQUESTS, idCol: 'Other_Part_Req_ID', labelCol: 'Part_Name' },
    Penalty_Records: { sheet: FLEDX_SHEETS.PENALTY_RECORDS, idCol: 'PenaltyID', labelCol: 'Reason' },
    Fine_Records: { sheet: FLEDX_SHEETS.FINE_RECORDS, idCol: 'Fine_ID', labelCol: 'Fine_Number' },
    Fine_Unmatched: { sheet: FLEDX_SHEETS.FINE_UNMATCHED, idCol: 'Unmatched_ID', labelCol: 'Fine_Number' },
    Documents: { sheet: FLEDX_SHEETS.DOCUMENTS, idCol: 'DocumentID', labelCol: 'FileName' },
    Requests: { sheet: FLEDX_SHEETS.REQUESTS, idCol: 'RequestID', labelCol: 'Subject' },
    Team_Contacts: { sheet: FLEDX_SHEETS.TEAM_CONTACTS, idCol: 'ContactID', labelCol: 'NameEnglish' },
    Emergency_Alerts: { sheet: FLEDX_SHEETS.EMERGENCY_ALERTS, idCol: 'AlertID', labelCol: 'RiderName' },
    Chat_Messages: { sheet: FLEDX_SHEETS.CHAT_MESSAGES, idCol: 'MessageID', labelCol: 'MessageText' },
    Notifications: { sheet: FLEDX_SHEETS.NOTIFICATIONS, idCol: 'NotificationID', labelCol: 'Title' },
    Projects: { sheet: FLEDX_SHEETS.PROJECTS, idCol: 'ProjectID', labelCol: 'ProjectName' },
    Bike_Brands: { sheet: FLEDX_SHEETS.BIKE_BRANDS, idCol: 'BrandID', labelCol: 'BrandName' },
    Bike_Owners: { sheet: FLEDX_SHEETS.BIKE_OWNERS, idCol: 'OwnerID', labelCol: 'OwnerName' },
    Work_Locations: { sheet: FLEDX_SHEETS.WORK_LOCATIONS, idCol: 'LocationID', labelCol: 'LocationName' }
  };
  return map[moduleName] || null;
}

function getAllSoftDeleteModuleNames_() {
  return [
    'Riders', 'Rider_Sessions', 'Admin_Users', 'Bikes', 'Handover', 'Receiving',
    'Live_Assigned_Bikes', 'Bike_Inspections', 'Maintenance_History', 'Mechanics',
    'Mechanic_Jobs', 'Mechanic_Attendance', 'Mechanic_Duty', 'Mechanic_Overtime', 'Oil_Change',
    'Oil_Change_Invoices', 'Oil_Baseline_KM', 'Oil_Change_Parts', 'Rider_Part_Requests',
    'Repair_Requests', 'Other_Part_Requests', 'Penalty_Records', 'Fine_Records',
    'Fine_Unmatched', 'Documents', 'Requests', 'Team_Contacts', 'Emergency_Alerts',
    'Chat_Messages', 'Notifications', 'Projects', 'Bike_Brands', 'Bike_Owners', 'Work_Locations'
  ];
}

function handleSoftDeleteRecord_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var moduleName = String(payload.moduleName || '').trim();
    var meta = getSoftDeleteModuleMeta_(moduleName);
    if (!meta) return jsonErr_('Soft delete not supported for module "' + moduleName + '".');
    var reason = String(payload.reason || 'Archived by Admin').trim();
    var ids = Array.isArray(payload.recordIds) ? payload.recordIds : (payload.recordId ? [payload.recordId] : []);
    if (ids.length === 0) return jsonErr_('At least one record ID is required.');

    var rows = getAllRows_(meta.sheet);
    var now = nowDubai_();
    var archivedCount = 0;
    var blocked = [];

    for (var i = 0; i < ids.length; i++) {
      var recId = String(ids[i] || '').trim().toUpperCase();
      var found = null;
      for (var r = 0; r < rows.length; r++) {
        if (String(rows[r][meta.idCol] || '').trim().toUpperCase() === recId) {
          found = rows[r];
          break;
        }
      }
      if (!found) continue;

      if (moduleName === 'Admin_Users' && String(found.AdminID || '').trim().toUpperCase() === String(ctx.admin.AdminID || '').trim().toUpperCase()) {
        blocked.push(recId + ': You cannot delete your own active Admin account.');
        continue;
      }
      var guard = checkProtectedFinancialDeletionGas_(meta.sheet, found);
      if (!guard.allowed) {
        blocked.push(guard.reason || (recId + ': Protected from deletion.'));
        continue;
      }

      var resolvedId = String(found[meta.idCol] || recId);
      updateRowObj_(meta.sheet, found._rowIndex, {
        Is_Deleted: 'TRUE',
        Deleted_At: now,
        Deleted_By: ctx.admin.AdminEmail,
        Delete_Reason: reason,
        UpdatedAt: now
      });
      recordSheetDeletionTombstoneGas_(meta.sheet, resolvedId, ctx.admin.AdminEmail, 'SOFT_DELETE', reason, 'ADMIN_PANEL');

      if (moduleName === 'Fine_Records') {
        var unmRows = getAllRows_(FLEDX_SHEETS.FINE_UNMATCHED);
        for (var u = 0; u < unmRows.length; u++) {
          if (String(unmRows[u].Fine_ID || '').trim().toUpperCase() === resolvedId.toUpperCase() &&
              String(unmRows[u].Resolution_Status || 'OPEN').toUpperCase() === 'OPEN') {
            updateRowObj_(FLEDX_SHEETS.FINE_UNMATCHED, unmRows[u]._rowIndex, { Resolution_Status: 'DELETED' });
          }
        }
      }
      archivedCount++;
    }

    SpreadsheetApp.flush();
    if (archivedCount === 0 && blocked.length > 0) return jsonErr_(blocked[0]);
    if (archivedCount > 0 && typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_(moduleName, 'SOFT_DELETE', String(ids[0] || ''), ctx.admin.AdminEmail);
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'SOFT_DELETE', 'Archived ' + archivedCount + ' in ' + moduleName);
    return jsonOk_('Moved ' + archivedCount + ' record(s) to Recycle Bin.', { archivedCount: archivedCount, blocked: blocked });
  });
}

function handleGetRecycleBin_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var modules = getAllSoftDeleteModuleNames_();
  var out = [];
  for (var m = 0; m < modules.length; m++) {
    var modName = modules[m];
    var meta = getSoftDeleteModuleMeta_(modName);
    if (!meta) continue;
    var rows = getAllRows_(meta.sheet);
    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i].Is_Deleted || '').toUpperCase() === 'TRUE') {
        out.push({
          ModuleName: modName,
          RecordID: String(rows[i][meta.idCol] || ''),
          DisplayTitle: String(rows[i][meta.labelCol] || rows[i][meta.idCol] || ''),
          Deleted_At: String(rows[i].Deleted_At || ''),
          Deleted_By: String(rows[i].Deleted_By || ''),
          Delete_Reason: String(rows[i].Delete_Reason || '')
        });
      }
    }
  }
  return jsonOk_('Recycle bin loaded.', out.reverse());
}

function handleRestoreRecord_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var moduleName = String(payload.moduleName || '').trim();
    var recordId = String(payload.recordId || '').trim().toUpperCase();
    var meta = getSoftDeleteModuleMeta_(moduleName);
    if (!meta) return jsonErr_('Invalid module.');
    var row = findRowObj_(meta.sheet, meta.idCol, recordId);
    if (!row) return jsonErr_('Record not found.');
    var resolvedId = String(row[meta.idCol] || recordId);
    updateRowObj_(meta.sheet, row._rowIndex, {
      Is_Deleted: 'FALSE',
      Deleted_At: '',
      Deleted_By: '',
      Delete_Reason: '',
      UpdatedAt: nowDubai_()
    });
    markTombstoneRestoredGas_(meta.sheet, resolvedId, ctx.admin.AdminEmail);
    if (moduleName === 'Fine_Records') {
      var unmRows = getAllRows_(FLEDX_SHEETS.FINE_UNMATCHED);
      for (var u = 0; u < unmRows.length; u++) {
        if (String(unmRows[u].Fine_ID || '').trim().toUpperCase() === resolvedId.toUpperCase() &&
            String(unmRows[u].Resolution_Status || '').toUpperCase() === 'DELETED') {
          updateRowObj_(FLEDX_SHEETS.FINE_UNMATCHED, unmRows[u]._rowIndex, { Resolution_Status: 'OPEN' });
        }
      }
    }
    SpreadsheetApp.flush();
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_(moduleName, 'RESTORE', resolvedId, ctx.admin.AdminEmail);
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'RESTORE_RECORD', 'Restored ' + moduleName + ':' + resolvedId);
    return jsonOk_('Record restored cleanly.', null);
  });
}

function handlePermanentDeleteRecord_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN']);
  return withLock_(function () {
    var moduleName = String(payload.moduleName || '').trim();
    var reason = String(payload.reason || 'Permanently deleted by SUPER_ADMIN').trim();
    var rawIds = Array.isArray(payload.recordIds) ? payload.recordIds : (payload.recordId ? [payload.recordId] : []);
    var ids = [];
    for (var k = 0; k < rawIds.length; k++) {
      var clean = String(rawIds[k] || '').trim();
      if (clean) ids.push(clean);
    }
    if (!moduleName || ids.length === 0) return jsonErr_('Module name and at least one record ID are required.');
    var meta = getSoftDeleteModuleMeta_(moduleName);
    if (!meta) return jsonErr_('Permanent delete not supported for module "' + moduleName + '".');
    var sheet = getSpreadsheet_().getSheetByName(meta.sheet);
    if (!sheet) return jsonErr_('Sheet tab "' + meta.sheet + '" not found.');

    var deletedCount = 0;
    var blocked = [];
    var deletedIds = [];

    for (var i = 0; i < ids.length; i++) {
      var recId = ids[i];
      var row = findRowObj_(meta.sheet, meta.idCol, recId);
      if (!row) {
        // Still record tombstone so stale caches/imports can never resurrect this ID
        recordSheetDeletionTombstoneGas_(meta.sheet, recId, ctx.admin.AdminEmail, 'HARD_DELETE', reason, 'ADMIN_PANEL');
        continue;
      }
      var resolvedId = String(row[meta.idCol] || recId);
      if (moduleName === 'Admin_Users' && resolvedId.toUpperCase() === String(ctx.admin.AdminID || '').trim().toUpperCase()) {
        blocked.push(resolvedId + ': You cannot permanently delete your own active Admin account.');
        continue;
      }
      var guard = checkProtectedFinancialDeletionGas_(meta.sheet, row);
      if (!guard.allowed) {
        blocked.push(guard.reason || (resolvedId + ': Protected from permanent deletion.'));
        continue;
      }

      var delRes = deleteRowsByRecordIdVerifiedGas_(sheet, meta.idCol, resolvedId);
      if (!delRes.verifiedGone) {
        blocked.push(resolvedId + ': Failed to verify deletion in Google Sheets.');
        continue;
      }
      recordSheetDeletionTombstoneGas_(meta.sheet, resolvedId, ctx.admin.AdminEmail, 'HARD_DELETE', reason, 'ADMIN_PANEL');

      if (moduleName === 'Fine_Records') {
        var unmSheet = getSpreadsheet_().getSheetByName(FLEDX_SHEETS.FINE_UNMATCHED);
        if (unmSheet) {
          var unmRows = getAllRows_(FLEDX_SHEETS.FINE_UNMATCHED);
          for (var u = 0; u < unmRows.length; u++) {
            if (String(unmRows[u].Fine_ID || '').trim().toUpperCase() === resolvedId.toUpperCase()) {
              deleteRowsByRecordIdVerifiedGas_(unmSheet, 'Unmatched_ID', String(unmRows[u].Unmatched_ID || ''));
            }
          }
        }
      }
      deletedCount++;
      deletedIds.push(resolvedId);
    }

    if (deletedCount === 0 && blocked.length > 0) return jsonErr_(blocked[0]);
    if (deletedCount === 0) return jsonErr_('No matching record(s) found to permanently delete.');

    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_(moduleName, 'PERMANENT_DELETE', deletedIds.join(','), ctx.admin.AdminEmail);
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'PERMANENT_DELETE', 'Permanently deleted ' + deletedCount + ' from ' + moduleName + ' (' + deletedIds.join(', ') + ')');
    var msg = blocked.length > 0
      ? 'Permanently deleted ' + deletedCount + ' record(s) from ' + moduleName + '; ' + blocked.length + ' protected (' + blocked[0] + ').'
      : 'Permanently deleted and verified ' + deletedCount + ' record(s) from ' + moduleName + '.';
    return jsonOk_(msg, { deletedCount: deletedCount, deletedIds: deletedIds, blocked: blocked, verifiedGone: true });
  });
}

function handleEmptyRecycleBin_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN']);
  return withLock_(function () {
    var moduleFilter = String((payload && payload.moduleName) || 'ALL').trim();
    var targetModules = (moduleFilter && moduleFilter !== 'ALL' && getSoftDeleteModuleMeta_(moduleFilter))
      ? [moduleFilter]
      : getAllSoftDeleteModuleNames_();

    var deletedCount = 0;
    var blocked = [];
    for (var m = 0; m < targetModules.length; m++) {
      var modName = targetModules[m];
      var meta = getSoftDeleteModuleMeta_(modName);
      if (!meta) continue;
      var sheet = getSpreadsheet_().getSheetByName(meta.sheet);
      if (!sheet) continue;
      var rows = getAllRows_(meta.sheet);
      var archivedRows = rows.filter(function (r) {
        return String(r.Is_Deleted || '').trim().toUpperCase() === 'TRUE';
      });
      for (var i = 0; i < archivedRows.length; i++) {
        var rObj = archivedRows[i];
        var recId = String(rObj[meta.idCol] || '').trim();
        if (!recId) continue;
        var guard = checkProtectedFinancialDeletionGas_(meta.sheet, rObj);
        if (!guard.allowed) {
          blocked.push(guard.reason || (recId + ': Protected'));
          continue;
        }
        var delRes = deleteRowsByRecordIdVerifiedGas_(sheet, meta.idCol, recId);
        if (!delRes.verifiedGone) {
          blocked.push(recId + ': Verification failed');
          continue;
        }
        recordSheetDeletionTombstoneGas_(meta.sheet, recId, ctx.admin.AdminEmail, 'HARD_DELETE', 'Recycle Bin emptied by SUPER_ADMIN', 'ADMIN_PANEL');
        if (modName === 'Fine_Records') {
          var unmSheet = getSpreadsheet_().getSheetByName(FLEDX_SHEETS.FINE_UNMATCHED);
          if (unmSheet) {
            var unmRows = getAllRows_(FLEDX_SHEETS.FINE_UNMATCHED);
            for (var u = 0; u < unmRows.length; u++) {
              if (String(unmRows[u].Fine_ID || '').trim().toUpperCase() === recId.toUpperCase()) {
                deleteRowsByRecordIdVerifiedGas_(unmSheet, 'Unmatched_ID', String(unmRows[u].Unmatched_ID || ''));
              }
            }
          }
        }
        deletedCount++;
      }
    }
    if (deletedCount === 0 && blocked.length > 0) return jsonErr_('No records deleted; ' + blocked.length + ' protected (' + blocked[0] + ').');
    if (deletedCount > 0 && typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_(moduleFilter || 'ALL', 'EMPTY_RECYCLE_BIN', String(deletedCount), ctx.admin.AdminEmail);
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'EMPTY_RECYCLE_BIN', 'Purged ' + deletedCount + ' archived record(s) (scope: ' + (moduleFilter || 'ALL') + ')');
    return jsonOk_(
      deletedCount === 0
        ? 'Recycle Bin is already empty.'
        : 'Recycle Bin emptied: permanently deleted and verified ' + deletedCount + ' record(s).',
      { deletedCount: deletedCount, blocked: blocked, verifiedGone: true }
    );
  });
}

function handleBulkImportData_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var targetModule = String(payload.targetModule || '').trim();
    var duplicateMode = String(payload.duplicateMode || 'SKIP').toUpperCase();
    var sourceType = String(payload.sourceType || 'CSV').toUpperCase();
    var rows = Array.isArray(payload.rows) ? payload.rows : [];
    if (!targetModule || rows.length === 0) return jsonErr_('Target module and rows array are required.');

    var now = nowDubai_();
    var importedCount = 0;
    var updatedCount = 0;
    var skippedCount = 0;
    var failedCount = 0;
    var errors = [];
    var allowRestoreTombstone = Boolean(payload.allowRestoreTombstone === true || String(payload.allowRestoreTombstone || '').toUpperCase() === 'TRUE');
    var tombstoneMap = typeof getActiveTombstoneMapGas_ === 'function' ? getActiveTombstoneMapGas_() : {};

    for (var i = 0; i < rows.length; i++) {
      var r = rows[i] || {};
      if (targetModule === 'Riders') {
        var riderId = String(r.RiderID || '').trim().toUpperCase();
        var fullName = String(r.FullName || '').trim();
        if (!riderId || !fullName) {
          failedCount++;
          errors.push({ rowNumber: i + 1, error: 'Missing RiderID or FullName' });
          continue;
        }
        if (!allowRestoreTombstone && typeof isRecordTombstonedGas_ === 'function' && isRecordTombstonedGas_(FLEDX_SHEETS.RIDERS, riderId, tombstoneMap, 'HARD_DELETE')) {
          skippedCount++;
          errors.push({ rowNumber: i + 1, error: 'Skipped permanently deleted Rider ' + riderId + ' (tombstoned in Sync_Deletions)' });
          continue;
        }
        var existingR = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
        if (existingR) {
          if (duplicateMode === 'UPDATE') {
            var isDeletedExistingR = String(existingR.Is_Deleted || '').trim().toUpperCase() === 'TRUE';
            if (isDeletedExistingR && !allowRestoreTombstone) {
              skippedCount++;
              continue;
            }
            updateRowObj_(FLEDX_SHEETS.RIDERS, existingR._rowIndex, {
              FullName: fullName,
              Mobile: r.Mobile || existingR.Mobile,
              Project: r.Project || existingR.Project,
              WorkLocation: r.WorkLocation || existingR.WorkLocation,
              SIM_Type: r.SIM_Type !== undefined ? String(r.SIM_Type || '').trim() : (existingR.SIM_Type || ''),
              SIM_Type_Other: r.SIM_Type_Other !== undefined ? String(r.SIM_Type_Other || '').trim() : (existingR.SIM_Type_Other || ''),
              Company_Number: r.Company_Number !== undefined ? String(r.Company_Number || '').trim() : (existingR.Company_Number || ''),
              Personal_Number: r.Personal_Number !== undefined ? String(r.Personal_Number || '').trim() : (existingR.Personal_Number || ''),
              Box_Brand: r.Box_Brand !== undefined ? String(r.Box_Brand || '').trim() : (existingR.Box_Brand || ''),
              Box_Brand_Other: r.Box_Brand_Other !== undefined ? String(r.Box_Brand_Other || '').trim() : (existingR.Box_Brand_Other || ''),
              Helmet_Brand: r.Helmet_Brand !== undefined ? String(r.Helmet_Brand || '').trim() : (existingR.Helmet_Brand || ''),
              Helmet_Brand_Other: r.Helmet_Brand_Other !== undefined ? String(r.Helmet_Brand_Other || '').trim() : (existingR.Helmet_Brand_Other || ''),
              Helmet_Branding: r.Helmet_Branding !== undefined ? String(r.Helmet_Branding || '').trim() : (existingR.Helmet_Branding || ''),
              Helmet_Branding_Other: r.Helmet_Branding_Other !== undefined ? String(r.Helmet_Branding_Other || '').trim() : (existingR.Helmet_Branding_Other || ''),
              Box_Branding: r.Box_Branding !== undefined ? String(r.Box_Branding || '').trim() : (existingR.Box_Branding || ''),
              Box_Branding_Other: r.Box_Branding_Other !== undefined ? String(r.Box_Branding_Other || '').trim() : (existingR.Box_Branding_Other || ''),
              SIM_Company: r.SIM_Company !== undefined ? String(r.SIM_Company || '').trim() : (existingR.SIM_Company || ''),
              SIM_Company_Other: r.SIM_Company_Other !== undefined ? String(r.SIM_Company_Other || '').trim() : (existingR.SIM_Company_Other || ''),
              Is_Deleted: allowRestoreTombstone ? 'FALSE' : (existingR.Is_Deleted || 'FALSE'),
              UpdatedAt: now
            });
            if (allowRestoreTombstone && isDeletedExistingR && typeof markTombstoneRestoredGas_ === 'function') {
              markTombstoneRestoredGas_(FLEDX_SHEETS.RIDERS, riderId, ctx.admin.AdminEmail);
            }
            updatedCount++;
          } else {
            skippedCount++;
          }
          continue;
        }
        appendRowObj_(FLEDX_SHEETS.RIDERS, {
          RiderID: riderId,
          FullName: fullName,
          Mobile: String(r.Mobile || '+971500000000'),
          Email: String(r.Email || ''),
          Project: String(r.Project || 'NOON FOOD'),
          BikeBrand: String(r.BikeBrand || 'Honda 150'),
          BikeOwner: String(r.BikeOwner || 'FLEDX Delivery Service'),
          WorkLocation: String(r.WorkLocation || 'ABU DHABI'),
          SIM_Type: String(r.SIM_Type || '').trim(),
          SIM_Type_Other: String(r.SIM_Type_Other || '').trim(),
          Company_Number: String(r.Company_Number || '').trim(),
          Personal_Number: String(r.Personal_Number || '').trim(),
          Box_Brand: String(r.Box_Brand || '').trim(),
          Box_Brand_Other: String(r.Box_Brand_Other || '').trim(),
          Helmet_Brand: String(r.Helmet_Brand || '').trim(),
          Helmet_Brand_Other: String(r.Helmet_Brand_Other || '').trim(),
          Helmet_Branding: String(r.Helmet_Branding || '').trim(),
          Helmet_Branding_Other: String(r.Helmet_Branding_Other || '').trim(),
          Box_Branding: String(r.Box_Branding || '').trim(),
          Box_Branding_Other: String(r.Box_Branding_Other || '').trim(),
          SIM_Company: String(r.SIM_Company || '').trim(),
          SIM_Company_Other: String(r.SIM_Company_Other || '').trim(),
          ProfilePhotoFileID: '',
          PINHash: hashSecret_(String(r.PIN || '1234')),
          Status: String(r.Status || 'APPROVED').toUpperCase(),
          RegistrationDate: now,
          ApprovedBy: ctx.admin.AdminEmail,
          ApprovalDate: now,
          CreatedAt: now,
          UpdatedAt: now,
          Is_Deleted: 'FALSE',
          ProfileLocked: 'FALSE',
          ProfileUpdatedOnceAt: ''
        });
        if (allowRestoreTombstone && typeof markTombstoneRestoredGas_ === 'function') {
          markTombstoneRestoredGas_(FLEDX_SHEETS.RIDERS, riderId, ctx.admin.AdminEmail);
        }
        importedCount++;
      } else if (targetModule === 'Bikes') {
        var bikeId = String(r.BikeID || generateId_('BIKE')).trim().toUpperCase();
        var regNo = String(r.RegistrationNumber || '').trim().toUpperCase();
        if (!regNo) {
          failedCount++;
          errors.push({ rowNumber: i + 1, error: 'Missing RegistrationNumber' });
          continue;
        }
        if (!allowRestoreTombstone && typeof isRecordTombstonedGas_ === 'function' && isRecordTombstonedGas_(FLEDX_SHEETS.BIKES, bikeId, tombstoneMap, 'HARD_DELETE')) {
          skippedCount++;
          errors.push({ rowNumber: i + 1, error: 'Skipped permanently deleted Bike ' + bikeId + ' (tombstoned in Sync_Deletions)' });
          continue;
        }
        var existingB = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', bikeId);
        if (existingB) {
          if (duplicateMode === 'UPDATE') {
            var isDeletedExistingB = String(existingB.Is_Deleted || '').trim().toUpperCase() === 'TRUE';
            if (isDeletedExistingB && !allowRestoreTombstone) {
              skippedCount++;
              continue;
            }
            updateRowObj_(FLEDX_SHEETS.BIKES, existingB._rowIndex, {
              BikeBrand: r.BikeBrand || existingB.BikeBrand,
              CurrentKM: r.CurrentKM ? Number(r.CurrentKM) : existingB.CurrentKM,
              Is_Deleted: allowRestoreTombstone ? 'FALSE' : (existingB.Is_Deleted || 'FALSE'),
              UpdatedAt: now
            });
            if (allowRestoreTombstone && isDeletedExistingB && typeof markTombstoneRestoredGas_ === 'function') {
              markTombstoneRestoredGas_(FLEDX_SHEETS.BIKES, bikeId, ctx.admin.AdminEmail);
            }
            updatedCount++;
          } else {
            skippedCount++;
          }
          continue;
        }
        appendRowObj_(FLEDX_SHEETS.BIKES, {
          BikeID: bikeId,
          BikeBrand: String(r.BikeBrand || 'Honda 150'),
          BikeModel: String(r.BikeModel || ''),
          RegistrationNumber: regNo,
          ChassisNumber: String(r.ChassisNumber || ''),
          EngineNumber: String(r.EngineNumber || ''),
          CurrentKM: Number(r.CurrentKM || 0),
          BikeStatus: String(r.BikeStatus || 'AVAILABLE').toUpperCase(),
          BikeOwner: String(r.BikeOwner || 'FLEDX Delivery Service'),
          WorkLocation: String(r.WorkLocation || 'ABU DHABI'),
          ParkingLocation: String(r.ParkingLocation || ''),
          MulkiyaExpiry: String(r.MulkiyaExpiry || ''),
          CreatedAt: now,
          UpdatedAt: now,
          Is_Deleted: 'FALSE'
        });
        if (allowRestoreTombstone && typeof markTombstoneRestoredGas_ === 'function') {
          markTombstoneRestoredGas_(FLEDX_SHEETS.BIKES, bikeId, ctx.admin.AdminEmail);
        }
        importedCount++;
      }
    }

    appendRowObj_(FLEDX_SHEETS.BULK_IMPORT_HISTORY, {
      ImportID: generateId_('IMP'),
      TargetModule: targetModule,
      SourceType: sourceType,
      DuplicateMode: duplicateMode,
      TotalRows: rows.length,
      ImportedCount: importedCount,
      UpdatedCount: updatedCount,
      SkippedCount: skippedCount,
      FailedCount: failedCount,
      ImportedBy: ctx.admin.AdminEmail,
      CreatedAt: now
    });

    return jsonOk_('Bulk import complete.', {
      importedCount: importedCount,
      updatedCount: updatedCount,
      skippedCount: skippedCount,
      failedCount: failedCount,
      errors: errors
    });
  });
}

function handleAdminGetRiderAccounts_(payload) {
  requireAdminSession_(payload);
  var q = String((payload && payload.search) || '').trim().toLowerCase();
  var statusFilter = String((payload && payload.status) || 'ALL').trim();
  var tombMap = typeof getActiveTombstoneMapGas_ === 'function' ? getActiveTombstoneMapGas_() : {};
  var riders = getAllRows_(FLEDX_SHEETS.RIDERS).filter(function (r) {
    return String(r.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      (typeof isRecordTombstonedGas_ !== 'function' || !isRecordTombstonedGas_(FLEDX_SHEETS.RIDERS, r.RiderID, tombMap, 'HARD_DELETE'));
  });
  var live = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES);
  var sessions = getAllRows_(FLEDX_SHEETS.RIDER_SESSIONS);

  var liveMap = {};
  for (var i = 0; i < live.length; i++) {
    if (String(live[i].AssignmentStatus || '').trim().toUpperCase() === 'ACTIVE') {
      liveMap[String(live[i].RiderID || '').trim().toUpperCase()] = live[i];
    }
  }

  var accounts = [];
  for (var r = 0; r < riders.length; r++) {
    var row = sanitizeRider_(riders[r]);
    var rid = row.RiderID;
    var assign = liveMap[rid];
    var acctStatus = String(row.Account_Status || '').trim();
    if (!acctStatus) {
      var st = String(row.Status || '').trim().toUpperCase();
      acctStatus = st === 'PENDING' ? 'Pending' : (st === 'SUSPENDED' ? 'Suspended' : (st === 'REMOVED' ? 'Removed' : ((st === 'REJECTED' || st === 'INACTIVE') ? 'Inactive' : 'Active')));
    }
    var activeCount = 0;
    for (var s = 0; s < sessions.length; s++) {
      if (String(sessions[s].Rider_ID || '').trim().toUpperCase() === rid && String(sessions[s].Status || '').toUpperCase() === 'ACTIVE') {
        activeCount++;
      }
    }
    var item = {
      RiderID: row.RiderID,
      FullName: row.FullName || '',
      Mobile: row.Mobile || '',
      Email: row.Email || '',
      Project: row.Project || '',
      Status: row.Status || '',
      Account_Status: acctStatus,
      BikeNumber: assign ? (assign.RegistrationNumber || '') : (row.BikeNumber || ''),
      BikeID: assign ? (assign.BikeID || '') : '',
      RegistrationDate: row.RegistrationDate || row.CreatedAt || '',
      ApprovedBy: row.ApprovedBy || '',
      ApprovalDate: row.ApprovalDate || '',
      Force_Password_Reset: String(row.Force_Password_Reset || 'FALSE').toUpperCase() === 'TRUE',
      LastLogin: row.LastLogin || '',
      Password_Updated_At: row.Password_Updated_At || '',
      Active_Session_Count: activeCount,
      Suspension_Reason: row.Account_Status_Reason || row.RejectionReason || ''
    };
    if (statusFilter !== 'ALL' && item.Account_Status !== statusFilter) continue;
    if (q) {
      var hay = [item.RiderID, item.FullName, item.Mobile, item.BikeNumber].join(' ').toLowerCase();
      if (hay.indexOf(q) === -1) continue;
    }
    accounts.push(item);
  }
  accounts.sort(function (a, b) {
    var aPend = a.Account_Status === 'Pending' || a.Status === 'PENDING' ? 0 : 1;
    var bPend = b.Account_Status === 'Pending' || b.Status === 'PENDING' ? 0 : 1;
    if (aPend !== bPend) return aPend - bPend;
    return parseChatTimestampMs_(b.RegistrationDate) - parseChatTimestampMs_(a.RegistrationDate);
  });

  return jsonOk_('Rider accounts loaded.', {
    accounts: accounts,
    resetRequests: getAllRows_(FLEDX_SHEETS.PASSWORD_RESET_REQUESTS).slice(-100).reverse(),
    auditLogs: getAllRows_(FLEDX_SHEETS.RIDER_ACCOUNT_AUDIT).slice(-150).reverse()
  });
}

function handleAdminSetRiderAccountStatus_(payload) {
  return withLock_(function () {
    var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
    var riderId = String((payload && payload.RiderID) || '').trim().toUpperCase();
    var nextStatus = String((payload && payload.Account_Status) || '').trim();
    var reason = String((payload && payload.Reason) || '').trim();
    if (['Active', 'Pending', 'Inactive', 'Suspended', 'Removed'].indexOf(nextStatus) === -1) {
      return jsonErr_('Account_Status must be Active, Pending, Inactive, Suspended, or Removed.');
    }
    var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
    if (!rider) return jsonErr_('Rider not found.');

    var now = nowDubai_();
    var mappedStatus =
      nextStatus === 'Suspended' ? 'SUSPENDED' :
      nextStatus === 'Active' ? 'APPROVED' :
      nextStatus === 'Pending' ? 'PENDING' :
      nextStatus === 'Removed' ? 'REMOVED' : 'INACTIVE';
    var updates = {
      Account_Status: nextStatus,
      Account_Status_Reason: reason,
      Status: mappedStatus,
      UpdatedAt: now
    };
    if (nextStatus === 'Active') {
      updates.ApprovedBy = String(ctx.admin.AdminEmail || ctx.admin.AdminID);
      updates.ApprovalDate = now;
      updates.RejectionReason = '';
      updates.Is_Deleted = 'FALSE';
    }
    updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, updates);
    if (nextStatus !== 'Active') {
      purgeSubjectSessions_(riderId, String(ctx.admin.AdminEmail), 'Account status changed to ' + nextStatus);
    }
    appendRowObj_(FLEDX_SHEETS.RIDER_ACCOUNT_AUDIT, {
      Audit_ID: generateId_('RAUD'),
      Rider_ID: riderId,
      Action: 'ACCOUNT_STATUS_' + nextStatus.toUpperCase(),
      Performed_By: String(ctx.admin.AdminEmail),
      Details: reason || ('Changed status to ' + nextStatus),
      Created_At: now
    });
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_('Riders', 'adminSetRiderAccountStatus', riderId, ctx.admin.AdminEmail);
    }
    return jsonOk_('Rider account status updated to ' + nextStatus + '.', { RiderID: riderId, Account_Status: nextStatus });
  });
}

function handleAdminLogoutRiderAllDevices_(payload) {
  return withLock_(function () {
    var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
    var riderId = String((payload && payload.RiderID) || '').trim().toUpperCase();
    var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
    if (!rider) return jsonErr_('Rider not found.');
    purgeSubjectSessions_(riderId, String(ctx.admin.AdminEmail), 'Admin forced logout from all devices');
    appendRowObj_(FLEDX_SHEETS.RIDER_ACCOUNT_AUDIT, {
      Audit_ID: generateId_('RAUD'),
      Rider_ID: riderId,
      Action: 'LOGOUT_ALL_DEVICES',
      Performed_By: String(ctx.admin.AdminEmail),
      Details: 'Forced logout from all devices',
      Created_At: nowDubai_()
    });
    return jsonOk_('Logged out ' + riderId + ' from all devices.', { RiderID: riderId });
  });
}

function handleAdminForceRiderPasswordReset_(payload) {
  return withLock_(function () {
    var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
    var riderId = String((payload && payload.RiderID) || '').trim().toUpperCase();
    var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
    if (!rider) return jsonErr_('Rider not found.');
    var now = nowDubai_();
    updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, { Force_Password_Reset: 'TRUE', UpdatedAt: now });
    purgeSubjectSessions_(riderId, String(ctx.admin.AdminEmail), 'Admin forced password reset');
    appendRowObj_(FLEDX_SHEETS.RIDER_ACCOUNT_AUDIT, {
      Audit_ID: generateId_('RAUD'),
      Rider_ID: riderId,
      Action: 'FORCE_PASSWORD_RESET',
      Performed_By: String(ctx.admin.AdminEmail),
      Details: 'Admin forced password/PIN reset on next login',
      Created_At: now
    });
    bumpSyncVersionSafe_('Riders', 'adminForceRiderPasswordReset');
    return jsonOk_('Password reset forced for ' + riderId + '.', { RiderID: riderId });
  });
}

function handleAdminApprovePasswordResetRequest_(payload) {
  return withLock_(function () {
    var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
    var resetId = String((payload && payload.Reset_ID) || '').trim();
    var decision = String((payload && payload.Decision) || 'APPROVE').toUpperCase();
    var reqRow = findRowObj_(FLEDX_SHEETS.PASSWORD_RESET_REQUESTS, 'Reset_ID', resetId);
    if (!reqRow) return jsonErr_('Password reset request not found.');
    if (String(reqRow.Used_At || '').trim()) return jsonErr_('This reset request was already completed.');
    var now = nowDubai_();
    if (decision === 'REJECT') {
      updateRowObj_(FLEDX_SHEETS.PASSWORD_RESET_REQUESTS, reqRow._rowIndex, {
        Status: 'REJECTED',
        Processed_By: String(ctx.admin.AdminEmail),
        Remarks: String((payload && payload.Remarks) || 'Rejected by Admin')
      });
      bumpSyncVersionSafe_('Riders', 'adminApprovePasswordResetRequest');
      return jsonOk_('Password reset request rejected.', { Reset_ID: resetId, Status: 'REJECTED' });
    }
    var resetCode = generateSixDigitResetCodeGas_();
    updateRowObj_(FLEDX_SHEETS.PASSWORD_RESET_REQUESTS, reqRow._rowIndex, {
      Code_Hash: hashSecret_(resetCode),
      Status: 'CODE_ISSUED',
      Attempt_Count: 0,
      Expires_At: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      Processed_By: String(ctx.admin.AdminEmail),
      Remarks: String((payload && payload.Remarks) || 'One-time code issued by Admin')
    });
    if (payload.NewPIN) {
      var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', String(reqRow.Rider_ID || '').trim());
      if (rider) {
        updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, {
          PINHash: hashSecret_(String(payload.NewPIN).trim()),
          Force_Password_Reset: 'TRUE',
          Password_Updated_At: now,
          UpdatedAt: now
        });
        purgeSubjectSessions_(String(rider.RiderID), String(ctx.admin.AdminEmail), 'Password reset approved');
      }
    }
    bumpSyncVersionSafe_('Riders', 'adminApprovePasswordResetRequest');
    return jsonOk_('One-time reset code issued. Share it securely with the rider.', {
      Reset_ID: resetId,
      Rider_ID: reqRow.Rider_ID,
      OneTimeResetCode: resetCode,
      ExpiresInMinutes: 30
    });
  });
}

function handleLogBulkExport_(payload) {
  var ctx = requireAdminSession_(payload);
  var entry = {
    ExportID: generateId_('EXP'),
    ModuleName: String((payload && payload.moduleName) || 'Report'),
    Format: String((payload && payload.format) || 'XLSX').toUpperCase(),
    RowCount: Number((payload && payload.rowCount) || 0),
    ExportedBy: String(ctx.admin.AdminEmail),
    FiltersSummary: String((payload && payload.filtersSummary) || ''),
    CreatedAt: nowDubai_()
  };
  appendRowObj_(FLEDX_SHEETS.BULK_EXPORT_HISTORY, entry);
  return jsonOk_('Export logged.', entry);
}

function handleRegisterDeviceToken_(payload) {
  var deviceToken = String((payload && payload.DeviceToken) || '').trim();
  if (!deviceToken || deviceToken.length < 16) {
    return jsonErr_('Valid push device token is required.');
  }
  return jsonOk_('Push alerts use automatic in-app polling on Apps Script mode.', { registered: true, mode: 'GAS_IN_APP_POLLING' });
}

function handleUpdateAppDownload_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var appId = String((payload && payload.AppID) || '').trim().toLowerCase();
  if (!appId) return jsonErr_('AppID is required.');
  logActivity_('ADMIN', ctx.admin.AdminEmail, 'UPDATE_APP_DOWNLOAD', 'Updated app download config for ' + appId);
  return jsonOk_('App download configuration noted for ' + appId + '.', { AppID: appId, UpdatedAt: nowDubai_() });
}

