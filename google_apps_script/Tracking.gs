/**
 * FLEDX DELIVERY SERVICE — Live GPS Rider Tracking, Duty Lifecycle & Health Alerts Module (GAS)
 */

function parseTrackingMsGas_(raw) {
  if (raw === null || raw === undefined || raw === '') return 0;
  if (typeof raw === 'number') return isFinite(raw) ? raw : 0;
  var ms = parseChatTimestampMs_(raw);
  return ms || 0;
}

function validateTimestampGas_(raw, nowMs, maxFutureSkewMs, maxPastAgeMs) {
  var s = String(raw === null || raw === undefined ? '' : raw).trim();
  if (!s) return { ok: true, timestamp: nowDubai_(), ms: nowMs };
  var ms = parseTrackingMsGas_(raw);
  if (!ms || !isFinite(ms) || ms <= 0) {
    return { ok: false, error: 'Invalid location timestamp format.' };
  }
  if (ms > nowMs + (maxFutureSkewMs || 120000)) {
    return { ok: false, error: 'Location timestamp is too far in the future.' };
  }
  if (maxPastAgeMs && ms < nowMs - maxPastAgeMs) {
    return { ok: false, error: 'Location timestamp is older than allowed retention.' };
  }
  return { ok: true, timestamp: s, ms: ms };
}

function isDuplicateHistoryGas_(existingRows, riderId, lat, lng, tsStr, tsMs) {
  var target = String(riderId || '').trim().toUpperCase();
  if (!target || !existingRows || !existingRows.length) return false;
  for (var i = existingRows.length - 1; i >= Math.max(0, existingRows.length - 120); i--) {
    var h = existingRows[i];
    if (String(h.Rider_ID || '').trim().toUpperCase() !== target) continue;
    var hLat = Number(h.Latitude);
    var hLng = Number(h.Longitude);
    if (!isFinite(hLat) || !isFinite(hLng)) continue;
    var hTs = String(h.Location_Timestamp || '').trim();
    if (hTs === tsStr && Math.abs(hLat - lat) < 0.00001 && Math.abs(hLng - lng) < 0.00001) {
      return true;
    }
    var hMs = parseTrackingMsGas_(hTs);
    if (hMs > 0 && Math.abs(hMs - tsMs) <= 5000) {
      var distM = haversineKmGas_(hLat, hLng, lat, lng) * 1000;
      if (distM <= 5) return true;
    }
  }
  return false;
}

function getTrackingThresholdsGas_() {
  var m = getSettingsMap_();
  var delayed = Number(m.TRACKING_DELAYED_GPS_SECONDS);
  var offline = Number(m.TRACKING_OFFLINE_HEARTBEAT_SECONDS);
  var ret = Number(m.TRACKING_RETENTION_DAYS);
  var moving = Number(m.TRACKING_MOVING_INTERVAL_SECONDS);
  var stationary = Number(m.TRACKING_STATIONARY_INTERVAL_SECONDS);
  var stopRad = Number(m.TRACKING_STOP_RADIUS_METERS);
  var minStop = Number(m.TRACKING_MIN_STOP_MINUTES);
  var maxAcc = Number(m.TRACKING_MAX_ACCURACY_METERS);
  return {
    delayedGpsSeconds: isFinite(delayed) && delayed >= 30 ? Math.min(3600, Math.round(delayed)) : 120,
    offlineHeartbeatSeconds: isFinite(offline) && offline >= 60 ? Math.min(7200, Math.round(offline)) : 300,
    retentionDays: isFinite(ret) && ret >= 1 ? Math.min(365, Math.round(ret)) : 30,
    movingIntervalSeconds: isFinite(moving) && moving >= 10 ? Math.min(120, Math.round(moving)) : 20,
    stationaryIntervalSeconds: isFinite(stationary) && stationary >= 30 ? Math.min(600, Math.round(stationary)) : 90,
    stopRadiusMeters: isFinite(stopRad) && stopRad >= 10 ? Math.min(250, Math.round(stopRad)) : 35,
    minStopMinutes: isFinite(minStop) && minStop >= 1 ? Math.min(120, Math.round(minStop)) : 3,
    maxAccuracyMeters: isFinite(maxAcc) && maxAcc >= 10 ? Math.min(500, Math.round(maxAcc)) : 60
  };
}

function haversineKmGas_(lat1, lon1, lat2, lon2) {
  var toRad = function (deg) { return (deg * Math.PI) / 180; };
  var dLat = toRad(lat2 - lat1);
  var dLon = toRad(lon2 - lon1);
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return 6371 * c;
}

function summarizeRouteGas_(rawPoints) {
  var pts = (rawPoints || [])
    .map(function (p) {
      var lat = Number(p.Latitude);
      var lng = Number(p.Longitude);
      var ms = parseTrackingMsGas_(p.Location_Timestamp || p.Created_At);
      var spd = Number(p.Speed || 0);
      return {
        raw: p,
        lat: lat,
        lng: lng,
        ms: ms,
        spd: isFinite(spd) && spd >= 0 ? spd : 0,
        ts: String(p.Location_Timestamp || p.Created_At || '')
      };
    })
    .filter(function (p) {
      return isFinite(p.lat) && isFinite(p.lng) && (Math.abs(p.lat) > 0.00001 || Math.abs(p.lng) > 0.00001);
    })
    .sort(function (a, b) { return a.ms - b.ms; });

  if (pts.length === 0) {
    return {
      pointCount: 0,
      totalDistanceKm: 0,
      durationMinutes: 0,
      maxSpeedKmh: 0,
      avgSpeedKmh: 0,
      startTime: '',
      endTime: '',
      startPoint: null,
      endPoint: null
    };
  }

  var dist = 0;
  var maxSpd = 0;
  var spdSum = 0;
  for (var i = 0; i < pts.length; i++) {
    if (pts[i].spd > maxSpd) maxSpd = pts[i].spd;
    spdSum += pts[i].spd;
    if (i > 0) {
      var seg = haversineKmGas_(pts[i - 1].lat, pts[i - 1].lng, pts[i].lat, pts[i].lng);
      if (isFinite(seg) && seg >= 0 && seg < 50) dist += seg;
    }
  }
  var first = pts[0];
  var last = pts[pts.length - 1];
  var durationMin = first.ms > 0 && last.ms > first.ms ? Math.round(((last.ms - first.ms) / 60000) * 10) / 10 : 0;
  return {
    pointCount: pts.length,
    totalDistanceKm: Math.round(dist * 100) / 100,
    durationMinutes: durationMin,
    maxSpeedKmh: Math.round(maxSpd * 10) / 10,
    avgSpeedKmh: Math.round((spdSum / pts.length) * 10) / 10,
    startTime: first.ts,
    endTime: last.ts,
    startPoint: { latitude: first.lat, longitude: first.lng, timestamp: first.ts },
    endPoint: { latitude: last.lat, longitude: last.lng, timestamp: last.ts }
  };
}

function sanitizeGpsCoordsGas_(payload) {
  var lat = Number(payload && payload.latitude);
  var lng = Number(payload && payload.longitude);
  if (!isFinite(lat) || !isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return { ok: false, error: 'Invalid GPS coordinates.' };
  }
  if (Math.abs(lat) < 0.00001 && Math.abs(lng) < 0.00001) {
    return { ok: false, error: 'Null-island (0,0) coordinates rejected.' };
  }
  var spdRaw = Number(payload && payload.speed);
  var speedKmh = 0;
  if (isFinite(spdRaw) && spdRaw >= 0) {
    speedKmh = Math.min(220, Math.round((payload.speedUnit === 'kmh' ? spdRaw : spdRaw * 3.6) * 10) / 10);
  }
  var accRaw = Number(payload && payload.accuracy);
  var accuracyM = isFinite(accRaw) && accRaw >= 0 ? Math.round(accRaw * 10) / 10 : '';
  var headRaw = Number(payload && payload.heading);
  var heading = isFinite(headRaw) && headRaw >= 0 && headRaw <= 360 ? Math.round(headRaw) : '';
  return {
    ok: true,
    latitude: Math.round(lat * 1000000) / 1000000,
    longitude: Math.round(lng * 1000000) / 1000000,
    accuracyM: accuracyM,
    speedKmh: speedKmh,
    heading: heading
  };
}

function classifyTrackingGas_(liveRow, devRow, nowMs, thresholds) {
  var gpsPerm = String((devRow && devRow.GPS_Permission_Status) || 'UNKNOWN').trim().toUpperCase();
  var onlineRaw = String((devRow && devRow.Online_Status) || '').trim().toUpperCase();
  var explicitStatus = String((devRow && devRow.Device_Status) || (liveRow && liveRow.Device_Status) || '').trim().toUpperCase();
  var pushStatus = String((devRow && devRow.Push_Token_Status) || 'UNKNOWN').trim().toUpperCase();
  var bgMode = String((devRow && devRow.Background_Mode) || '').trim().toUpperCase();
  var errMsg = String((devRow && devRow.Last_Error_Message) || '').trim().toUpperCase();

  var gpsMs = parseTrackingMsGas_((liveRow && liveRow.Location_Timestamp) || (devRow && devRow.Last_GPS_Update));
  var hbMs = parseTrackingMsGas_((devRow && devRow.Last_Heartbeat) || (liveRow && liveRow.Last_Heartbeat));
  var gpsAge = gpsMs > 0 ? Math.max(0, Math.round((nowMs - gpsMs) / 1000)) : null;
  var hbAge = hbMs > 0 ? Math.max(0, Math.round((nowMs - hbMs) / 1000)) : null;

  var uninstallSuspected = pushStatus === 'INVALID_TOKEN' || pushStatus === 'UNREGISTERED' || pushStatus === 'REVOKED';
  var hasCoord = Boolean(liveRow && isFinite(Number(liveRow.Latitude)) && isFinite(Number(liveRow.Longitude)) &&
    (Math.abs(Number(liveRow.Latitude)) > 0.00001 || Math.abs(Number(liveRow.Longitude)) > 0.00001));

  if (uninstallSuspected && (hbAge === null || hbAge > thresholds.offlineHeartbeatSeconds)) {
    return {
      color: 'RED',
      deviceStatus: 'MAYBE_UNINSTALLED',
      detailedStatus: 'DEVICE_UNREACHABLE',
      label: 'Device Unreachable',
      statusReason: 'Push token invalidated and device heartbeat unavailable.',
      gpsAgeSeconds: gpsAge,
      heartbeatAgeSeconds: hbAge,
      isUpdating: false,
      locationAvailable: false,
      uninstallSuspected: true
    };
  }

  var hbExpired = hbAge === null || hbAge > thresholds.offlineHeartbeatSeconds;
  var explicitlyOffline = onlineRaw === 'OFFLINE' || (onlineRaw !== 'ONLINE' && (explicitStatus === 'OFFLINE' || explicitStatus === 'UNREACHABLE'));
  if (explicitlyOffline || (hbExpired && (gpsAge === null || gpsAge > thresholds.offlineHeartbeatSeconds))) {
    if (hasCoord && gpsAge !== null) {
      return {
        color: 'RED',
        deviceStatus: 'OFFLINE',
        detailedStatus: 'LAST_KNOWN_LOCATION',
        label: 'Last Known Location',
        statusReason: 'Device offline or background paused. Showing last recorded GPS position (' + gpsAge + 's ago).',
        gpsAgeSeconds: gpsAge,
        heartbeatAgeSeconds: hbAge,
        isUpdating: false,
        locationAvailable: true,
        uninstallSuspected: uninstallSuspected
      };
    }
    return {
      color: 'RED',
      deviceStatus: 'UNREACHABLE',
      detailedStatus: hbMs === 0 ? 'TRACKING_SETUP_REQUIRED' : 'DEVICE_UNREACHABLE',
      label: hbMs === 0 ? 'Tracking Setup Required' : 'Device Unreachable',
      statusReason: hbMs === 0 ? 'Rider has not completed initial location permission setup yet.' : 'Device is offline, force-stopped, or heartbeat timed out.',
      gpsAgeSeconds: gpsAge,
      heartbeatAgeSeconds: hbAge,
      isUpdating: false,
      locationAvailable: false,
      uninstallSuspected: uninstallSuspected
    };
  }

  if (gpsPerm === 'DENIED' || gpsPerm === 'UNSUPPORTED') {
    return {
      color: 'YELLOW',
      deviceStatus: 'DELAYED',
      detailedStatus: gpsPerm === 'UNSUPPORTED' ? 'GPS_DISABLED' : 'GPS_PERMISSION_REVOKED',
      label: gpsPerm === 'UNSUPPORTED' ? 'GPS Disabled' : 'GPS Permission Revoked',
      statusReason: gpsPerm === 'UNSUPPORTED' ? 'Device does not support GPS geolocation.' : 'Location permission was denied or revoked in device/browser settings.',
      gpsAgeSeconds: gpsAge,
      heartbeatAgeSeconds: hbAge,
      isUpdating: false,
      locationAvailable: false,
      uninstallSuspected: uninstallSuspected
    };
  }

  if (bgMode === 'GPS_OFF' || bgMode === 'GPS_DISABLED' || errMsg.indexOf('GPS_DISABLED') !== -1 || errMsg.indexOf('LOCATION SERVICES OFF') !== -1) {
    return {
      color: 'YELLOW',
      deviceStatus: 'DELAYED',
      detailedStatus: 'GPS_DISABLED',
      label: 'GPS Disabled',
      statusReason: 'Device GPS / Location Services are switched off.',
      gpsAgeSeconds: gpsAge,
      heartbeatAgeSeconds: hbAge,
      isUpdating: false,
      locationAvailable: hasCoord,
      uninstallSuspected: uninstallSuspected
    };
  }

  if (bgMode === 'NETWORK_UNAVAILABLE' || errMsg.indexOf('NETWORK_UNAVAILABLE') !== -1 || errMsg.indexOf('OFFLINE') !== -1) {
    return {
      color: 'YELLOW',
      deviceStatus: 'DELAYED',
      detailedStatus: 'NETWORK_UNAVAILABLE',
      label: 'Network Unavailable',
      statusReason: 'Device lost internet connectivity; queuing GPS points locally.',
      gpsAgeSeconds: gpsAge,
      heartbeatAgeSeconds: hbAge,
      isUpdating: false,
      locationAvailable: hasCoord,
      uninstallSuspected: uninstallSuspected
    };
  }

  if (hasCoord && gpsAge !== null && gpsAge <= thresholds.delayedGpsSeconds) {
    return {
      color: 'GREEN',
      deviceStatus: 'ONLINE',
      detailedStatus: 'LOCATION_UPDATING',
      label: 'Location Updating',
      statusReason: 'Automatic GPS tracking active with fresh coordinates.',
      gpsAgeSeconds: gpsAge,
      heartbeatAgeSeconds: hbAge,
      isUpdating: true,
      locationAvailable: true,
      uninstallSuspected: uninstallSuspected
    };
  }

  if (gpsPerm === 'GRANTED') {
    return {
      color: 'YELLOW',
      deviceStatus: 'DELAYED',
      detailedStatus: 'LOCATION_DELAYED',
      label: 'Location Delayed',
      statusReason: gpsAge === null ? 'Permission granted; waiting for first GPS fix.' : ('Last GPS update was ' + gpsAge + 's ago.'),
      gpsAgeSeconds: gpsAge,
      heartbeatAgeSeconds: hbAge,
      isUpdating: false,
      locationAvailable: hasCoord,
      uninstallSuspected: uninstallSuspected
    };
  }

  return {
    color: 'YELLOW',
    deviceStatus: 'DELAYED',
    detailedStatus: 'TRACKING_SETUP_REQUIRED',
    label: 'Tracking Setup Required',
    statusReason: 'App online, awaiting one-time rider location permission setup.',
    gpsAgeSeconds: gpsAge,
    heartbeatAgeSeconds: hbAge,
    isUpdating: false,
    locationAvailable: hasCoord,
    uninstallSuspected: uninstallSuspected
  };
}

function upsertLiveRowGas_(riderId, updates) {
  var rows = getAllRows_(FLEDX_SHEETS.RIDER_LIVE_LOCATIONS);
  var target = String(riderId || '').trim().toUpperCase();
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].Rider_ID || '').trim().toUpperCase() === target) {
      updateRowObj_(FLEDX_SHEETS.RIDER_LIVE_LOCATIONS, rows[i]._rowIndex, updates);
      var merged = {};
      for (var k in rows[i]) if (k !== '_rowIndex') merged[k] = rows[i][k];
      for (var u in updates) merged[u] = updates[u];
      return merged;
    }
  }
  var created = { Rider_ID: target };
  for (var uk in updates) created[uk] = updates[uk];
  appendRowObj_(FLEDX_SHEETS.RIDER_LIVE_LOCATIONS, created);
  return created;
}

function upsertDeviceRowGas_(riderId, updates) {
  var rows = getAllRows_(FLEDX_SHEETS.RIDER_DEVICE_STATUS);
  var target = String(riderId || '').trim().toUpperCase();
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].Rider_ID || '').trim().toUpperCase() === target) {
      updateRowObj_(FLEDX_SHEETS.RIDER_DEVICE_STATUS, rows[i]._rowIndex, updates);
      var merged = {};
      for (var k in rows[i]) if (k !== '_rowIndex') merged[k] = rows[i][k];
      for (var u in updates) merged[u] = updates[u];
      return merged;
    }
  }
  var created = { Rider_ID: target };
  for (var uk in updates) created[uk] = updates[uk];
  appendRowObj_(FLEDX_SHEETS.RIDER_DEVICE_STATUS, created);
  return created;
}

function resolveAlertsGas_(riderId, alertTypes, nowStr) {
  var rows = getAllRows_(FLEDX_SHEETS.RIDER_TRACKING_ALERTS);
  var target = String(riderId || '').trim().toUpperCase();
  for (var i = 0; i < rows.length; i++) {
    var st = String(rows[i].Alert_Status || '').toUpperCase();
    var tp = String(rows[i].Alert_Type || '').toUpperCase();
    if (String(rows[i].Rider_ID || '').trim().toUpperCase() === target && st !== 'RESOLVED' && alertTypes.indexOf(tp) !== -1) {
      updateRowObj_(FLEDX_SHEETS.RIDER_TRACKING_ALERTS, rows[i]._rowIndex, {
        Alert_Status: 'RESOLVED',
        Resolved_At: nowStr,
        Updated_At: nowStr
      });
    }
  }
}

function raiseAlertGas_(alertType, severity, riderId, riderName, bikeNumber, msg, scopeToken, nowStr) {
  var key = alertType + ':' + riderId + ':' + scopeToken;
  var rows = getAllRows_(FLEDX_SHEETS.RIDER_TRACKING_ALERTS);
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].Alert_Key || '') === key && String(rows[i].Alert_Status || '').toUpperCase() !== 'RESOLVED') {
      return;
    }
  }
  appendRowObj_(FLEDX_SHEETS.RIDER_TRACKING_ALERTS, {
    Alert_ID: generateId_('TRKA'),
    Alert_Key: key,
    Alert_Type: alertType,
    Severity: severity,
    Rider_ID: riderId,
    Rider_Name: riderName,
    Bike_Number: bikeNumber,
    Message: msg,
    Alert_Status: 'OPEN',
    Acknowledged_By: '',
    Acknowledged_At: '',
    Resolved_At: '',
    Created_At: nowStr,
    Updated_At: nowStr
  });
}

function handleRiderCompleteTrackingSetup_(payload) {
  var sess = requireRiderSession_(payload);
  var rider = sess.rider;
  var riderId = String(rider.RiderID || '').trim().toUpperCase();
  var bike = getActiveBikeForRider_(riderId);
  var bikeId = bike ? String(bike.BikeID || '') : '';
  var bikeNo = bike ? String(bike.RegistrationNumber || '') : String(rider.BikeNumber || '');
  var nowStr = nowDubai_();
  var todayKey = todayDubai_();
  var thresholds = getTrackingThresholdsGas_();
  var gpsPerm = String((payload && (payload.gpsPermission || payload.gpsPermissionStatus)) || 'PROMPT').toUpperCase();
  var bgMode = String((payload && payload.backgroundMode) || (gpsPerm === 'GRANTED' ? 'AUTO_TRACKING_READY' : 'SETUP_PENDING')).toUpperCase();

  var liveUpdates = {
    Rider_Name: String(rider.FullName || riderId),
    Bike_ID: bikeId,
    Bike_Number: bikeNo,
    Mobile_Number: String(rider.Mobile || rider.Company_Number || ''),
    Device_Status: gpsPerm === 'GRANTED' ? 'ONLINE' : 'DELAYED',
    Last_Heartbeat: nowStr,
    Tracking_Mode: String((payload && payload.trackingMode) || 'BALANCED').toUpperCase(),
    Updated_At: nowStr
  };
  var devUpdates = {
    Rider_Name: String(rider.FullName || riderId),
    Bike_Number: bikeNo,
    Device_ID: String((payload && payload.deviceId) || ''),
    Device_Platform: String((payload && payload.platform) || 'WEB'),
    App_Version: String((payload && payload.appVersion) || 'PWA-1.0'),
    GPS_Permission_Status: gpsPerm,
    Push_Token_Status: String((payload && payload.pushTokenStatus) || 'UNKNOWN').toUpperCase(),
    Wake_Lock_Supported: payload && payload.wakeLockSupported ? 'TRUE' : 'FALSE',
    Background_Mode: bgMode,
    Online_Status: 'ONLINE',
    Device_Status: gpsPerm === 'GRANTED' ? 'ONLINE' : 'DELAYED',
    Last_Heartbeat: nowStr,
    Last_Error_Message: gpsPerm === 'DENIED' ? 'Location permission denied during setup' : '',
    Updated_At: nowStr
  };

  var coords = sanitizeGpsCoordsGas_(payload);
  if (coords.ok) {
    var tsValSetup = validateTimestampGas_(payload && payload.timestamp, Date.now(), 120000, thresholds.retentionDays * 86400000);
    if (tsValSetup.ok) {
      var ts = tsValSetup.timestamp;
      liveUpdates.Latitude = coords.latitude;
      liveUpdates.Longitude = coords.longitude;
      liveUpdates.Accuracy_M = coords.accuracyM;
      liveUpdates.Speed = coords.speedKmh;
      liveUpdates.Heading = coords.heading;
      liveUpdates.Location_Timestamp = ts;
      devUpdates.Last_GPS_Update = ts;
      var histSetup = getAllRows_(FLEDX_SHEETS.RIDER_LOCATION_HISTORY);
      if (!isDuplicateHistoryGas_(histSetup, riderId, coords.latitude, coords.longitude, ts, tsValSetup.ms)) {
        appendRowObj_(FLEDX_SHEETS.RIDER_LOCATION_HISTORY, {
          History_ID: generateId_('TRKH'),
          Rider_ID: riderId,
          Bike_Number: bikeNo,
          Latitude: coords.latitude,
          Longitude: coords.longitude,
          Accuracy_M: coords.accuracyM,
          Speed: coords.speedKmh,
          Heading: coords.heading,
          Duty_Status: 'AUTO',
          Location_Timestamp: ts,
          Date_Key: ts.slice(0, 10) || todayKey,
          Point_Type: 'INITIAL_SETUP',
          Created_At: nowStr
        });
      }
    }
  }

  var liveRow = upsertLiveRowGas_(riderId, liveUpdates);
  var devRow = upsertDeviceRowGas_(riderId, devUpdates);
  if (gpsPerm === 'GRANTED') {
    resolveAlertsGas_(riderId, ['GPS_PERMISSION_REVOKED', 'GPS_DISABLED', 'OFFLINE_TIMEOUT', 'POSSIBLE_UNINSTALL'], nowStr);
    raiseAlertGas_('TRACKING_SETUP_COMPLETED', 'LOW', riderId, String(rider.FullName || riderId), bikeNo, String(rider.FullName || riderId) + ' (' + riderId + ') completed automatic location tracking setup.', todayKey, nowStr);
  } else if (gpsPerm === 'DENIED') {
    raiseAlertGas_('GPS_PERMISSION_REVOKED', 'HIGH', riderId, String(rider.FullName || riderId), bikeNo, String(rider.FullName || riderId) + ' (' + riderId + ') denied location permission during setup.', todayKey, nowStr);
  }
  logActivity_('RIDER', riderId, 'RIDER_TRACKING_SETUP', 'Tracking setup status: ' + gpsPerm);
  return jsonOk_(gpsPerm === 'GRANTED' ? 'Automatic location tracking setup completed.' : 'Tracking setup status saved.', {
    gpsPermission: gpsPerm,
    liveLocation: liveRow,
    deviceStatus: devRow,
    classification: classifyTrackingGas_(liveRow, devRow, Date.now(), thresholds),
    thresholds: thresholds
  });
}

function handleRiderStartDuty_(payload) {
  var sess = requireRiderSession_(payload);
  var rider = sess.rider;
  var riderId = String(rider.RiderID || '').trim().toUpperCase();
  var bike = getActiveBikeForRider_(riderId);
  var bikeId = bike ? String(bike.BikeID || '') : '';
  var bikeNo = bike ? String(bike.RegistrationNumber || '') : String(rider.BikeNumber || '');
  var nowStr = nowDubai_();
  var gpsPerm = String((payload && (payload.gpsPermission || payload.gpsPermissionStatus)) || 'PROMPT').toUpperCase();

  var liveUpdates = {
    Rider_Name: String(rider.FullName || riderId),
    Bike_ID: bikeId,
    Bike_Number: bikeNo,
    Mobile_Number: String(rider.Mobile || rider.Company_Number || ''),
    Duty_Status: 'ON_DUTY',
    Duty_Started_At: nowStr,
    Device_Status: 'ONLINE',
    Last_Heartbeat: nowStr,
    Tracking_Mode: String((payload && payload.trackingMode) || 'BALANCED').toUpperCase(),
    Updated_At: nowStr
  };
  var devUpdates = {
    Rider_Name: String(rider.FullName || riderId),
    Bike_Number: bikeNo,
    Device_ID: String((payload && payload.deviceId) || ''),
    Device_Platform: String((payload && payload.platform) || 'WEB'),
    App_Version: String((payload && payload.appVersion) || 'PWA-1.0'),
    GPS_Permission_Status: gpsPerm,
    Push_Token_Status: String((payload && payload.pushTokenStatus) || 'UNKNOWN').toUpperCase(),
    Wake_Lock_Supported: payload && payload.wakeLockSupported ? 'TRUE' : 'FALSE',
    Background_Mode: String((payload && payload.backgroundMode) || 'FOREGROUND_AND_WAKE_LOCK').toUpperCase(),
    Online_Status: 'ONLINE',
    Device_Status: 'ONLINE',
    Duty_Status: 'ON_DUTY',
    Last_Heartbeat: nowStr,
    Updated_At: nowStr
  };

  var coords = sanitizeGpsCoordsGas_(payload);
  if (coords.ok) {
    var tsValStart = validateTimestampGas_(payload && payload.timestamp, Date.now(), 120000, getTrackingThresholdsGas_().retentionDays * 86400000);
    if (tsValStart.ok) {
      var ts = tsValStart.timestamp;
      liveUpdates.Latitude = coords.latitude;
      liveUpdates.Longitude = coords.longitude;
      liveUpdates.Accuracy_M = coords.accuracyM;
      liveUpdates.Speed = coords.speedKmh;
      liveUpdates.Heading = coords.heading;
      liveUpdates.Location_Timestamp = ts;
      devUpdates.Last_GPS_Update = ts;
      var histStart = getAllRows_(FLEDX_SHEETS.RIDER_LOCATION_HISTORY);
      if (!isDuplicateHistoryGas_(histStart, riderId, coords.latitude, coords.longitude, ts, tsValStart.ms)) {
        appendRowObj_(FLEDX_SHEETS.RIDER_LOCATION_HISTORY, {
          History_ID: generateId_('TRKH'),
          Rider_ID: riderId,
          Bike_Number: bikeNo,
          Latitude: coords.latitude,
          Longitude: coords.longitude,
          Accuracy_M: coords.accuracyM,
          Speed: coords.speedKmh,
          Heading: coords.heading,
          Duty_Status: 'ON_DUTY',
          Location_Timestamp: ts,
          Date_Key: ts.slice(0, 10) || todayDubai_(),
          Point_Type: 'DUTY_START',
          Created_At: nowStr
        });
      }
    }
  }

  var liveRow = upsertLiveRowGas_(riderId, liveUpdates);
  var devRow = upsertDeviceRowGas_(riderId, devUpdates);
  if (gpsPerm === 'DENIED') {
    raiseAlertGas_('GPS_DISABLED', 'HIGH', riderId, String(rider.FullName || riderId), bikeNo, 'GPS permission denied at duty start.', todayDubai_(), nowStr);
  } else {
    resolveAlertsGas_(riderId, ['OFFLINE_TIMEOUT', 'POSSIBLE_UNINSTALL'], nowStr);
  }
  logActivity_('RIDER', riderId, 'RIDER_START_DUTY', 'Started duty tracking');
  return jsonOk_('Duty started and live GPS tracking enabled.', {
    dutyStatus: 'ON_DUTY',
    liveLocation: liveRow,
    deviceStatus: devRow,
    classification: classifyTrackingGas_(liveRow, devRow, Date.now(), getTrackingThresholdsGas_())
  });
}

function handleRiderEndDuty_(payload) {
  var sess = requireRiderSession_(payload);
  var rider = sess.rider;
  var riderId = String(rider.RiderID || '').trim().toUpperCase();
  var bike = getActiveBikeForRider_(riderId);
  var bikeNo = bike ? String(bike.RegistrationNumber || '') : String(rider.BikeNumber || '');
  var nowStr = nowDubai_();
  var existingDev = findRowObj_(FLEDX_SHEETS.RIDER_DEVICE_STATUS, 'Rider_ID', riderId);
  var effectivePerm = String((payload && payload.gpsPermission) || (existingDev && existingDev.GPS_Permission_Status) || 'UNKNOWN').toUpperCase();

  var liveUpdates = {
    Rider_Name: String(rider.FullName || riderId),
    Bike_Number: bikeNo,
    Speed: 0,
    Duty_Status: 'OFF_DUTY',
    Last_Heartbeat: nowStr,
    Updated_At: nowStr
  };
  var devUpdates = {
    Rider_Name: String(rider.FullName || riderId),
    Bike_Number: bikeNo,
    Duty_Status: 'OFF_DUTY',
    GPS_Permission_Status: effectivePerm,
    Background_Mode: String((payload && payload.backgroundMode) || (effectivePerm === 'GRANTED' ? 'BACKGROUND_OFF_DUTY_WATCH' : 'PERMISSION_PENDING')).toUpperCase(),
    Last_Heartbeat: nowStr,
    Online_Status: 'ONLINE',
    Updated_At: nowStr
  };

  var coords = sanitizeGpsCoordsGas_(payload);
  if (coords.ok) {
    var tsValEnd = validateTimestampGas_(payload && payload.timestamp, Date.now(), 120000, getTrackingThresholdsGas_().retentionDays * 86400000);
    if (tsValEnd.ok) {
      var ts = tsValEnd.timestamp;
      liveUpdates.Latitude = coords.latitude;
      liveUpdates.Longitude = coords.longitude;
      liveUpdates.Location_Timestamp = ts;
      devUpdates.Last_GPS_Update = ts;
      var histEnd = getAllRows_(FLEDX_SHEETS.RIDER_LOCATION_HISTORY);
      if (!isDuplicateHistoryGas_(histEnd, riderId, coords.latitude, coords.longitude, ts, tsValEnd.ms)) {
        appendRowObj_(FLEDX_SHEETS.RIDER_LOCATION_HISTORY, {
          History_ID: generateId_('TRKH'),
          Rider_ID: riderId,
          Bike_Number: bikeNo,
          Latitude: coords.latitude,
          Longitude: coords.longitude,
          Accuracy_M: coords.accuracyM,
          Speed: 0,
          Heading: coords.heading,
          Duty_Status: 'OFF_DUTY',
          Location_Timestamp: ts,
          Date_Key: ts.slice(0, 10) || todayDubai_(),
          Point_Type: 'DUTY_END',
          Created_At: nowStr
        });
      }
    }
  }

  var liveRow = upsertLiveRowGas_(riderId, liveUpdates);
  var devRow = upsertDeviceRowGas_(riderId, devUpdates);
  resolveAlertsGas_(riderId, ['GPS_DELAYED', 'OFFLINE_TIMEOUT'], nowStr);
  logActivity_('RIDER', riderId, 'RIDER_END_DUTY', 'Ended duty; location sharing remains decoupled based on permission.');
  return jsonOk_('Duty ended; location status remains active while permission is granted.', {
    dutyStatus: 'OFF_DUTY',
    liveLocation: liveRow,
    deviceStatus: devRow,
    classification: classifyTrackingGas_(liveRow, devRow, Date.now(), getTrackingThresholdsGas_())
  });
}

function handleRiderUpdateLiveLocation_(payload) {
  var sess = requireRiderSession_(payload);
  var rider = sess.rider;
  var riderId = String(rider.RiderID || '').trim().toUpperCase();
  var coords = sanitizeGpsCoordsGas_(payload);
  if (!coords.ok) return jsonErr_(coords.error || 'Invalid GPS coordinates.');

  var nowMs = Date.now();
  var thresholds = getTrackingThresholdsGas_();
  var tsCheck = validateTimestampGas_(payload && payload.timestamp, nowMs, 120000, thresholds.retentionDays * 86400000);
  if (!tsCheck.ok) return jsonErr_(tsCheck.error || 'Invalid location timestamp.');

  var bike = getActiveBikeForRider_(riderId);
  var bikeId = bike ? String(bike.BikeID || '') : '';
  var bikeNo = bike ? String(bike.RegistrationNumber || '') : String(rider.BikeNumber || '');
  var nowStr = nowDubai_();
  var locTs = tsCheck.timestamp;
  var existingLive = findRowObj_(FLEDX_SHEETS.RIDER_LIVE_LOCATIONS, 'Rider_ID', riderId);
  var existingLiveMs = existingLive ? parseTrackingMsGas_(existingLive.Location_Timestamp) : 0;
  var rawDuty = String((payload && payload.dutyStatus) || (existingLive && existingLive.Duty_Status) || 'OFF_DUTY').toUpperCase();
  var dutyStatus = rawDuty === 'ON_DUTY' ? 'ON_DUTY' : 'OFF_DUTY';

  var liveUpdates = {
    Rider_Name: String(rider.FullName || riderId),
    Bike_ID: bikeId,
    Bike_Number: bikeNo,
    Mobile_Number: String(rider.Mobile || rider.Company_Number || ''),
    Duty_Status: dutyStatus,
    Device_Status: 'ONLINE',
    Last_Heartbeat: nowStr,
    Pending_Offline_Count: Number((payload && payload.pendingOfflineCount) || 0),
    Updated_At: nowStr
  };
  var devUpdates = {
    Rider_Name: String(rider.FullName || riderId),
    Bike_Number: bikeNo,
    GPS_Permission_Status: 'GRANTED',
    Online_Status: 'ONLINE',
    Device_Status: 'ONLINE',
    Duty_Status: dutyStatus,
    Last_Heartbeat: nowStr,
    Offline_Queue_Count: Number((payload && payload.pendingOfflineCount) || 0),
    Last_Error_Message: '',
    Updated_At: nowStr
  };
  if (tsCheck.ms >= existingLiveMs) {
    liveUpdates.Latitude = coords.latitude;
    liveUpdates.Longitude = coords.longitude;
    liveUpdates.Accuracy_M = coords.accuracyM;
    liveUpdates.Speed = coords.speedKmh;
    liveUpdates.Heading = coords.heading;
    liveUpdates.Location_Timestamp = locTs;
    devUpdates.Last_GPS_Update = locTs;
  }

  var liveRow = upsertLiveRowGas_(riderId, liveUpdates);
  var devRow = upsertDeviceRowGas_(riderId, devUpdates);

  var histRows = getAllRows_(FLEDX_SHEETS.RIDER_LOCATION_HISTORY);
  if (!isDuplicateHistoryGas_(histRows, riderId, coords.latitude, coords.longitude, locTs, tsCheck.ms)) {
    appendRowObj_(FLEDX_SHEETS.RIDER_LOCATION_HISTORY, {
      History_ID: generateId_('TRKH'),
      Rider_ID: riderId,
      Bike_Number: bikeNo,
      Latitude: coords.latitude,
      Longitude: coords.longitude,
      Accuracy_M: coords.accuracyM,
      Speed: coords.speedKmh,
      Heading: coords.heading,
      Duty_Status: dutyStatus,
      Location_Timestamp: locTs,
      Date_Key: locTs.slice(0, 10) || todayDubai_(),
      Point_Type: String((payload && payload.pointType) || 'TRACK').toUpperCase(),
      Created_At: nowStr
    });
  }
  resolveAlertsGas_(riderId, ['GPS_PERMISSION_REVOKED', 'GPS_DISABLED', 'GPS_DELAYED', 'OFFLINE_TIMEOUT', 'NETWORK_UNAVAILABLE', 'POSSIBLE_UNINSTALL'], nowStr);

  return jsonOk_('Live location updated.', {
    liveLocation: liveRow,
    deviceStatus: devRow,
    classification: classifyTrackingGas_(liveRow, devRow, Date.now(), thresholds),
    thresholds: thresholds
  });
}

function handleRiderBatchSyncLocations_(payload) {
  var sess = requireRiderSession_(payload);
  var rider = sess.rider;
  var riderId = String(rider.RiderID || '').trim().toUpperCase();
  var pts = Array.isArray(payload && payload.points) ? payload.points : [];
  if (pts.length === 0) return jsonOk_('No offline GPS points to synchronize.', { syncedCount: 0, skippedCount: 0 });

  var bike = getActiveBikeForRider_(riderId);
  var bikeNo = bike ? String(bike.RegistrationNumber || '') : String(rider.BikeNumber || '');
  var nowStr = nowDubai_();
  var nowMs = Date.now();
  var thresholds = getTrackingThresholdsGas_();
  var existingLive = findRowObj_(FLEDX_SHEETS.RIDER_LIVE_LOCATIONS, 'Rider_ID', riderId);
  var existingLiveMs = existingLive ? parseTrackingMsGas_(existingLive.Location_Timestamp) : 0;
  var curDuty = String((existingLive && existingLive.Duty_Status) || 'OFF_DUTY').toUpperCase() === 'ON_DUTY' ? 'ON_DUTY' : 'OFF_DUTY';
  var histRows = getAllRows_(FLEDX_SHEETS.RIDER_LOCATION_HISTORY);
  var synced = 0;
  var latest = null;
  for (var i = 0; i < pts.length; i++) {
    var pt = pts[i];
    var coords = sanitizeGpsCoordsGas_({
      latitude: pt.latitude,
      longitude: pt.longitude,
      accuracy: pt.accuracy,
      speed: pt.speedKmh !== undefined ? pt.speedKmh : pt.speed,
      speedUnit: 'kmh',
      heading: pt.heading
    });
    var tsCheck = validateTimestampGas_(pt.timestamp, nowMs, 120000, thresholds.retentionDays * 86400000);
    if (!coords.ok || !tsCheck.ok) continue;
    var ts = tsCheck.timestamp;
    if (isDuplicateHistoryGas_(histRows, riderId, coords.latitude, coords.longitude, ts, tsCheck.ms)) continue;
    var rec = {
      History_ID: generateId_('TRKH'),
      Rider_ID: riderId,
      Bike_Number: bikeNo,
      Latitude: coords.latitude,
      Longitude: coords.longitude,
      Accuracy_M: coords.accuracyM,
      Speed: coords.speedKmh,
      Heading: coords.heading,
      Duty_Status: curDuty,
      Location_Timestamp: ts,
      Date_Key: ts.slice(0, 10) || todayDubai_(),
      Point_Type: pt.pointType || 'OFFLINE_SYNC',
      Created_At: nowStr
    };
    appendRowObj_(FLEDX_SHEETS.RIDER_LOCATION_HISTORY, rec);
    histRows.push(rec);
    synced++;
    if (!latest || tsCheck.ms >= latest.ms) {
      latest = { coords: coords, ts: ts, ms: tsCheck.ms };
    }
  }
  var liveUpd = {
    Rider_Name: String(rider.FullName || riderId),
    Bike_Number: bikeNo,
    Pending_Offline_Count: 0,
    Last_Heartbeat: nowStr,
    Updated_At: nowStr
  };
  var devUpd = {
    Rider_Name: String(rider.FullName || riderId),
    Bike_Number: bikeNo,
    Online_Status: 'ONLINE',
    Device_Status: 'ONLINE',
    Offline_Queue_Count: 0,
    Last_Heartbeat: nowStr,
    Updated_At: nowStr
  };
  if (latest && latest.ms >= existingLiveMs) {
    liveUpd.Latitude = latest.coords.latitude;
    liveUpd.Longitude = latest.coords.longitude;
    liveUpd.Speed = latest.coords.speedKmh;
    liveUpd.Location_Timestamp = latest.ts;
    devUpd.Last_GPS_Update = latest.ts;
  }
  var liveRow = upsertLiveRowGas_(riderId, liveUpd);
  var devRow = upsertDeviceRowGas_(riderId, devUpd);
  resolveAlertsGas_(riderId, ['OFFLINE_TIMEOUT', 'GPS_DELAYED', 'POSSIBLE_UNINSTALL'], nowStr);
  return jsonOk_('Synced ' + synced + ' offline GPS point(s).', {
    syncedCount: synced,
    skippedCount: pts.length - synced,
    liveLocation: liveRow,
    deviceStatus: devRow,
    classification: classifyTrackingGas_(liveRow, devRow, Date.now(), thresholds)
  });
}

function handleRiderSendHeartbeat_(payload) {
  var sess = requireRiderSession_(payload);
  var rider = sess.rider;
  var riderId = String(rider.RiderID || '').trim().toUpperCase();
  var bike = getActiveBikeForRider_(riderId);
  var bikeNo = bike ? String(bike.RegistrationNumber || '') : String(rider.BikeNumber || '');
  var nowStr = nowDubai_();
  var gpsPerm = String((payload && (payload.gpsPermission || payload.gpsPermissionStatus)) || 'UNKNOWN').toUpperCase();
  var pushStatus = String((payload && payload.pushTokenStatus) || 'UNKNOWN').toUpperCase();
  var existingLive = findRowObj_(FLEDX_SHEETS.RIDER_LIVE_LOCATIONS, 'Rider_ID', riderId);
  var dutyStatus = String((existingLive && existingLive.Duty_Status) || 'OFF_DUTY').toUpperCase();

  var liveRow = upsertLiveRowGas_(riderId, {
    Rider_Name: String(rider.FullName || riderId),
    Bike_Number: bikeNo,
    Last_Heartbeat: nowStr,
    Pending_Offline_Count: Number((payload && payload.pendingOfflineCount) || 0),
    Updated_At: nowStr
  });
  var devRow = upsertDeviceRowGas_(riderId, {
    Rider_Name: String(rider.FullName || riderId),
    Bike_Number: bikeNo,
    GPS_Permission_Status: gpsPerm,
    Push_Token_Status: pushStatus,
    Background_Mode: String((payload && payload.backgroundMode) || ''),
    Online_Status: 'ONLINE',
    Last_Heartbeat: nowStr,
    Offline_Queue_Count: Number((payload && payload.pendingOfflineCount) || 0),
    Last_Error_Message: String((payload && payload.errorMessage) || ''),
    Updated_At: nowStr
  });
  var bgModeHb = String((payload && payload.backgroundMode) || '').toUpperCase();
  var errMsgHb = String((payload && payload.errorMessage) || '');
  var todayKeyHb = todayDubai_();
  resolveAlertsGas_(riderId, ['OFFLINE_TIMEOUT', 'POSSIBLE_UNINSTALL'], nowStr);
  if (gpsPerm === 'DENIED') {
    raiseAlertGas_('GPS_PERMISSION_REVOKED', 'HIGH', riderId, String(rider.FullName || riderId), bikeNo, 'GPS location permission revoked or denied.', todayKeyHb, nowStr);
  } else if (bgModeHb === 'GPS_OFF' || bgModeHb === 'GPS_DISABLED' || errMsgHb.toUpperCase().indexOf('GPS_DISABLED') !== -1) {
    raiseAlertGas_('GPS_DISABLED', 'HIGH', riderId, String(rider.FullName || riderId), bikeNo, 'Device GPS / Location Services appear to be switched off.', todayKeyHb, nowStr);
  } else if (bgModeHb === 'NETWORK_UNAVAILABLE') {
    raiseAlertGas_('NETWORK_UNAVAILABLE', 'MEDIUM', riderId, String(rider.FullName || riderId), bikeNo, 'Device reported network unavailable.', todayKeyHb, nowStr);
  } else if (gpsPerm === 'GRANTED') {
    resolveAlertsGas_(riderId, ['GPS_PERMISSION_REVOKED', 'GPS_DISABLED', 'NETWORK_UNAVAILABLE'], nowStr);
  }
  return jsonOk_('Device heartbeat recorded.', {
    liveLocation: liveRow,
    deviceStatus: devRow,
    classification: classifyTrackingGas_(liveRow, devRow, Date.now(), getTrackingThresholdsGas_())
  });
}

function handleRiderGetMyTrackingState_(payload) {
  var sess = requireRiderSession_(payload);
  var rider = sess.rider;
  var riderId = String(rider.RiderID || '').trim().toUpperCase();
  var bike = getActiveBikeForRider_(riderId);
  var liveRow = findRowObj_(FLEDX_SHEETS.RIDER_LIVE_LOCATIONS, 'Rider_ID', riderId);
  var devRow = findRowObj_(FLEDX_SHEETS.RIDER_DEVICE_STATUS, 'Rider_ID', riderId);
  var thresholds = getTrackingThresholdsGas_();
  var todayKey = todayDubai_();
  var todayPts = getAllRows_(FLEDX_SHEETS.RIDER_LOCATION_HISTORY).filter(function (h) {
    return String(h.Rider_ID || '').trim().toUpperCase() === riderId &&
      String(h.Date_Key || String(h.Location_Timestamp || '').slice(0, 10)).trim() === todayKey;
  });
  return jsonOk_('Rider tracking state loaded.', {
    riderId: riderId,
    riderName: String(rider.FullName || riderId),
    bikeId: bike ? String(bike.BikeID || '') : '',
    bikeNumber: bike ? String(bike.RegistrationNumber || '') : String(rider.BikeNumber || ''),
    dutyStatus: String((liveRow && liveRow.Duty_Status) || (devRow && devRow.Duty_Status) || 'OFF_DUTY').toUpperCase(),
    liveLocation: liveRow,
    deviceStatus: devRow,
    classification: classifyTrackingGas_(liveRow, devRow, Date.now(), thresholds),
    todayRouteSummary: summarizeRouteGas_(todayPts),
    thresholds: thresholds
  });
}

function handleAdminGetLiveRiderTracking_(payload) {
  requireAdminSession_(payload);
  var nowMs = Date.now();
  var thresholds = getTrackingThresholdsGas_();
  var riders = getAllRows_(FLEDX_SHEETS.RIDERS);
  var liveRows = getAllRows_(FLEDX_SHEETS.RIDER_LIVE_LOCATIONS);
  var devRows = getAllRows_(FLEDX_SHEETS.RIDER_DEVICE_STATUS);
  var alerts = getAllRows_(FLEDX_SHEETS.RIDER_TRACKING_ALERTS);

  var liveMap = {};
  for (var i = 0; i < liveRows.length; i++) liveMap[String(liveRows[i].Rider_ID || '').toUpperCase()] = liveRows[i];
  var devMap = {};
  for (var j = 0; j < devRows.length; j++) devMap[String(devRows[j].Rider_ID || '').toUpperCase()] = devRows[j];
  var openAlerts = 0;
  var alertsByRider = {};
  for (var a = 0; a < alerts.length; a++) {
    if (String(alerts[a].Alert_Status || '').toUpperCase() === 'OPEN') {
      openAlerts++;
      var aid = String(alerts[a].Rider_ID || '').toUpperCase();
      alertsByRider[aid] = (alertsByRider[aid] || 0) + 1;
    }
  }

  var items = [];
  for (var r = 0; r < riders.length; r++) {
    var row = riders[r];
    if (String(row.Is_Deleted || '').toUpperCase() === 'TRUE' || String(row.Status || '').toUpperCase() === 'REJECTED') continue;
    var rid = String(row.RiderID || '').trim().toUpperCase();
    var bike = getActiveBikeForRider_(rid);
    var live = liveMap[rid] || null;
    var dev = devMap[rid] || null;
    var cls = classifyTrackingGas_(live, dev, nowMs, thresholds);
    var lat = live && live.Latitude !== '' ? Number(live.Latitude) : null;
    var lng = live && live.Longitude !== '' ? Number(live.Longitude) : null;
    var validCoord = lat !== null && lng !== null && isFinite(lat) && isFinite(lng) &&
      lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180 &&
      (Math.abs(lat) > 0.00001 || Math.abs(lng) > 0.00001);
    var lastSeen = String((dev && dev.Last_Heartbeat) || (live && live.Last_Heartbeat) || (live && live.Location_Timestamp) || (dev && dev.Last_GPS_Update) || '');
    items.push({
      Rider_ID: rid,
      Rider_Name: String(row.FullName || rid),
      Approval_Status: String(row.Status || 'PENDING').toUpperCase(),
      Account_Status: String(row.Account_Status || 'Active'),
      Bike_ID: bike ? String(bike.BikeID || '') : '',
      Bike_Number: String((live && live.Bike_Number) || (bike && bike.RegistrationNumber) || row.BikeNumber || ''),
      Bike_Brand: bike ? String(bike.BikeBrand || '') : String(row.BikeBrand || ''),
      Mobile_Number: String(row.Mobile || row.Company_Number || ''),
      Company_Number: String(row.Company_Number || ''),
      Personal_Number: String(row.Personal_Number || ''),
      ProfilePhotoFileID: String(row.ProfilePhotoFileID || ''),
      Profile_Photo_URL: row.ProfilePhotoFileID ? ('/api/files/' + encodeURIComponent(row.ProfilePhotoFileID)) : '',
      Latitude: validCoord ? lat : null,
      Longitude: validCoord ? lng : null,
      Speed: Number((live && live.Speed) || 0),
      Duty_Status: String((live && live.Duty_Status) || (dev && dev.Duty_Status) || 'OFF_DUTY').toUpperCase(),
      Location_Timestamp: String((live && live.Location_Timestamp) || (dev && dev.Last_GPS_Update) || ''),
      Last_Heartbeat: String((dev && dev.Last_Heartbeat) || (live && live.Last_Heartbeat) || ''),
      Last_Seen: lastSeen,
      GPS_Permission_Status: String((dev && dev.GPS_Permission_Status) || 'UNKNOWN'),
      Push_Token_Status: String((dev && dev.Push_Token_Status) || 'UNKNOWN'),
      Device_Platform: String((dev && dev.Device_Platform) || ''),
      Open_Alerts_Count: alertsByRider[rid] || 0,
      classification: cls
    });
  }

  var searchQ = String((payload && payload.search) || '').trim().toLowerCase();
  var filterMode = String((payload && payload.filterMode) || 'ALL').trim().toUpperCase();
  var filteredItems = items.filter(function (item) {
    if (filterMode === 'ON_DUTY' && item.Duty_Status !== 'ON_DUTY') return false;
    if (filterMode === 'OFF_DUTY' && item.Duty_Status === 'ON_DUTY') return false;
    if (filterMode === 'ONLINE' && item.classification.color !== 'GREEN') return false;
    if (filterMode === 'DELAYED' && item.classification.color !== 'YELLOW') return false;
    if (filterMode === 'OFFLINE' && item.classification.color !== 'RED') return false;
    if ((filterMode === 'UNAVAILABLE' || filterMode === 'NOT_UPDATING') &&
      item.classification.color === 'GREEN' && item.classification.isUpdating && item.Latitude !== null && item.Longitude !== null) {
      return false;
    }
    if (filterMode === 'UNINSTALLED' && item.classification.deviceStatus !== 'MAYBE_UNINSTALLED') return false;
    if (searchQ) {
      var hay = [item.Rider_ID, item.Rider_Name, item.Bike_Number, item.Mobile_Number, item.Company_Number, item.Personal_Number].join(' ').toLowerCase();
      if (hay.indexOf(searchQ) === -1) return false;
    }
    return true;
  });

  return jsonOk_('Live rider tracking snapshot loaded.', {
    riders: filteredItems,
    summary: {
      totalRiders: items.length,
      onDutyCount: items.filter(function (x) { return x.Duty_Status === 'ON_DUTY'; }).length,
      onlineGreenCount: items.filter(function (x) { return x.classification.color === 'GREEN'; }).length,
      delayedYellowCount: items.filter(function (x) { return x.classification.color === 'YELLOW'; }).length,
      offlineRedCount: items.filter(function (x) { return x.classification.color === 'RED'; }).length,
      maybeUninstalledCount: items.filter(function (x) { return x.classification.deviceStatus === 'MAYBE_UNINSTALLED'; }).length,
      withCoordinatesCount: items.filter(function (x) { return x.Latitude !== null && x.Longitude !== null; }).length,
      openAlertsCount: openAlerts
    },
    thresholds: thresholds,
    generatedAt: nowDubai_()
  });
}

function handleAdminGetRiderTrackerProfile_(payload) {
  requireAdminSession_(payload);
  var riderId = String((payload && payload.riderId) || '').trim().toUpperCase();
  if (!riderId) return jsonErr_('Rider ID is required.');
  var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
  if (!rider) return jsonErr_('Rider not found.');

  var bike = getActiveBikeForRider_(riderId);
  var liveRow = findRowObj_(FLEDX_SHEETS.RIDER_LIVE_LOCATIONS, 'Rider_ID', riderId);
  var devRow = findRowObj_(FLEDX_SHEETS.RIDER_DEVICE_STATUS, 'Rider_ID', riderId);
  var cls = classifyTrackingGas_(liveRow, devRow, Date.now(), getTrackingThresholdsGas_());
  var rDocs = getAllRows_(FLEDX_SHEETS.RIDER_DOCUMENTS).filter(function (d) {
    return String(d.Rider_ID || '').toUpperCase() === riderId &&
      String(d.Is_Deleted || '').toUpperCase() !== 'TRUE' &&
      String(d.Is_Replaced || '').toUpperCase() !== 'TRUE';
  });
  var bDocs = bike ? getAllRows_(FLEDX_SHEETS.BIKE_DOCUMENTS).filter(function (d) {
    return (String(d.Bike_ID || '').toUpperCase() === String(bike.BikeID || '').toUpperCase() ||
      (bike.RegistrationNumber && String(d.Bike_Number || '').toUpperCase() === String(bike.RegistrationNumber || '').toUpperCase())) &&
      String(d.Is_Deleted || '').toUpperCase() !== 'TRUE' &&
      String(d.Is_Replaced || '').toUpperCase() !== 'TRUE';
  }) : [];
  var eq = getAllRows_(FLEDX_SHEETS.EQUIPMENT_ASSIGNMENTS).filter(function (e) {
    var st = String(e.Equipment_Status || '').trim().toUpperCase();
    return String(e.Is_Deleted || '').toUpperCase() !== 'TRUE' &&
      String(e.Rider_ID || '').trim().toUpperCase() === riderId &&
      (st === 'ASSIGNED' || st === 'ISSUED' || st === 'ACTIVE');
  });
  var todayKey = todayDubai_();
  var todayPts = getAllRows_(FLEDX_SHEETS.RIDER_LOCATION_HISTORY).filter(function (h) {
    return String(h.Rider_ID || '').trim().toUpperCase() === riderId &&
      String(h.Date_Key || String(h.Location_Timestamp || '').slice(0, 10)).trim() === todayKey;
  });

  var sanitizedRider = sanitizeRider_(rider);
  sanitizedRider.RegistrationDate = String(rider.RegistrationDate || rider.CreatedAt || rider.Created_At || '');
  return jsonOk_('Rider tracker profile loaded.', {
    rider: sanitizedRider,
    assignedBike: bike,
    liveLocation: liveRow,
    deviceStatus: devRow,
    classification: cls,
    equipment: {
      helmet: eq.filter(function (e) { return String(e.Equipment_Type || '').toUpperCase() === 'HELMET'; })[0] || null,
      box: eq.filter(function (e) { return String(e.Equipment_Type || '').toUpperCase() === 'BOX'; })[0] || null,
      sim: eq.filter(function (e) { return String(e.Equipment_Type || '').toUpperCase() === 'SIM'; })[0] || null,
      allAssigned: eq
    },
    permits: {
      riderPermit: rDocs.filter(function (d) { return String(d.Document_Category || '').toUpperCase() === 'RIDER_PERMIT'; })[0] || null,
      bikePermit: bDocs.filter(function (d) { return String(d.Document_Category || '').toUpperCase() === 'BIKE_PERMIT'; })[0] || null
    },
    documents: { riderDocuments: rDocs, legacyRiderDocs: [], bikeDocuments: bDocs },
    alerts: getAllRows_(FLEDX_SHEETS.RIDER_TRACKING_ALERTS).filter(function (a) { return String(a.Rider_ID || '').toUpperCase() === riderId; }).slice(-15).reverse(),
    todayRouteSummary: summarizeRouteGas_(todayPts)
  });
}

function handleAdminGetRiderLocationHistory_(payload) {
  requireAdminSession_(payload);
  var targetRider = String((payload && payload.riderId) || '').trim().toUpperCase();
  var targetBike = String((payload && payload.bikeNumber) || '').trim().toUpperCase();
  var rawDate = String((payload && (payload.dateKey || payload.date)) || '').trim();
  var upperDate = rawDate.toUpperCase();
  var dateKey = upperDate === 'TODAY' ? todayDubai_() : (upperDate === 'ALL' ? '' : rawDate);
  var startDate = String((payload && payload.startDate) || '').trim();
  var endDate = String((payload && payload.endDate) || '').trim();

  var all = getAllRows_(FLEDX_SHEETS.RIDER_LOCATION_HISTORY).filter(function (h) {
    if (targetRider && String(h.Rider_ID || '').toUpperCase() !== targetRider) return false;
    if (targetBike && String(h.Bike_Number || '').toUpperCase() !== targetBike) return false;
    var ptDate = String(h.Date_Key || String(h.Location_Timestamp || '').slice(0, 10)).trim();
    if (dateKey && ptDate !== dateKey) return false;
    if (startDate && ptDate < startDate) return false;
    if (endDate && ptDate > endDate) return false;
    return true;
  }).sort(function (a, b) {
    return parseTrackingMsGas_(a.Location_Timestamp || a.Created_At) - parseTrackingMsGas_(b.Location_Timestamp || b.Created_At);
  });

  var totalPoints = all.length;
  var pageSizeRaw = Number(payload && payload.pageSize);
  var pageSize = isFinite(pageSizeRaw) && pageSizeRaw > 0 ? Math.min(500, Math.round(pageSizeRaw)) : 100;
  var totalPages = Math.max(1, Math.ceil(totalPoints / pageSize));
  var pageRaw = Number(payload && payload.page);
  var page = isFinite(pageRaw) && pageRaw >= 1 ? Math.min(totalPages, Math.round(pageRaw)) : 1;
  var startIdx = (page - 1) * pageSize;
  var paged = all.slice(startIdx, startIdx + pageSize);

  return jsonOk_('Rider location history loaded.', {
    riderId: targetRider,
    bikeNumber: targetBike,
    dateKey: dateKey,
    points: paged,
    pagination: {
      page: page,
      pageSize: pageSize,
      totalPoints: totalPoints,
      totalPages: totalPages,
      hasMore: page < totalPages
    },
    summary: summarizeRouteGas_(all)
  });
}

function handleAdminGetTrackingAlerts_(payload) {
  requireAdminSession_(payload);
  var statusFilter = String((payload && payload.status) || 'ALL').trim().toUpperCase();
  var rows = getAllRows_(FLEDX_SHEETS.RIDER_TRACKING_ALERTS).filter(function (a) {
    if (statusFilter === 'ALL') return true;
    return String(a.Alert_Status || '').toUpperCase() === statusFilter;
  }).reverse().slice(0, 200);
  return jsonOk_('Tracking alerts loaded.', {
    alerts: rows,
    thresholds: getTrackingThresholdsGas_()
  });
}

function handleAdminAcknowledgeTrackingAlert_(payload) {
  var sess = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var alertId = String((payload && payload.alertId) || '').trim();
  var row = findRowObj_(FLEDX_SHEETS.RIDER_TRACKING_ALERTS, 'Alert_ID', alertId);
  if (!row) return jsonErr_('Tracking alert not found.');
  var nextStatus = String((payload && payload.status) || 'ACKNOWLEDGED').toUpperCase() === 'RESOLVED' ? 'RESOLVED' : 'ACKNOWLEDGED';
  var nowStr = nowDubai_();
  updateRowObj_(FLEDX_SHEETS.RIDER_TRACKING_ALERTS, row._rowIndex, {
    Alert_Status: nextStatus,
    Acknowledged_By: String(sess.admin.AdminEmail || sess.admin.AdminID),
    Acknowledged_At: nowStr,
    Resolved_At: nextStatus === 'RESOLVED' ? nowStr : row.Resolved_At,
    Updated_At: nowStr
  });
  return jsonOk_('Tracking alert updated.', {});
}

function handleAdminUpdateTrackingRetentionPolicy_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var rows = getAllRows_(FLEDX_SHEETS.SETTINGS);
  var saveSetting = function (k, v, desc) {
    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i].SettingKey) === k) {
        updateRowObj_(FLEDX_SHEETS.SETTINGS, rows[i]._rowIndex, { SettingValue: String(v), Description: desc });
        return;
      }
    }
    appendRowObj_(FLEDX_SHEETS.SETTINGS, { SettingKey: k, SettingValue: String(v), Description: desc });
  };
  saveSetting('TRACKING_RETENTION_DAYS', Math.max(1, Math.min(365, Math.round(Number((payload && payload.retentionDays) || 30)))), 'Location history retention days');
  saveSetting('TRACKING_DELAYED_GPS_SECONDS', Math.max(30, Math.min(3600, Math.round(Number((payload && payload.delayedGpsSeconds) || 120)))), 'Delayed GPS threshold seconds');
  saveSetting('TRACKING_OFFLINE_HEARTBEAT_SECONDS', Math.max(60, Math.min(7200, Math.round(Number((payload && payload.offlineHeartbeatSeconds) || 300)))), 'Offline heartbeat threshold seconds');
  if (payload && payload.movingIntervalSeconds !== undefined) {
    saveSetting('TRACKING_MOVING_INTERVAL_SECONDS', Math.max(10, Math.min(120, Math.round(Number(payload.movingIntervalSeconds) || 20))), 'Adaptive GPS interval while moving (seconds)');
  }
  if (payload && payload.stationaryIntervalSeconds !== undefined) {
    saveSetting('TRACKING_STATIONARY_INTERVAL_SECONDS', Math.max(30, Math.min(600, Math.round(Number(payload.stationaryIntervalSeconds) || 90))), 'Adaptive GPS interval while stationary (seconds)');
  }
  if (payload && payload.stopRadiusMeters !== undefined) {
    saveSetting('TRACKING_STOP_RADIUS_METERS', Math.max(10, Math.min(250, Math.round(Number(payload.stopRadiusMeters) || 35))), 'Stopped location cluster radius (meters)');
  }
  if (payload && payload.minStopMinutes !== undefined) {
    saveSetting('TRACKING_MIN_STOP_MINUTES', Math.max(1, Math.min(120, Math.round(Number(payload.minStopMinutes) || 3))), 'Minimum stop duration (minutes)');
  }
  if (payload && payload.maxAccuracyMeters !== undefined) {
    saveSetting('TRACKING_MAX_ACCURACY_METERS', Math.max(10, Math.min(500, Math.round(Number(payload.maxAccuracyMeters) || 60))), 'Maximum GPS accuracy for stop detection (meters)');
  }
  return jsonOk_('Tracking retention & health thresholds saved.', { thresholds: getTrackingThresholdsGas_(), prunedCount: 0 });
}

function handleAdminRunTrackingHealthSweep_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var nowMs = Date.now();
  var nowStr = nowDubai_();
  var todayKey = todayDubai_();
  var thresholds = getTrackingThresholdsGas_();
  var liveRows = getAllRows_(FLEDX_SHEETS.RIDER_LIVE_LOCATIONS);
  var devRows = getAllRows_(FLEDX_SHEETS.RIDER_DEVICE_STATUS);
  var liveMap = {};
  for (var i = 0; i < liveRows.length; i++) liveMap[String(liveRows[i].Rider_ID || '').toUpperCase()] = liveRows[i];
  var devMap = {};
  for (var j = 0; j < devRows.length; j++) devMap[String(devRows[j].Rider_ID || '').toUpperCase()] = devRows[j];

  var alertsCreated = 0;
  var changed = false;
  var riders = getAllRows_(FLEDX_SHEETS.RIDERS);
  for (var r = 0; r < riders.length; r++) {
    if (String(riders[r].Is_Deleted || '').toUpperCase() === 'TRUE' || String(riders[r].Status || '').toUpperCase() !== 'APPROVED') continue;
    var rid = String(riders[r].RiderID || '').trim().toUpperCase();
    var live = liveMap[rid] || null;
    var dev = devMap[rid] || null;
    if (!live && !dev) continue;
    var duty = String((live && live.Duty_Status) || (dev && dev.Duty_Status) || 'OFF_DUTY').toUpperCase();
    if (duty !== 'ON_DUTY') continue;
    var cls = classifyTrackingGas_(live, dev, nowMs, thresholds);
    var bikeNo = String((live && live.Bike_Number) || (dev && dev.Bike_Number) || '');
    var rName = String(riders[r].FullName || rid);
    if (cls.deviceStatus === 'MAYBE_UNINSTALLED') {
      raiseAlertGas_('POSSIBLE_UNINSTALL', 'CRITICAL', rid, rName, bikeNo, rName + ' (' + rid + ') push token invalidated while ON_DUTY.', todayKey, nowStr);
      alertsCreated++;
      changed = true;
    } else if (cls.color === 'RED') {
      raiseAlertGas_('OFFLINE_TIMEOUT', 'HIGH', rid, rName, bikeNo, rName + ' (' + rid + ') stopped sending heartbeats while ON_DUTY.', todayKey, nowStr);
      alertsCreated++;
      changed = true;
    } else if (cls.color === 'YELLOW' && cls.gpsAgeSeconds !== null && cls.gpsAgeSeconds > thresholds.delayedGpsSeconds) {
      raiseAlertGas_('GPS_DELAYED', 'MEDIUM', rid, rName, bikeNo, rName + ' (' + rid + ') GPS update delayed (' + cls.gpsAgeSeconds + 's ago).', todayKey, nowStr);
      alertsCreated++;
      changed = true;
    }
  }
  return jsonOk_('Tracking health check completed.', { changed: changed, alertsCreated: alertsCreated, prunedHistoryCount: 0 });
}
