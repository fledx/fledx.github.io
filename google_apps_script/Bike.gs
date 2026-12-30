/**
 * FLEDX DELIVERY SERVICE — Bike Assignment, Mulkiya Access & History
 */

function normPlateKeyGas_(raw) {
  return String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9]+/g, '');
}

function getActiveBikeForRider_(riderId) {
  var targetRid = String(riderId || '').trim().toUpperCase();
  var assignments = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES);
  var active = null;
  for (var i = assignments.length - 1; i >= 0; i--) {
    if (
      String(assignments[i].RiderID || '').trim().toUpperCase() === targetRid &&
      String(assignments[i].AssignmentStatus || '').trim().toUpperCase() === 'ACTIVE'
    ) {
      active = assignments[i];
      break;
    }
  }
  var allBikes = getAllRows_(FLEDX_SHEETS.BIKES);
  var bike = null;
  if (active) {
    var asnBid = String(active.BikeID || '').trim().toUpperCase();
    var asnPlate = normPlateKeyGas_(active.RegistrationNumber);
    for (var bi = 0; bi < allBikes.length; bi++) {
      var cb = allBikes[bi];
      if (String(cb.Is_Deleted || '').trim().toUpperCase() === 'TRUE') continue;
      if (
        (asnBid && String(cb.BikeID || '').trim().toUpperCase() === asnBid) ||
        (asnPlate && normPlateKeyGas_(cb.RegistrationNumber) === asnPlate)
      ) {
        bike = cb;
        break;
      }
    }
  }
  if (!bike) {
    for (var b2 = 0; b2 < allBikes.length; b2++) {
      var db2 = allBikes[b2];
      if (String(db2.Is_Deleted || '').trim().toUpperCase() === 'TRUE') continue;
      if (String(db2.CurrentRiderID || '').trim().toUpperCase() === targetRid) {
        bike = db2;
        break;
      }
    }
  }
  if (!bike) {
    var riderRow = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', targetRid);
    var riderPlate = normPlateKeyGas_(riderRow && (riderRow.BikeNumber || riderRow.RegistrationNumber));
    if (riderPlate) {
      for (var b3 = 0; b3 < allBikes.length; b3++) {
        var db3 = allBikes[b3];
        if (String(db3.Is_Deleted || '').trim().toUpperCase() === 'TRUE') continue;
        if (normPlateKeyGas_(db3.RegistrationNumber) === riderPlate) {
          bike = db3;
          break;
        }
      }
    }
  }
  if (!bike) return null;
  var mulkiyaFileId = String(bike.MulkiyaFileID || bike.Mulkiya_Drive_File_ID || '').trim();
  var mulkiyaExpiry = String(bike.MulkiyaExpiry || bike.Mulkiya_Expiry_Date || '').trim();
  if (!mulkiyaFileId) {
    try {
      var bDocs = getAllRows_(FLEDX_SHEETS.BIKE_DOCUMENTS);
      var bPlate = normPlateKeyGas_(bike.RegistrationNumber);
      var bId = String(bike.BikeID || '').trim().toUpperCase();
      for (var bd = bDocs.length - 1; bd >= 0; bd--) {
        var dRow = bDocs[bd];
        if (String(dRow.Is_Deleted || '').trim().toUpperCase() === 'TRUE') continue;
        if (String(dRow.Is_Replaced || '').trim().toUpperCase() === 'TRUE') continue;
        if (normBikeDocCatGas_(dRow.Document_Category) !== 'BIKE_REGISTRATION') continue;
        var dBid = String(dRow.Bike_ID || '').trim().toUpperCase();
        var dPlate = normPlateKeyGas_(dRow.Bike_Number || dRow.RegistrationNumber);
        if ((bId && dBid === bId) || (bPlate && dPlate === bPlate)) {
          var df = String(dRow.Drive_File_ID || dRow.File_ID || '').trim();
          if (df) {
            mulkiyaFileId = df;
            mulkiyaExpiry = mulkiyaExpiry || String(dRow.Expiry_Date || '').trim();
            break;
          }
        }
      }
    } catch (e) {}
  }
  var info = computeMulkiyaInfo_(mulkiyaExpiry, mulkiyaFileId);
  return {
    AssignmentID: active ? active.AssignmentID : '',
    AssignedDate: active ? active.AssignedDate : '',
    AssignmentStatus: active ? active.AssignmentStatus : 'ACTIVE',
    BikeID: bike.BikeID,
    BikeBrand: bike.BikeBrand,
    BikeModel: bike.BikeModel,
    RegistrationNumber: bike.RegistrationNumber,
    BikeOwner: bike.BikeOwner,
    WorkLocation: bike.WorkLocation,
    CurrentKM: Number(bike.CurrentKM || 0),
    BikeStatus: bike.BikeStatus,
    HasMulkiya: Boolean(mulkiyaFileId),
    MulkiyaFileID: mulkiyaFileId,
    Mulkiya_Drive_File_ID: mulkiyaFileId,
    MulkiyaExpiry: mulkiyaExpiry,
    Mulkiya_Expiry_Date: info.Mulkiya_Expiry_Date,
    Mulkiya_Status: info.Mulkiya_Status,
    Days_To_Expiry: info.Days_To_Expiry,
    Indicator_Color: info.Indicator_Color
  };
}

function handleGetCurrentAssignedBike_(payload) {
  var ctx = requireRiderSession_(payload);
  var bike = getActiveBikeForRider_(ctx.rider.RiderID);
  return jsonOk_('Assigned bike loaded.', bike);
}

function handleGetBikeMulkiya_(payload) {
  var ctx = requireRiderSession_(payload);
  var activeBike = getActiveBikeForRider_(ctx.rider.RiderID);
  if (!activeBike) {
    return jsonErr_('No active bike assigned. Mulkiya access is restricted.');
  }
  var mulkiyaFileId = String(activeBike.MulkiyaFileID || activeBike.Mulkiya_Drive_File_ID || '').trim();
  if (!mulkiyaFileId) {
    return jsonErr_('Mulkiya has not been uploaded for this bike yet.');
  }
  var mulkiyaExpiry = String(activeBike.MulkiyaExpiry || activeBike.Mulkiya_Expiry_Date || '').trim();
  var info = computeMulkiyaInfo_(mulkiyaExpiry, mulkiyaFileId);
  try {
    var file = DriveApp.getFileById(mulkiyaFileId);
    if (!file || file.isTrashed()) {
      return jsonErr_('Mulkiya file is missing or deleted in Google Drive.');
    }
    var blob = file.getBlob();
    var fileName = file.getName();
    return jsonOk_('Mulkiya loaded securely.', {
      BikeID: activeBike.BikeID,
      RegistrationNumber: activeBike.RegistrationNumber,
      HasMulkiya: true,
      MulkiyaFileID: mulkiyaFileId,
      Mulkiya_Drive_File_ID: mulkiyaFileId,
      MulkiyaExpiry: mulkiyaExpiry,
      Mulkiya_Expiry_Date: info.Mulkiya_Expiry_Date,
      Mulkiya_Status: info.Mulkiya_Status,
      Days_To_Expiry: info.Days_To_Expiry,
      Indicator_Color: info.Indicator_Color,
      FileName: fileName,
      MimeType: inferMimeType_(blob.getContentType() || file.getMimeType(), fileName),
      Base64Data: Utilities.base64Encode(blob.getBytes())
    });
  } catch (err) {
    return jsonErr_('Unable to read Mulkiya file from Google Drive: ' + (err && err.message ? err.message : 'File not found or access denied.'));
  }
}

function handleGetBikeHistory_(payload) {
  var ctx = requireRiderSession_(payload);
  var riderId = ctx.rider.RiderID;
  var handovers = getAllRows_(FLEDX_SHEETS.HANDOVER).filter(function (h) {
    return h.RiderID === riderId;
  });
  var receivings = getAllRows_(FLEDX_SHEETS.RECEIVING).filter(function (r) {
    return r.RiderID === riderId;
  });
  return jsonOk_('Bike history loaded.', {
    handovers: handovers.reverse(),
    receivings: receivings.reverse()
  });
}

function handleGetCompleteBikeInventory_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var tombMap = getActiveTombstoneMapGas_();
  var bikes = getAllRows_(FLEDX_SHEETS.BIKES).filter(function (b) {
    return String(b.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      !isRecordTombstonedGas_(FLEDX_SHEETS.BIKES, b.BikeID, tombMap, 'HARD_DELETE');
  });
  var riders = getAllRows_(FLEDX_SHEETS.RIDERS);
  var riderById = {};
  for (var r = 0; r < riders.length; r++) {
    riderById[String(riders[r].RiderID || '').trim().toUpperCase()] = riders[r];
  }
  var activeByBike = {};
  var assignments = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES);
  for (var a = 0; a < assignments.length; a++) {
    if (String(assignments[a].AssignmentStatus || '').trim().toUpperCase() === 'ACTIVE') {
      activeByBike[String(assignments[a].BikeID || '').trim().toUpperCase()] = assignments[a];
    }
  }
  var damages = [];
  try {
    damages = getAllRows_(FLEDX_SHEETS.BIKE_DAMAGE).filter(function (d) {
      return String(d.Is_Deleted || '').trim().toUpperCase() !== 'TRUE';
    });
  } catch (e) {}
  var oilRows = [];
  try { oilRows = getAllRows_(FLEDX_SHEETS.OIL_CHANGE); } catch (e) {}
  var maintRows = [];
  try { maintRows = getAllRows_(FLEDX_SHEETS.MAINTENANCE_HISTORY); } catch (e) {}
  var historyRows = [];
  try { historyRows = getAllRows_(FLEDX_SHEETS.BIKE_HISTORY); } catch (e) {}
  var transferRows = [];
  try { transferRows = getAllRows_(FLEDX_SHEETS.PARKING_TRANSFERS); } catch (e) {}
  var handoverRows = [];
  try { handoverRows = getAllRows_(FLEDX_SHEETS.HANDOVER); } catch (e) {}
  var receivingRows = [];
  try { receivingRows = getAllRows_(FLEDX_SHEETS.RECEIVING); } catch (e) {}

  var allItems = [];
  for (var i = 0; i < bikes.length; i++) {
    var b = bikes[i];
    var bid = String(b.BikeID || '').trim().toUpperCase();
    var active = activeByBike[bid] || null;
    var rId = active ? String(active.RiderID || '').trim().toUpperCase() : '';
    var rider = rId ? (riderById[rId] || null) : null;
    var bikeDamages = damages.filter(function (d) {
      return String(d.BikeID || '').trim().toUpperCase() === bid;
    });
    var openDamages = bikeDamages.filter(function (d) {
      return String(d.Status || 'OPEN').trim().toUpperCase() !== 'RESOLVED';
    });
    var damageStatus = openDamages.length > 0 ? 'OPEN_DAMAGE' : (bikeDamages.length > 0 ? 'RESOLVED' : 'NONE');
    var bMaint = maintRows.filter(function (m) {
      return String(m.BikeID || '').trim().toUpperCase() === bid;
    });
    var latestMaint = bMaint.length > 0 ? bMaint[bMaint.length - 1] : null;
    var bOil = oilRows.filter(function (o) {
      return String(o.Bike_ID || o.BikeID || '').trim().toUpperCase() === bid;
    });
    var latestOil = bOil.length > 0 ? bOil[bOil.length - 1] : null;
    var bHist = historyRows.filter(function (h) {
      return String(h.BikeID || '').trim().toUpperCase() === bid;
    }).reverse();
    var bTrans = transferRows.filter(function (t) {
      return String(t.BikeID || '').trim().toUpperCase() === bid;
    }).reverse();
    var bHandoverCount = handoverRows.filter(function (h) {
      return String(h.BikeID || '').trim().toUpperCase() === bid;
    }).length;
    var bReceivingCount = receivingRows.filter(function (rc) {
      return String(rc.BikeID || '').trim().toUpperCase() === bid;
    }).length;
    var rawOilKm = latestOil ? (latestOil.Actual_Service_KM !== '' && latestOil.Actual_Service_KM !== undefined ? latestOil.Actual_Service_KM : (latestOil.Submitted_Current_KM !== undefined ? latestOil.Submitted_Current_KM : latestOil.OdometerKM)) : '';
    var parsedOilKm = (rawOilKm !== '' && rawOilKm !== null && rawOilKm !== undefined && isFinite(Number(rawOilKm))) ? Number(rawOilKm) : null;

    allItems.push({
      BikeID: String(b.BikeID || ''),
      RegistrationNumber: String(b.RegistrationNumber || ''),
      BikeBrand: String(b.BikeBrand || ''),
      BikeModel: String(b.BikeModel || ''),
      BikeOwner: String(b.BikeOwner || ''),
      WorkLocation: String(b.WorkLocation || ''),
      ParkingLocation: String(b.ParkingLocation || ''),
      BikeStatus: String(b.BikeStatus || 'AVAILABLE').trim().toUpperCase() || 'AVAILABLE',
      CurrentKM: Number(b.CurrentKM || 0),
      CurrentRiderID: rId,
      CurrentRiderName: String((active && active.RiderName) || (rider && rider.FullName) || ''),
      CurrentRiderMobile: String((rider && rider.Mobile) || ''),
      Project: String((rider && rider.Project) || ''),
      DamageStatus: damageStatus,
      DamageCount: openDamages.length,
      CurrentMechanicName: String((latestOil && latestOil.Mechanic_Name) || (latestMaint && (latestMaint.ResolvedBy || latestMaint.ReportedBy || latestMaint.MechanicName || latestMaint.Mechanic_Name)) || ''),
      CurrentRepairWork: String((latestMaint && (latestMaint.IssueSummary || latestMaint.ResolutionNotes || latestMaint.WorkDone || latestMaint.IssueDescription)) || (latestOil && latestOil.Service_Remarks) || ''),
      LastServiceDate: String((latestOil && (latestOil.Service_Completion_Date || latestOil.Request_Date || latestOil.ServiceDate || latestOil.RequestDate)) || (latestMaint && (latestMaint.ResolvedAt || latestMaint.CreatedAt || latestMaint.ServiceDate)) || ''),
      LastServiceKM: parsedOilKm,
      MulkiyaExpiry: String(b.MulkiyaExpiry || b.Mulkiya_Expiry_Date || ''),
      HandoverCount: bHandoverCount,
      ReceivingCount: bReceivingCount,
      RepairCount: bMaint.length + bOil.length,
      TransferCount: bTrans.length,
      Damages: bikeDamages,
      Transfers: bTrans,
      History: bHist
    });
  }

  var filters = (payload && payload.filters) || {};
  var q = String(filters.search || '').trim().toLowerCase();
  var filtered = allItems.filter(function (item) {
    if (filters.location && filters.location !== 'all' && String(item.WorkLocation).toUpperCase() !== String(filters.location).toUpperCase()) return false;
    if (filters.parking && filters.parking !== 'all' && String(item.ParkingLocation).toUpperCase() !== String(filters.parking).toUpperCase()) return false;
    if (filters.project && filters.project !== 'all' && String(item.Project).toUpperCase() !== String(filters.project).toUpperCase()) return false;
    if (filters.brand && filters.brand !== 'all' && String(item.BikeBrand).toUpperCase() !== String(filters.brand).toUpperCase()) return false;
    if (filters.owner && filters.owner !== 'all' && String(item.BikeOwner).toUpperCase() !== String(filters.owner).toUpperCase()) return false;
    if (filters.bikeStatus && filters.bikeStatus !== 'all' && String(item.BikeStatus).toUpperCase() !== String(filters.bikeStatus).toUpperCase()) return false;
    if (filters.damageStatus && filters.damageStatus !== 'all' && String(item.DamageStatus).toUpperCase() !== String(filters.damageStatus).toUpperCase()) return false;
    if (filters.mechanic && String(item.CurrentMechanicName).toLowerCase().indexOf(String(filters.mechanic).toLowerCase()) === -1) return false;
    if (q) {
      var hay = [item.BikeID, item.RegistrationNumber, item.BikeBrand, item.BikeOwner, item.WorkLocation, item.ParkingLocation, item.CurrentRiderID, item.CurrentRiderName, item.Project, item.CurrentMechanicName].join(' ').toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  });

  var uniq = function (arr) {
    var seen = {};
    var out = [];
    for (var k = 0; k < arr.length; k++) {
      var v = String(arr[k] || '').trim();
      if (v && !seen[v]) { seen[v] = true; out.push(v); }
    }
    return out.sort();
  };

  return jsonOk_('Complete bike inventory loaded.', {
    items: filtered,
    totalCount: allItems.length,
    filteredCount: filtered.length,
    facets: {
      locations: uniq(allItems.map(function (i) { return i.WorkLocation; })),
      parkings: uniq(allItems.map(function (i) { return i.ParkingLocation; })),
      projects: uniq(allItems.map(function (i) { return i.Project; })),
      brands: uniq(allItems.map(function (i) { return i.BikeBrand; })),
      owners: uniq(allItems.map(function (i) { return i.BikeOwner; })),
      statuses: uniq(allItems.map(function (i) { return i.BikeStatus; })),
      mechanics: uniq(allItems.map(function (i) { return i.CurrentMechanicName; }))
    }
  });
}

function handleSubmitParkingTransfer_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var bikeId = String(payload.BikeID || '').trim().toUpperCase();
    var toParking = String(payload.ToParking || '').trim().toUpperCase();
    var toLocation = String(payload.ToLocation || toParking).trim().toUpperCase();
    if (!bikeId) return jsonErr_('Please select a bike.');
    if (!toParking) return jsonErr_('Destination parking location is required.');
    var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', bikeId);
    if (!bike) return jsonErr_('Bike not found.');

    var fromParking = String(bike.ParkingLocation || '').trim();
    var fromLocation = String(bike.WorkLocation || '').trim();
    var fromStatus = String(bike.BikeStatus || '');
    var transferId = generateId_('PTR');
    var now = nowDubai_();
    var actor = String(ctx.admin.AdminEmail || ctx.admin.AdminID);
    var rec = {
      Transfer_ID: transferId,
      BikeID: String(bike.BikeID),
      RegistrationNumber: String(bike.RegistrationNumber || ''),
      From_Parking: fromParking,
      To_Parking: toParking,
      From_Location: fromLocation,
      To_Location: toLocation,
      Transfer_Date: String(payload.TransferDate || todayDubai_()),
      Transfer_Time: String(payload.TransferTime || now.slice(11, 16)),
      Reason: String(payload.Reason || '').trim(),
      Condition_Notes: String(payload.ConditionNotes || '').trim(),
      PhotoFileIDs: '',
      Transferred_By: actor,
      created_at: now,
      updated_at: now,
      updated_by: actor
    };
    ensureSheetWithHeaders_(FLEDX_SHEETS.PARKING_TRANSFERS);
    appendRowObj_(FLEDX_SHEETS.PARKING_TRANSFERS, rec);

    var activeAsn = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
      return String(a.BikeID || '').trim().toUpperCase() === bikeId && String(a.AssignmentStatus || '').trim().toUpperCase() === 'ACTIVE';
    })[0];
    var nextStatus = fromStatus;
    if (!activeAsn && fromStatus.toUpperCase() !== 'MAINTENANCE' && fromStatus.toUpperCase() !== 'DAMAGED') {
      nextStatus = 'PARKING';
    }
    updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, {
      ParkingLocation: toParking,
      WorkLocation: toLocation,
      BikeStatus: nextStatus,
      UpdatedAt: now
    });
    ensureSheetWithHeaders_(FLEDX_SHEETS.BIKE_HISTORY);
    appendRowObj_(FLEDX_SHEETS.BIKE_HISTORY, {
      History_ID: generateId_('BHIS'),
      BikeID: String(bike.BikeID),
      RegistrationNumber: String(bike.RegistrationNumber || ''),
      Event_Type: 'PARKING_TRANSFER',
      Event_Date: rec.Transfer_Date,
      Reference_ID: transferId,
      RiderID: '',
      RiderName: '',
      Mechanic_ID: '',
      Mechanic_Name: '',
      From_Location: fromParking || fromLocation,
      To_Location: toParking,
      From_Status: fromStatus,
      To_Status: nextStatus,
      Odometer_KM: bike.CurrentKM || '',
      Summary: 'Parking transfer: ' + (fromParking || fromLocation || '—') + ' -> ' + toParking,
      Details: [rec.Reason, rec.Condition_Notes].filter(Boolean).join(' · '),
      PhotoFileIDs: '',
      created_at: now,
      updated_at: now,
      updated_by: actor
    });
    logActivity_('ADMIN', actor, 'PARKING_TRANSFER', bike.BikeID + ': ' + (fromParking || '—') + ' -> ' + toParking);
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_('bikes', 'PARKING_TRANSFER', transferId, actor);
    }
    return jsonOk_('Bike ' + bike.RegistrationNumber + ' transferred to ' + toParking + '.', rec);
  });
}

function handleSubmitBikeDamageReport_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var bikeId = String(payload.BikeID || '').trim().toUpperCase();
    if (!bikeId) return jsonErr_('Please select a bike.');
    var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', bikeId);
    if (!bike) return jsonErr_('Bike not found.');

    var areas = Array.isArray(payload.DamageAreas) ? payload.DamageAreas.join(', ') : String(payload.DamageAreas || '').trim();
    var description = String(payload.Description || '').trim();
    if (!areas && !description) return jsonErr_('Please select damage areas or describe the damage.');

    var damageId = generateId_('DMG');
    var now = nowDubai_();
    var actor = String(ctx.admin.AdminEmail || ctx.admin.AdminID);
    var activeAsn = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
      return String(a.BikeID || '').trim().toUpperCase() === bikeId && String(a.AssignmentStatus || '').trim().toUpperCase() === 'ACTIVE';
    })[0];
    var nextRaw = String(payload.NextBikeStatus || '').trim().toUpperCase();
    var nextStatus = ['DAMAGED', 'MAINTENANCE', 'PARKING', 'AVAILABLE'].indexOf(nextRaw) !== -1 ? nextRaw : '';
    var prevStatus = String(bike.BikeStatus || '');

    var rec = {
      Damage_ID: damageId,
      BikeID: String(bike.BikeID),
      RegistrationNumber: String(bike.RegistrationNumber || ''),
      RiderID: String(payload.RiderID || (activeAsn && activeAsn.RiderID) || ''),
      RiderName: String(payload.RiderName || (activeAsn && activeAsn.RiderName) || ''),
      Damage_Date: String(payload.DamageDate || todayDubai_()),
      Severity: String(payload.Severity || 'Minor').trim(),
      Damage_Areas: areas,
      Description: description,
      Action_Required: String(payload.ActionRequired || 'Workshop Review').trim(),
      NextBikeStatus: nextStatus || prevStatus,
      PhotoFileIDs: '',
      Status: 'OPEN',
      Reported_By: actor,
      Resolved_By: '',
      Resolved_At: '',
      created_at: now,
      updated_at: now,
      updated_by: actor,
      Is_Deleted: 'FALSE'
    };
    ensureSheetWithHeaders_(FLEDX_SHEETS.BIKE_DAMAGE);
    appendRowObj_(FLEDX_SHEETS.BIKE_DAMAGE, rec);
    if (nextStatus) {
      updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, { BikeStatus: nextStatus, UpdatedAt: now });
    }
    logActivity_('ADMIN', actor, 'BIKE_DAMAGE', bike.BikeID + ' (' + rec.Severity + '): ' + areas);
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_('bikes', 'BIKE_DAMAGE', damageId, actor);
    }
    return jsonOk_('Damage report ' + damageId + ' recorded for ' + bike.RegistrationNumber + '.', rec);
  });
}
