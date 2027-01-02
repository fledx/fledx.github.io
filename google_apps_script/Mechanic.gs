/**
 * FLEDX DELIVERY SERVICE — Mechanic & Team Contacts Apps Script Module
 * Saves and queries all data in the single Central Google Spreadsheet with dedicated tabs:
 * - Mechanics
 * - Mechanic_Attendance
 * - Mechanic_Jobs
 * - Mechanic_Overtime
 * - Team_Contacts
 * - Emergency_Alerts
 */

function handleRegisterMechanic_(payload) {
  return withLock_(function () {
    var mechanicId = String(payload.MechanicID || '').trim().toUpperCase();
    var fullName = String(payload.FullName || '').trim();
    var mobile = String(payload.Mobile || '').trim();
    var pin = String(payload.PIN || '').trim();

    if (!mechanicId || !fullName || !mobile || !pin) {
      return jsonErr_('Mechanic ID, Full Name, Mobile, and PIN are required.');
    }
    if (findMechanicById_(mechanicId)) {
      return jsonErr_('Mechanic ID "' + mechanicId + '" is already registered.');
    }

    var ts = nowDubai_();
    appendRowObj_(FLEDX_SHEETS.MECHANICS, {
      MechanicID: mechanicId,
      FullName: fullName,
      Mobile: mobile,
      Email: String(payload.Email || '').trim(),
      Workshop: String(payload.Workshop || 'Main Workshop').trim(),
      Specialization: String(payload.Specialization || 'General Repair').trim(),
      Role: 'WORKSHOP_MECHANIC',
      PIN: '',
      PasswordHash: hashSecret_(pin),
      Status: 'PENDING',
      IsActive: 'FALSE',
      CreatedBy: 'SELF_REGISTER',
      LastLogin: '',
      ResetAt: '',
      CreatedAt: ts,
      UpdatedAt: ts
    });
    logActivity_('MECHANIC', mechanicId, 'REGISTER', 'Workshop mechanic registered (pending Admin approval): ' + fullName);
    return jsonOk_('Mechanic registered! Wait for Admin approval.', { MechanicID: mechanicId, Status: 'PENDING' });
  });
}

function handleLoginMechanic_(payload) {
  var mechanicId = String(payload.MechanicID || '').trim().toUpperCase();
  var pin = String(payload.PIN || '').trim();
  if (!mechanicId || !pin) return jsonErr_('Mechanic ID and PIN are required.');

  var mech = findMechanicById_(mechanicId);
  var validPass = mech && (verifySecret_(pin, mech.PasswordHash) || (mech.PIN && String(mech.PIN) === pin));
  if (!validPass) {
    return jsonErr_('Invalid Mechanic ID or PIN.');
  }
  var st = String(mech.Status || '').toUpperCase();
  if (st !== 'APPROVED' || String(mech.IsActive || 'TRUE').toUpperCase() === 'FALSE') {
    return jsonErr_('Mechanic account is not approved or active.');
  }

  updateRowObj_(FLEDX_SHEETS.MECHANICS, mech._rowIndex, { LastLogin: nowDubai_() });
  var session = createSession_('MECHANIC', String(mech.MechanicID).toUpperCase(), { fullName: mech.FullName });
  return jsonOk_('Mechanic login successful.', {
    token: session.token,
    expiresAt: session.expiresAt,
    mechanic: sanitizeMechanic_(mech)
  });
}

function handleLoginOilChangeMechanic_(payload) {
  var mechanicId = String(payload.MechanicID || '').trim().toUpperCase();
  var password = String(payload.Password || '');
  if (!mechanicId || !password) return jsonErr_('Mechanic ID and Password are required.');

  var mech = findMechanicById_(mechanicId);
  if (!mech || !verifySecret_(password, mech.PasswordHash)) {
    return jsonErr_('Invalid Mechanic ID or Password.');
  }
  if (String(mech.Role || '').toUpperCase() !== 'OIL_CHANGE_MECHANIC') {
    return jsonErr_('FORBIDDEN: This account is not an Oil Change Mechanic account.');
  }
  var st = String(mech.Status || '').toUpperCase();
  if (st !== 'APPROVED' || String(mech.IsActive || 'TRUE').toUpperCase() === 'FALSE') {
    return jsonErr_('Account is deactivated or inactive. Contact FLEDX Admin.');
  }
  updateRowObj_(FLEDX_SHEETS.MECHANICS, mech._rowIndex, { LastLogin: nowDubai_() });
  var session = createSession_('OIL_MECHANIC', String(mech.MechanicID).toUpperCase(), { fullName: mech.FullName });
  logActivity_('OIL_MECHANIC', mechanicId, 'OIL_MECHANIC_LOGIN', 'Oil Change Mechanic logged in.');
  return jsonOk_('Oil Change Mechanic login successful.', {
    token: session.token,
    expiresAt: session.expiresAt,
    mechanic: sanitizeMechanic_(mech)
  });
}

function handleValidateOilMechanicSession_(payload) {
  var ctx = requireOilMechanicSession_(payload);
  return jsonOk_('Session valid.', { mechanic: ctx.mechanic });
}

function handleLogoutOilMechanic_(payload) {
  if (payload && payload.token) revokeSession_(payload.token);
  return jsonOk_('Logged out successfully.', null);
}

function handleGetOilMechanicDashboard_(payload) {
  var ctx = requireOilMechanicSession_(payload);
  var mechId = String(ctx.mechanic.MechanicID).toUpperCase();
  var assignedJobs = getAllRows_(FLEDX_SHEETS.OIL_CHANGE)
    .filter(function (o) {
      return String(o.Mechanic_ID || '').trim().toUpperCase() === mechId;
    })
    .map(function (o) {
      return sanitizeOilChangeForMechanic_(enrichOilChangeRow_(o));
    })
    .reverse();

  var unreadNotifications = getAllRows_(FLEDX_SHEETS.NOTIFICATIONS)
    .filter(function (n) {
      return String(n.RiderID || '').toUpperCase() === mechId && String(n.IsRead || '').toUpperCase() !== 'TRUE';
    })
    .reverse();

  return jsonOk_('Oil Change Mechanic dashboard loaded.', {
    mechanic: ctx.mechanic,
    jobs: assignedJobs,
    counts: {
      newAssigned: assignedJobs.filter(function (j) { return j.Workflow_Status === 'APPROVED_WAITING_MECHANIC'; }).length,
      accepted: assignedJobs.filter(function (j) { return j.Workflow_Status === 'MECHANIC_ACCEPTED'; }).length,
      inProgress: assignedJobs.filter(function (j) { return j.Workflow_Status === 'SERVICE_IN_PROGRESS'; }).length,
      returned: assignedJobs.filter(function (j) { return j.Workflow_Status === 'RETURNED_FOR_CORRECTION'; }).length,
      completed: assignedJobs.filter(function (j) {
        return j.Workflow_Status === 'COMPLETED_PENDING_ADMIN_VERIFICATION' || j.Workflow_Status === 'COMPLETED';
      }).length
    },
    unreadNotifications: unreadNotifications.length,
    latestNotification: unreadNotifications[0] || null
  });
}

function handleGetMechanicDashboard_(payload) {
  var ctx = requireMechanicSession_(payload);
  var mechId = String(ctx.mechanic.MechanicID || '').trim().toUpperCase();
  var jobRows = getAllRows_(FLEDX_SHEETS.MECHANIC_JOBS);
  var myJobs = [];
  for (var i = 0; i < jobRows.length; i++) {
    if (String(jobRows[i].MechanicID || '').trim().toUpperCase() === mechId) {
      myJobs.push({ Status: String(jobRows[i].Status || '').trim().toUpperCase() });
    }
  }

  var today = todayDubai_();
  var attRows = getAllRows_(FLEDX_SHEETS.MECHANIC_ATTENDANCE);
  var todayAttendance = null;
  for (var a = attRows.length - 1; a >= 0; a--) {
    if (String(attRows[a].MechanicID || '').trim().toUpperCase() === mechId &&
        String(attRows[a].Date || '').slice(0, 10) === today) {
      todayAttendance = attRows[a];
      break;
    }
  }

  var unreadNotifs = getAllRows_(FLEDX_SHEETS.NOTIFICATIONS).filter(function (n) {
    return String(n.RiderID || '').trim().toUpperCase() === mechId &&
      String(n.IsRead || '').trim().toUpperCase() !== 'TRUE';
  }).reverse();

  var activeDuty = findActiveMechanicDutyGas_(mechId);

  return jsonOk_('Dashboard loaded.', {
    totalJobs: myJobs.length,
    assigned: myJobs.filter(function(j) { return j.Status === 'ASSIGNED'; }).length,
    inProgress: myJobs.filter(function(j) { return j.Status === 'IN_PROGRESS'; }).length,
    completed: myJobs.filter(function(j) { return j.Status === 'COMPLETED'; }).length,
    todayAttendance: todayAttendance,
    unreadNotifications: unreadNotifs.length,
    latestNotification: unreadNotifs[0] || null,
    activeDuty: activeDuty,
    serverTimestampMs: Date.now()
  });
}

function handleGetMechanicJobs_(payload) {
  var ctx = requireMechanicSession_(payload);
  ensureSheetWithHeaders_(FLEDX_SHEETS.MECHANIC_JOBS);
  var mechId = String(ctx.mechanic.MechanicID || '').trim().toUpperCase();
  var rows = getAllRows_(FLEDX_SHEETS.MECHANIC_JOBS);
  var jobs = [];
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].MechanicID || '').trim().toUpperCase() === mechId) {
      var copy = {};
      for (var k in rows[i]) {
        if (Object.prototype.hasOwnProperty.call(rows[i], k) && k !== '_rowIndex') {
          copy[k] = rows[i][k];
        }
      }
      jobs.push(copy);
    }
  }
  return jsonOk_('Mechanic jobs loaded.', jobs.reverse());
}

function handleMechanicUpdateJob_(payload) {
  var ctx = requireMechanicSession_(payload);
  return withLock_(function () {
    ensureSheetWithHeaders_(FLEDX_SHEETS.MECHANIC_JOBS);
    var mechId = String(ctx.mechanic.MechanicID || '').trim().toUpperCase();
    var jobId = String(payload.JobID || '').trim();
    if (!jobId) return jsonErr_('JobID is required.');
    var job = findRowObj_(FLEDX_SHEETS.MECHANIC_JOBS, 'JobID', jobId);
    if (!job) return jsonErr_('Job order not found.');
    if (String(job.MechanicID || '').trim().toUpperCase() !== mechId) {
      return jsonErr_('FORBIDDEN: This repair job belongs to another mechanic.');
    }

    var nextStatus = payload.Status ? String(payload.Status).trim().toUpperCase() : String(job.Status || 'ASSIGNED').trim().toUpperCase();
    var labor = payload.LaborCost !== undefined ? Number(payload.LaborCost || 0) : Number(job.LaborCost || 0);
    var parts = payload.PartsCost !== undefined ? Number(payload.PartsCost || 0) : Number(job.PartsCost || 0);
    var oil = payload.OilCost !== undefined ? Number(payload.OilCost || 0) : Number(job.OilCost || 0);
    var total = Math.round((labor + parts + oil) * 100) / 100;

    var updates = {
      Status: nextStatus,
      LaborCost: labor,
      PartsCost: parts,
      OilCost: oil,
      TotalInvoice: total
    };
    if (payload.RepairNotes !== undefined) updates.RepairNotes = String(payload.RepairNotes || '').trim();
    if (payload.InvoiceNotes !== undefined) updates.InvoiceNotes = String(payload.InvoiceNotes || '').trim();
    if (nextStatus === 'COMPLETED') {
      updates.CompletedDate = nowDubai_();
    }
    updateRowObj_(FLEDX_SHEETS.MECHANIC_JOBS, job._rowIndex, updates);
    logActivity_('MECHANIC', mechId, 'UPDATE_JOB', 'Updated job ' + jobId + ' to ' + nextStatus);
    return jsonOk_('Job updated successfully.', findRowObj_(FLEDX_SHEETS.MECHANIC_JOBS, 'JobID', jobId));
  });
}

function handleMechanicCheckIn_(payload) {
  var ctx = requireMechanicSession_(payload);
  return withLock_(function () {
    ensureSheetWithHeaders_(FLEDX_SHEETS.MECHANIC_ATTENDANCE);
    var mechId = String(ctx.mechanic.MechanicID || '').trim().toUpperCase();
    var mechName = String(ctx.mechanic.FullName || payload.MechanicName || 'Mechanic').trim();
    var today = todayDubai_();
    var nowTime = Utilities.formatDate(new Date(), 'Asia/Dubai', 'HH:mm:ss');
    var rows = getAllRows_(FLEDX_SHEETS.MECHANIC_ATTENDANCE);
    for (var i = rows.length - 1; i >= 0; i--) {
      if (String(rows[i].MechanicID || '').trim().toUpperCase() === mechId &&
          String(rows[i].Date || '').slice(0, 10) === today &&
          !String(rows[i].CheckOutTime || '').trim()) {
        return jsonOk_('Already clocked in for today.', rows[i]);
      }
    }
    var rec = {
      AttendanceID: generateId_('ATT'),
      MechanicID: mechId,
      MechanicName: mechName,
      Date: today,
      CheckInTime: nowTime,
      CheckOutTime: '',
      BreakStartTime: '',
      BreakEndTime: '',
      DutyHours: 0,
      Status: 'ON_DUTY',
      CreatedAt: nowDubai_()
    };
    appendRowObj_(FLEDX_SHEETS.MECHANIC_ATTENDANCE, rec);
    return jsonOk_('Clocked in successfully.', rec);
  });
}

function handleMechanicCheckOut_(payload) {
  var ctx = requireMechanicSession_(payload);
  return withLock_(function () {
    ensureSheetWithHeaders_(FLEDX_SHEETS.MECHANIC_ATTENDANCE);
    var mechId = String(ctx.mechanic.MechanicID || '').trim().toUpperCase();
    var today = todayDubai_();
    var rows = getAllRows_(FLEDX_SHEETS.MECHANIC_ATTENDANCE);
    for (var i = rows.length - 1; i >= 0; i--) {
      if (String(rows[i].MechanicID || '').trim().toUpperCase() === mechId &&
          String(rows[i].Date || '').slice(0, 10) === today &&
          !String(rows[i].CheckOutTime || '').trim()) {
        var nowObj = new Date();
        var nowTime = Utilities.formatDate(nowObj, 'Asia/Dubai', 'HH:mm:ss');
        var startMs = parseDutyTimestampMsGas_(rows[i].CreatedAt, rows[i].Date, rows[i].CheckInTime) || nowObj.getTime();
        var dutyHours = Math.max(0, Math.round(((nowObj.getTime() - startMs) / 3600000) * 100) / 100);
        updateRowObj_(FLEDX_SHEETS.MECHANIC_ATTENDANCE, rows[i]._rowIndex, {
          CheckOutTime: nowTime,
          DutyHours: dutyHours,
          Status: 'COMPLETED'
        });
        return jsonOk_('Clocked out successfully.', {
          MechanicID: mechId,
          CheckOutTime: nowTime,
          DutyHours: dutyHours,
          Status: 'COMPLETED'
        });
      }
    }
    return jsonErr_('No active check-in record found.');
  });
}

function handleMechanicBreakToggle_(payload) {
  var ctx = requireMechanicSession_(payload);
  return withLock_(function () {
    ensureSheetWithHeaders_(FLEDX_SHEETS.MECHANIC_ATTENDANCE);
    var mechId = String(ctx.mechanic.MechanicID || '').trim().toUpperCase();
    var today = todayDubai_();
    var nowTime = Utilities.formatDate(new Date(), 'Asia/Dubai', 'HH:mm:ss');
    var rows = getAllRows_(FLEDX_SHEETS.MECHANIC_ATTENDANCE);
    for (var i = rows.length - 1; i >= 0; i--) {
      if (String(rows[i].MechanicID || '').trim().toUpperCase() === mechId &&
          String(rows[i].Date || '').slice(0, 10) === today &&
          !String(rows[i].CheckOutTime || '').trim()) {
        var curStatus = String(rows[i].Status || '').trim().toUpperCase();
        var goingOnBreak = curStatus !== 'ON_BREAK';
        var nextStatus = goingOnBreak ? 'ON_BREAK' : 'ON_DUTY';
        var updates = { Status: nextStatus };
        if (goingOnBreak) updates.BreakStartTime = nowTime;
        else updates.BreakEndTime = nowTime;
        updateRowObj_(FLEDX_SHEETS.MECHANIC_ATTENDANCE, rows[i]._rowIndex, updates);
        return jsonOk_(goingOnBreak ? 'Break started.' : 'Break ended.', { Status: nextStatus });
      }
    }
    return jsonErr_('Please check in before toggling break status.');
  });
}

function handleMechanicRequestOvertime_(payload) {
  var ctx = requireMechanicSession_(payload);
  return withLock_(function () {
    ensureSheetWithHeaders_(FLEDX_SHEETS.MECHANIC_OVERTIME);
    var mechId = String(ctx.mechanic.MechanicID || '').trim().toUpperCase();
    var otId = generateId_('OT');
    var rec = {
      OvertimeID: otId,
      MechanicID: mechId,
      MechanicName: String(ctx.mechanic.FullName || ''),
      Date: String(payload.Date || todayDubai_()).slice(0, 10),
      StartTime: String(payload.StartTime || '').trim(),
      EndTime: String(payload.EndTime || '').trim(),
      TotalHours: Number(payload.TotalHours || 2),
      Reason: String(payload.Reason || '').trim(),
      ApprovalStatus: 'PENDING',
      ReviewedBy: '',
      ReviewedAt: '',
      AdminRemarks: '',
      CreatedAt: nowDubai_()
    };
    appendRowObj_(FLEDX_SHEETS.MECHANIC_OVERTIME, rec);
    logActivity_('MECHANIC', mechId, 'OVERTIME_REQUEST', 'Submitted overtime request ' + otId);
    return jsonOk_('Overtime request submitted for admin approval.', rec);
  });
}

function handleGetMechanicAttendance_(payload) {
  var ctx = requireMechanicSession_(payload);
  ensureSheetWithHeaders_(FLEDX_SHEETS.MECHANIC_ATTENDANCE);
  var mechId = String(ctx.mechanic.MechanicID || '').trim().toUpperCase();
  var rows = getAllRows_(FLEDX_SHEETS.MECHANIC_ATTENDANCE);
  var logs = [];
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].MechanicID || '').trim().toUpperCase() === mechId) {
      logs.push({
        AttendanceID: rows[i].AttendanceID,
        MechanicID: rows[i].MechanicID,
        MechanicName: rows[i].MechanicName,
        Date: String(rows[i].Date || '').slice(0, 10),
        CheckInTime: rows[i].CheckInTime,
        CheckOutTime: rows[i].CheckOutTime,
        BreakStartTime: rows[i].BreakStartTime || '',
        BreakEndTime: rows[i].BreakEndTime || '',
        DutyHours: Number(rows[i].DutyHours || 0),
        Status: String(rows[i].Status || '')
      });
    }
  }
  return jsonOk_('Attendance loaded.', logs.reverse());
}

function handleAdminGetMechanicDutyRecords_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var sheet = getSpreadsheet_().getSheetByName(FLEDX_SHEETS.MECHANIC_DUTY);
  var records = [];
  if (sheet) {
    var rows = getAllRows_(FLEDX_SHEETS.MECHANIC_DUTY);
    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i].Is_Deleted || '').toUpperCase() === 'TRUE') continue;
      records.push(normalizeDutyRowGas_(rows[i]));
    }
  }
  records.sort(function (a, b) {
    return (parseDutyTimestampMsGas_(b.Duty_Start_Timestamp, b.Duty_Start_Date, b.Duty_Start_Time) || 0) -
      (parseDutyTimestampMsGas_(a.Duty_Start_Timestamp, a.Duty_Start_Date, a.Duty_Start_Time) || 0);
  });
  var summary = summarizeMechanicDutyGas_(records);
  return jsonOk_('Mechanic duty records loaded.', {
    records: records,
    summary: summary,
    serverTimestampMs: Date.now(),
    timezone: 'Asia/Dubai'
  });
}

function handleGetMechanicOvertime_(payload) {
  var ctx = requireMechanicSession_(payload);
  ensureSheetWithHeaders_(FLEDX_SHEETS.MECHANIC_OVERTIME);
  var mechId = String(ctx.mechanic.MechanicID || '').trim().toUpperCase();
  var rows = getAllRows_(FLEDX_SHEETS.MECHANIC_OVERTIME);
  var logs = [];
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].MechanicID || '').trim().toUpperCase() === mechId) {
      logs.push({
        OvertimeID: rows[i].OvertimeID,
        MechanicID: rows[i].MechanicID,
        MechanicName: rows[i].MechanicName,
        Date: String(rows[i].Date || '').slice(0, 10),
        StartTime: rows[i].StartTime,
        EndTime: rows[i].EndTime,
        TotalHours: Number(rows[i].TotalHours || 0),
        Reason: rows[i].Reason,
        ApprovalStatus: rows[i].ApprovalStatus || 'PENDING',
        AdminRemarks: rows[i].AdminRemarks || ''
      });
    }
  }
  return jsonOk_('Overtime loaded.', logs.reverse());
}

function parseDutyTimestampMsGas_(val, fallbackDate, fallbackTime) {
  if (typeof val === 'number' && isFinite(val) && val > 0) return val;
  if (val instanceof Date && !isNaN(val.getTime())) return val.getTime();
  var raw = String(val || '').trim();
  if (raw) {
    if (/^\d{10,13}$/.test(raw)) {
      var n = Number(raw);
      return raw.length === 10 ? n * 1000 : n;
    }
    if (/(?:Z|[+-]\d{2}:?\d{2})$/i.test(raw)) {
      var p = Date.parse(raw);
      if (!isNaN(p)) return p;
    }
    var dm = raw.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/);
    if (dm) {
      return Date.UTC(Number(dm[1]), Number(dm[2]) - 1, Number(dm[3]), Number(dm[4]) - 4, Number(dm[5]), Number(dm[6] || 0));
    }
    var fb = Date.parse(raw);
    if (!isNaN(fb)) return fb;
  }
  var fd = String(fallbackDate || '').trim();
  var ft = String(fallbackTime || '').trim();
  if (fd) {
    var dMatch = fd.match(/^(\d{4})-(\d{2})-(\d{2})/);
    var tMatch = ft.match(/^(\d{2}):(\d{2})(?::(\d{2}))?/);
    if (dMatch) {
      return Date.UTC(
        Number(dMatch[1]),
        Number(dMatch[2]) - 1,
        Number(dMatch[3]),
        Number(tMatch ? tMatch[1] : 0) - 4,
        Number(tMatch ? tMatch[2] : 0),
        Number(tMatch && tMatch[3] ? tMatch[3] : 0)
      );
    }
  }
  return 0;
}

function normalizeDutyRowGas_(r) {
  return {
    Duty_ID: String(r.Duty_ID || ''),
    Mechanic_ID: String(r.Mechanic_ID || '').trim().toUpperCase(),
    Mechanic_Name: String(r.Mechanic_Name || ''),
    Duty_Start_Date: String(r.Duty_Start_Date || ''),
    Duty_Start_Time: String(r.Duty_Start_Time || ''),
    Duty_Start_Timestamp: String(r.Duty_Start_Timestamp || ''),
    Duty_End_Date: String(r.Duty_End_Date || ''),
    Duty_End_Time: String(r.Duty_End_Time || ''),
    Duty_End_Timestamp: String(r.Duty_End_Timestamp || ''),
    Total_Duty_Minutes: Number(r.Total_Duty_Minutes || 0) || 0,
    Duty_Status: String(r.Duty_Status || '').trim().toUpperCase() === 'ON DUTY' ? 'ON DUTY' : 'OFF DUTY',
    Created_At: String(r.Created_At || ''),
    _rowIndex: r._rowIndex
  };
}

function findActiveMechanicDutyGas_(mechId) {
  var sheet = getSpreadsheet_().getSheetByName(FLEDX_SHEETS.MECHANIC_DUTY);
  if (!sheet) return null;
  var rows = getAllRows_(FLEDX_SHEETS.MECHANIC_DUTY);
  var target = String(mechId || '').trim().toUpperCase();
  for (var i = rows.length - 1; i >= 0; i--) {
    var row = rows[i];
    if (String(row.Is_Deleted || '').toUpperCase() === 'TRUE') continue;
    if (String(row.Mechanic_ID || '').trim().toUpperCase() === target &&
        String(row.Duty_Status || '').trim().toUpperCase().replace(/_/g, ' ') === 'ON DUTY') {
      return normalizeDutyRowGas_(row);
    }
  }
  return null;
}

function summarizeMechanicDutyGas_(records) {
  var byMechMap = {};
  var totalSessions = 0;
  var activeNowCount = 0;
  var totalCompletedMinutes = 0;
  for (var i = 0; i < records.length; i++) {
    var r = records[i];
    var mechId = String(r.Mechanic_ID || '').trim().toUpperCase();
    if (!mechId) continue;
    totalSessions++;
    var active = String(r.Duty_Status || '').toUpperCase() === 'ON DUTY';
    var mins = Math.max(0, Number(r.Total_Duty_Minutes || 0) || 0);
    if (active) activeNowCount++;
    else totalCompletedMinutes += mins;

    if (!byMechMap[mechId]) {
      byMechMap[mechId] = {
        mechanicId: mechId,
        mechanicName: String(r.Mechanic_Name || mechId),
        totalMinutes: 0,
        totalHoursDecimal: 0,
        totalHoursFormatted: '0h 00m',
        completedSessions: 0,
        activeSessions: 0,
        isCurrentlyOnDuty: false,
        activeSinceTimestamp: '',
        lastDutyDate: ''
      };
    }
    var item = byMechMap[mechId];
    if (active) {
      item.activeSessions++;
      item.isCurrentlyOnDuty = true;
      item.activeSinceTimestamp = r.Duty_Start_Timestamp || item.activeSinceTimestamp;
    } else {
      item.completedSessions++;
      item.totalMinutes = Math.round((item.totalMinutes + mins) * 100) / 100;
    }
    if (r.Duty_Start_Date && (!item.lastDutyDate || r.Duty_Start_Date > item.lastDutyDate)) {
      item.lastDutyDate = r.Duty_Start_Date;
    }
  }

  var byMechanic = Object.keys(byMechMap).map(function (k) {
    var it = byMechMap[k];
    var totalSec = Math.round(it.totalMinutes * 60);
    var hrs = Math.floor(totalSec / 3600);
    var remMins = Math.floor((totalSec % 3600) / 60);
    it.totalHoursDecimal = Math.round((it.totalMinutes / 60) * 100) / 100;
    it.totalHoursFormatted = hrs + 'h ' + (remMins < 10 ? '0' : '') + remMins + 'm';
    return it;
  });
  byMechanic.sort(function (a, b) {
    if (a.isCurrentlyOnDuty !== b.isCurrentlyOnDuty) return a.isCurrentlyOnDuty ? -1 : 1;
    return b.totalMinutes - a.totalMinutes;
  });
  return {
    totalSessions: totalSessions,
    activeNowCount: activeNowCount,
    totalCompletedMinutes: Math.round(totalCompletedMinutes * 100) / 100,
    totalCompletedHoursDecimal: Math.round((totalCompletedMinutes / 60) * 100) / 100,
    byMechanic: byMechanic
  };
}

function handleMechanicStartDuty_(payload) {
  var ctx = requireOilJobMechanicSession_(payload);
  return withLock_(function () {
    ensureSheetWithHeaders_(FLEDX_SHEETS.MECHANIC_DUTY);
    var mechId = String(ctx.mechanic.MechanicID || '').trim().toUpperCase();
    var mechName = String(ctx.mechanic.FullName || payload.MechanicName || 'Mechanic').trim();
    var clientReqId = String(payload.ClientRequestId || '').trim();
    var props = PropertiesService.getScriptProperties();

    if (clientReqId) {
      var cachedRaw = props.getProperty('DUTY_START_' + mechId + '_' + clientReqId);
      if (cachedRaw) {
        try {
          var cachedObj = JSON.parse(cachedRaw);
          var existingMatch = findRowObj_(FLEDX_SHEETS.MECHANIC_DUTY, 'Duty_ID', cachedObj.Duty_ID);
          return jsonOk_('Duty session already recorded.', {
            duty: existingMatch ? normalizeDutyRowGas_(existingMatch) : cachedObj,
            serverTimestampMs: Date.now(),
            idempotent: true
          });
        } catch (e) {}
      }
    }

    var active = findActiveMechanicDutyGas_(mechId);
    if (active) {
      return jsonErr_('You already have an active ON DUTY session. End your current duty before starting a new one.');
    }

    var nowMs = Date.now();
    var startMs = nowMs;
    if (payload.OfflineStartTimestamp) {
      var parsedOffline = parseDutyTimestampMsGas_(payload.OfflineStartTimestamp);
      if (parsedOffline > 0 && parsedOffline <= nowMs + 120000 && parsedOffline >= nowMs - 7 * 24 * 3600 * 1000) {
        startMs = Math.min(parsedOffline, nowMs);
      }
    }
    var startDateObj = new Date(startMs);
    var startDate = Utilities.formatDate(startDateObj, 'Asia/Dubai', 'yyyy-MM-dd');
    var startTime = Utilities.formatDate(startDateObj, 'Asia/Dubai', 'HH:mm:ss');
    var startIso = startDateObj.toISOString();
    var dutyId = generateId_('DUTY');
    var record = {
      Duty_ID: dutyId,
      Mechanic_ID: mechId,
      Mechanic_Name: mechName,
      Duty_Start_Date: startDate,
      Duty_Start_Time: startTime,
      Duty_Start_Timestamp: startIso,
      Duty_End_Date: '',
      Duty_End_Time: '',
      Duty_End_Timestamp: '',
      Total_Duty_Minutes: 0,
      Duty_Status: 'ON DUTY',
      Created_At: nowDubai_()
    };

    appendRowObj_(FLEDX_SHEETS.MECHANIC_DUTY, record);
    if (clientReqId) {
      props.setProperty('DUTY_START_' + mechId + '_' + clientReqId, JSON.stringify(record));
    }
    logActivity_('MECHANIC', mechId, 'DUTY_START', 'Started duty ' + dutyId + ' at ' + startDate + ' ' + startTime);
    return jsonOk_('Duty started successfully.', {
      duty: record,
      serverTimestampMs: Date.now()
    });
  });
}

function handleMechanicEndDuty_(payload) {
  var ctx = requireOilJobMechanicSession_(payload);
  return withLock_(function () {
    ensureSheetWithHeaders_(FLEDX_SHEETS.MECHANIC_DUTY);
    var mechId = String(ctx.mechanic.MechanicID || '').trim().toUpperCase();
    var reqDutyId = String(payload.Duty_ID || '').trim().toUpperCase();
    var clientReqId = String(payload.ClientRequestId || '').trim();
    var props = PropertiesService.getScriptProperties();

    if (clientReqId) {
      var cachedEndRaw = props.getProperty('DUTY_END_' + mechId + '_' + clientReqId);
      if (cachedEndRaw) {
        try {
          var cachedEndObj = JSON.parse(cachedEndRaw);
          return jsonOk_('Duty end already saved.', {
            duty: cachedEndObj,
            serverTimestampMs: Date.now(),
            idempotent: true
          });
        } catch (e) {}
      }
    }

    var active = findActiveMechanicDutyGas_(mechId);
    if (!active || (reqDutyId && String(active.Duty_ID || '').toUpperCase() !== reqDutyId)) {
      return jsonErr_('Cannot end duty: no active ON DUTY session found.');
    }

    var nowMs = Date.now();
    var startMs = parseDutyTimestampMsGas_(active.Duty_Start_Timestamp, active.Duty_Start_Date, active.Duty_Start_Time) || nowMs;
    var endMs = nowMs;
    if (payload.OfflineEndTimestamp) {
      var parsedEnd = parseDutyTimestampMsGas_(payload.OfflineEndTimestamp);
      if (parsedEnd >= startMs && parsedEnd <= nowMs + 120000) {
        endMs = Math.min(parsedEnd, nowMs);
      }
    }
    var effectiveEndMs = Math.max(startMs, endMs);
    var endDateObj = new Date(effectiveEndMs);
    var endDate = Utilities.formatDate(endDateObj, 'Asia/Dubai', 'yyyy-MM-dd');
    var endTime = Utilities.formatDate(endDateObj, 'Asia/Dubai', 'HH:mm:ss');
    var endIso = endDateObj.toISOString();
    var totalMinutes = effectiveEndMs > startMs ? Math.round(((effectiveEndMs - startMs) / 60000) * 100) / 100 : 0;

    updateRowObj_(FLEDX_SHEETS.MECHANIC_DUTY, active._rowIndex, {
      Duty_End_Date: endDate,
      Duty_End_Time: endTime,
      Duty_End_Timestamp: endIso,
      Total_Duty_Minutes: totalMinutes,
      Duty_Status: 'OFF DUTY'
    });

    var updated = {
      Duty_ID: active.Duty_ID,
      Mechanic_ID: active.Mechanic_ID,
      Mechanic_Name: active.Mechanic_Name,
      Duty_Start_Date: active.Duty_Start_Date,
      Duty_Start_Time: active.Duty_Start_Time,
      Duty_Start_Timestamp: active.Duty_Start_Timestamp,
      Duty_End_Date: endDate,
      Duty_End_Time: endTime,
      Duty_End_Timestamp: endIso,
      Total_Duty_Minutes: totalMinutes,
      Duty_Status: 'OFF DUTY',
      Created_At: active.Created_At
    };

    if (clientReqId) {
      props.setProperty('DUTY_END_' + mechId + '_' + clientReqId, JSON.stringify(updated));
    }
    logActivity_('MECHANIC', mechId, 'DUTY_END', 'Ended duty ' + active.Duty_ID + ' (' + totalMinutes + ' mins)');
    return jsonOk_('Duty ended and saved successfully.', {
      duty: updated,
      serverTimestampMs: Date.now()
    });
  });
}

function handleGetMechanicDutyState_(payload) {
  var ctx = requireOilJobMechanicSession_(payload);
  var mechId = String(ctx.mechanic.MechanicID || '').trim().toUpperCase();
  var sheet = getSpreadsheet_().getSheetByName(FLEDX_SHEETS.MECHANIC_DUTY);
  var myRecords = [];
  if (sheet) {
    var rows = getAllRows_(FLEDX_SHEETS.MECHANIC_DUTY);
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (String(r.Is_Deleted || '').toUpperCase() === 'TRUE') continue;
      if (String(r.Mechanic_ID || '').trim().toUpperCase() === mechId) {
        myRecords.push(normalizeDutyRowGas_(r));
      }
    }
  }
  myRecords.sort(function (a, b) {
    return (parseDutyTimestampMsGas_(b.Duty_Start_Timestamp, b.Duty_Start_Date, b.Duty_Start_Time) || 0) -
      (parseDutyTimestampMsGas_(a.Duty_Start_Timestamp, a.Duty_Start_Date, a.Duty_Start_Time) || 0);
  });
  var activeDuty = null;
  for (var j = 0; j < myRecords.length; j++) {
    if (myRecords[j].Duty_Status === 'ON DUTY') {
      activeDuty = myRecords[j];
      break;
    }
  }
  var summary = summarizeMechanicDutyGas_(myRecords);
  return jsonOk_('Mechanic duty records loaded.', {
    activeDuty: activeDuty,
    history: myRecords,
    summary: summary.byMechanic[0] || null,
    serverTimestampMs: Date.now(),
    timezone: 'Asia/Dubai'
  });
}

function handleAdminGetAllMechanics_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var list = getAllRows_(FLEDX_SHEETS.MECHANICS).map(sanitizeMechanic_);
  return jsonOk_('Mechanics loaded.', list);
}

function handleAdminCreateMechanic_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var rawId = String(payload.MechanicID || '').trim().toUpperCase().replace(/\s+/g, '-');
    var fullName = String(payload.FullName || '').trim();
    var mobile = String(payload.Mobile || '').trim();
    var password = String(payload.Password || '');
    var role = String(payload.Role || 'OIL_CHANGE_MECHANIC').trim().toUpperCase();

    if (!fullName || !mobile) return jsonErr_('Full Name and Mobile are required.');
    if (password.length < 6) return jsonErr_('Password must be at least 6 characters.');
    if (['OIL_CHANGE_MECHANIC', 'WORKSHOP_MECHANIC'].indexOf(role) === -1) {
      return jsonErr_('Role must be OIL_CHANGE_MECHANIC or WORKSHOP_MECHANIC.');
    }

    var mechId = rawId || ('OMECH-' + Math.floor(100 + Math.random() * 900));
    if (findMechanicById_(mechId)) {
      return jsonErr_('Mechanic ID "' + mechId + '" already exists.');
    }

    var ts = nowDubai_();
    var rec = {
      MechanicID: mechId,
      FullName: fullName,
      Mobile: mobile,
      Email: String(payload.Email || '').trim(),
      Workshop: String(payload.Workshop || 'Oil Change Bay').trim(),
      Specialization: String(payload.Specialization || (role === 'OIL_CHANGE_MECHANIC' ? 'Engine Oil Service' : 'General Repair')).trim(),
      Role: role,
      PIN: '',
      PasswordHash: hashSecret_(password),
      Status: 'APPROVED',
      IsActive: 'TRUE',
      CreatedBy: ctx.admin.AdminEmail || ctx.admin.AdminID,
      LastLogin: '',
      ResetAt: '',
      CreatedAt: ts,
      UpdatedAt: ts
    };
    appendRowObj_(FLEDX_SHEETS.MECHANICS, rec);
    logActivity_('ADMIN', ctx.admin.AdminID, 'CREATE_MECHANIC', 'Created ' + role + ' account ' + mechId);
    return jsonOk_('Mechanic account created (' + mechId + ').', sanitizeMechanic_(rec));
  });
}

function handleAdminToggleMechanicStatus_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var mechId = String(payload.MechanicID || '').trim().toUpperCase();
    var mech = findMechanicById_(mechId);
    if (!mech) return jsonErr_('Mechanic not found.');
    var activate = payload.IsActive !== undefined
      ? String(payload.IsActive).toUpperCase() === 'TRUE'
      : String(mech.Status || '').toUpperCase() !== 'APPROVED';
    var nextStatus = activate ? 'APPROVED' : 'INACTIVE';
    updateRowObj_(FLEDX_SHEETS.MECHANICS, mech._rowIndex, {
      Status: nextStatus,
      IsActive: activate ? 'TRUE' : 'FALSE',
      UpdatedAt: nowDubai_()
    });
    if (!activate) purgeSubjectSessions_(mechId);
    createNotification_(mechId, 'Account ' + (activate ? 'Activated' : 'Deactivated'), activate ? 'Your FLEDX Mechanic account is now active.' : 'Your FLEDX Mechanic account was deactivated by Admin.', 'MECHANIC_' + nextStatus);
    logActivity_('ADMIN', ctx.admin.AdminID, 'TOGGLE_MECHANIC_STATUS', mechId + ' -> ' + nextStatus);
    return jsonOk_('Mechanic ' + mechId + (activate ? ' activated.' : ' deactivated.'), sanitizeMechanic_(findMechanicById_(mechId)));
  });
}

function handleAdminUpdateMechanicRole_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var mechId = String(payload.MechanicID || '').trim().toUpperCase();
    var role = String(payload.Role || '').trim().toUpperCase();
    if (!mechId) return jsonErr_('MechanicID is required.');
    if (['OIL_CHANGE_MECHANIC', 'WORKSHOP_MECHANIC'].indexOf(role) === -1) {
      return jsonErr_('Role must be OIL_CHANGE_MECHANIC or WORKSHOP_MECHANIC.');
    }
    var mech = findMechanicById_(mechId);
    if (!mech) return jsonErr_('Mechanic not found.');
    var upd = {
      Role: role,
      UpdatedAt: nowDubai_()
    };
    var spec = String(mech.Specialization || '').trim();
    if (!spec || spec === 'Engine Oil Service' || spec === 'General Repair') {
      upd.Specialization = role === 'OIL_CHANGE_MECHANIC' ? 'Engine Oil Service' : 'General Repair';
    }
    updateRowObj_(FLEDX_SHEETS.MECHANICS, mech._rowIndex, upd);
    logActivity_('ADMIN', ctx.admin.AdminID, 'UPDATE_MECHANIC_ROLE', mechId + ' -> ' + role);
    return jsonOk_('Mechanic ' + mechId + ' role updated to ' + role + '.', sanitizeMechanic_(findMechanicById_(mechId)));
  });
}

function handleAdminResetMechanicPassword_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var mechId = String(payload.MechanicID || '').trim().toUpperCase();
    var newPassword = String(payload.NewPassword || payload.Password || '');
    if (!mechId) return jsonErr_('MechanicID is required.');
    if (newPassword.length < 6) return jsonErr_('New password must be at least 6 characters.');
    var mech = findMechanicById_(mechId);
    if (!mech) return jsonErr_('Mechanic not found.');
    var ts = nowDubai_();
    updateRowObj_(FLEDX_SHEETS.MECHANICS, mech._rowIndex, {
      PasswordHash: hashSecret_(newPassword),
      PIN: '',
      ResetAt: ts,
      UpdatedAt: ts
    });
    purgeSubjectSessions_(mechId);
    createNotification_(mechId, 'Password Reset by Admin', 'Your FLEDX Mechanic password was reset by Admin.', 'MECHANIC_PASSWORD_RESET');
    logActivity_('ADMIN', ctx.admin.AdminID, 'RESET_MECHANIC_PASSWORD', 'Reset password for ' + mechId);
    return jsonOk_('Password reset for mechanic ' + mechId + '.', sanitizeMechanic_(findMechanicById_(mechId)));
  });
}

function handleAdminApproveMechanic_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var mechId = String(payload.MechanicID || '').trim().toUpperCase();
  var status = String(payload.Status || 'APPROVED').trim().toUpperCase();
  if (['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED', 'INACTIVE'].indexOf(status) === -1) {
    return jsonErr_('Invalid mechanic status.');
  }
  var mech = findMechanicById_(mechId);
  if (!mech) return jsonErr_('Mechanic not found.');
  updateRowObj_(FLEDX_SHEETS.MECHANICS, mech._rowIndex, {
    Status: status,
    IsActive: status === 'APPROVED' ? 'TRUE' : 'FALSE',
    UpdatedAt: nowDubai_()
  });
  if (status !== 'APPROVED') purgeSubjectSessions_(mechId);
  logActivity_('ADMIN', ctx.admin.AdminID, 'APPROVE_MECHANIC', mechId + ' -> ' + status);
  return jsonOk_('Mechanic status updated.', sanitizeMechanic_(findMechanicById_(mechId)));
}

function handleAdminAssignMechanicJob_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Mechanic_Jobs') || ss.insertSheet('Mechanic_Jobs');
  var jobId = 'JOB-' + Date.now();
  sheet.appendRow([
    jobId,
    payload.MechanicID || '',
    payload.MechanicName || 'Assigned Mechanic',
    payload.BikeID || '',
    payload.RegistrationNumber || 'N/A',
    payload.RiderID || '',
    payload.RiderName || '',
    payload.IssueSummary || '',
    payload.AdminInstructions || '',
    'ASSIGNED',
    '',
    '',
    Number(payload.LaborCost || 0),
    Number(payload.PartsCost || 0),
    Number(payload.OilCost || 0),
    Number(payload.LaborCost || 0) + Number(payload.PartsCost || 0) + Number(payload.OilCost || 0),
    '',
    new Date().toISOString().slice(0, 10),
    '',
    new Date().toISOString()
  ]);
  invalidateReqSheetCache_('Mechanic_Jobs');
  bumpSyncVersionSafe_('Mechanic_Jobs', 'adminAssignMechanicJob');
  return jsonOk_('Job assigned successfully.', { JobID: jobId });
}

function handleAdminGetMechanicAttendance_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Mechanic_Attendance');
  if (!sheet) return jsonOk_('Attendance loaded.', []);
  var data = sheet.getDataRange().getValues();
  var logs = [];
  for (var i = 1; i < data.length; i++) {
    logs.push({
      AttendanceID: data[i][0],
      MechanicID: data[i][1],
      MechanicName: data[i][2],
      Date: data[i][3],
      CheckInTime: data[i][4],
      CheckOutTime: data[i][5],
      DutyHours: data[i][8],
      Status: data[i][9]
    });
  }
  return jsonOk_('Attendance loaded.', logs);
}

function handleAdminGetMechanicOvertime_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Mechanic_Overtime');
  if (!sheet) return jsonOk_('Overtime loaded.', []);
  var data = sheet.getDataRange().getValues();
  var logs = [];
  for (var i = 1; i < data.length; i++) {
    logs.push({
      OvertimeID: data[i][0],
      MechanicID: data[i][1],
      MechanicName: data[i][2],
      Date: data[i][3],
      StartTime: data[i][4],
      EndTime: data[i][5],
      TotalHours: data[i][6],
      Reason: data[i][7],
      ApprovalStatus: data[i][8],
      AdminRemarks: data[i][11]
    });
  }
  return jsonOk_('Overtime loaded.', logs);
}

function handleAdminReviewMechanicOvertime_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Mechanic_Overtime');
  if (!sheet) return jsonErr_('Overtime tab not found.');
  var otId = String(payload.OvertimeID || '').trim();
  var decision = String(payload.Decision || 'APPROVED').toUpperCase();
  var remarks = String(payload.AdminRemarks || '').trim();
  var data = sheet.getDataRange().getValues();

  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) === otId) {
      sheet.getRange(i + 1, 9, 1, 4).setValues([[decision, 'admin@fledx.ae', new Date().toISOString(), remarks]]);
      invalidateReqSheetCache_('Mechanic_Overtime');
      bumpSyncVersionSafe_('Mechanic_Overtime', 'adminReviewMechanicOvertime');
      return jsonOk_('Overtime ' + decision.toLowerCase(), { OvertimeID: otId });
    }
  }
  return jsonErr_('Overtime record not found.');
}

function handleAdminGetMechanicJobs_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Mechanic_Jobs');
  if (!sheet) return jsonOk_('Mechanic jobs loaded.', []);
  var data = sheet.getDataRange().getValues();
  var jobs = [];
  for (var i = 1; i < data.length; i++) {
    jobs.push({
      JobID: data[i][0],
      MechanicID: data[i][1],
      MechanicName: data[i][2],
      BikeID: data[i][3],
      RegistrationNumber: data[i][4],
      RiderID: data[i][5],
      RiderName: data[i][6],
      IssueSummary: data[i][7],
      AdminInstructions: data[i][8],
      Status: data[i][9],
      RepairNotes: data[i][10],
      PhotoFileIDs: data[i][11],
      LaborCost: data[i][12],
      PartsCost: data[i][13],
      OilCost: data[i][14],
      TotalInvoice: data[i][15],
      InvoiceNotes: data[i][16],
      AssignedDate: data[i][17],
      CompletedDate: data[i][18],
      CreatedAt: data[i][19]
    });
  }
  return jsonOk_('Mechanic jobs loaded.', jobs);
}

function handleGetTeamContacts_(payload) {
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Team_Contacts');
  if (!sheet) return jsonOk_('Team contacts loaded.', []);
  var data = sheet.getDataRange().getValues();
  var contacts = [];
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][7]).toUpperCase() === 'ACTIVE') {
      contacts.push({
        ContactID: data[i][0],
        NameEnglish: data[i][1],
        NameArabic: data[i][2],
        DepartmentEnglish: data[i][3],
        DepartmentArabic: data[i][4],
        WhatsAppNumber: data[i][5],
        PhoneNumber: data[i][6],
        Status: data[i][7],
        DisplayOrder: data[i][8]
      });
    }
  }
  return jsonOk_('Team contacts loaded.', contacts);
}

function handleAdminGetTeamContacts_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Team_Contacts');
  if (!sheet) return jsonOk_('Admin contacts loaded.', []);
  var data = sheet.getDataRange().getValues();
  var contacts = [];
  for (var i = 1; i < data.length; i++) {
    contacts.push({
      ContactID: data[i][0],
      NameEnglish: data[i][1],
      NameArabic: data[i][2],
      DepartmentEnglish: data[i][3],
      DepartmentArabic: data[i][4],
      WhatsAppNumber: data[i][5],
      PhoneNumber: data[i][6],
      Status: data[i][7],
      DisplayOrder: data[i][8]
    });
  }
  return jsonOk_('Admin contacts loaded.', contacts);
}

function handleAdminSaveTeamContact_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Team_Contacts') || ss.insertSheet('Team_Contacts');
  var contactId = String(payload.ContactID || '').trim();

  if (contactId) {
    var data = sheet.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0]) === contactId) {
        var row = i + 1;
        sheet.getRange(row, 2, 1, 8).setValues([[
          payload.NameEnglish || '',
          payload.NameArabic || '',
          payload.DepartmentEnglish || '',
          payload.DepartmentArabic || '',
          payload.WhatsAppNumber || '',
          payload.PhoneNumber || '',
          payload.Status || 'ACTIVE',
          Number(payload.DisplayOrder || 1)
        ]]);
        invalidateReqSheetCache_('Team_Contacts');
        bumpSyncVersionSafe_('Team_Contacts', 'adminSaveTeamContact');
        return jsonOk_('Contact updated successfully.', { ContactID: contactId });
      }
    }
  }

  var newId = 'CNT-' + Date.now();
  sheet.appendRow([
    newId,
    payload.NameEnglish || '',
    payload.NameArabic || '',
    payload.DepartmentEnglish || '',
    payload.DepartmentArabic || '',
    payload.WhatsAppNumber || '',
    payload.PhoneNumber || '',
    payload.Status || 'ACTIVE',
    Number(payload.DisplayOrder || 1),
    new Date().toISOString()
  ]);
  invalidateReqSheetCache_('Team_Contacts');
  bumpSyncVersionSafe_('Team_Contacts', 'adminSaveTeamContact');
  return jsonOk_('Contact created successfully.', { ContactID: newId });
}

function handleAdminDeleteTeamContact_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var ss = getSpreadsheet_();
    var sheet = ss.getSheetByName('Team_Contacts');
    if (!sheet) return jsonErr_('Team_Contacts tab not found.');
    var contactId = String(payload.ContactID || '').trim();
    if (!contactId) return jsonErr_('ContactID is required.');
    var delRes = deleteRowsByRecordIdVerifiedGas_(sheet, 'ContactID', contactId);
    if (delRes.deletedRows === 0) return jsonErr_('Contact not found.');
    if (!delRes.verifiedGone) return jsonErr_('Deletion verification failed in Google Sheets.');
    recordSheetDeletionTombstoneGas_('Team_Contacts', contactId, ctx.admin.AdminEmail, 'HARD_DELETE', 'Deleted Team Contact', 'ADMIN_PANEL');
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_('Team_Contacts', 'PERMANENT_DELETE', contactId, ctx.admin.AdminEmail);
    }
    return jsonOk_('Contact permanently deleted and verified.', { verifiedGone: true, deletedRows: delRes.deletedRows });
  });
}

function handleGetEmergencyAlerts_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Emergency_Alerts');
  if (!sheet) return jsonOk_('Alerts loaded.', []);
  var data = sheet.getDataRange().getValues();
  var alerts = [];
  for (var i = 1; i < data.length; i++) {
    alerts.push({
      AlertID: data[i][0],
      RiderID: data[i][1],
      RiderName: data[i][2],
      RiderFullName: data[i][2],
      BikeID: data[i][3],
      RegistrationNumber: data[i][4],
      AlertType: data[i][5],
      Description: data[i][6],
      MediaFileID: data[i][7],
      MediaType: data[i][8],
      Status: data[i][9],
      AdminRemarks: data[i][10],
      CreatedAt: data[i][11],
      Latitude: data[i][12] || null,
      Longitude: data[i][13] || null,
      Accuracy: data[i][14] || null,
      Address: data[i][15] || '',
      LocationTimestamp: data[i][16] || '',
      GoogleMapsUrl: data[i][17] || '',
      HasLocation: Boolean(data[i][12] && data[i][13])
    });
  }
  return jsonOk_('Alerts loaded.', alerts.reverse());
}

function handleSubmitEmergencyAlert_(payload) {
  var ctx = requireRiderSession_(payload);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Emergency_Alerts') || ss.insertSheet('Emergency_Alerts');
  var alertId = 'EM-' + Date.now();
  var lat = payload.Latitude !== undefined && payload.Latitude !== null && payload.Latitude !== '' ? Number(payload.Latitude) : '';
  var lng = payload.Longitude !== undefined && payload.Longitude !== null && payload.Longitude !== '' ? Number(payload.Longitude) : '';
  var accuracy = payload.Accuracy ? Number(payload.Accuracy) : '';
  var address = String(payload.Address || '').trim();
  var locTs = String(payload.LocationTimestamp || '').trim();
  var gMapsUrl = String(payload.GoogleMapsUrl || (lat !== '' && lng !== '' ? ('https://www.google.com/maps?q=' + lat + ',' + lng) : ''));

  sheet.appendRow([
    alertId,
    ctx.rider.RiderID,
    ctx.rider.FullName || payload.RiderName || '',
    payload.BikeID || '',
    payload.RegistrationNumber || '',
    payload.AlertType || 'Bike Breakdown',
    payload.Description || '',
    '',
    payload.MimeType || 'image/jpeg',
    'OPEN',
    '',
    nowDubai_(),
    lat,
    lng,
    accuracy,
    address,
    locTs,
    gMapsUrl,
    (lat !== '' && lng !== '') ? 'TRUE' : 'FALSE'
  ]);
  invalidateReqSheetCache_('Emergency_Alerts');
  bumpSyncVersionSafe_('Emergency_Alerts', 'submitEmergencyAlert');
  return jsonOk_('Emergency alert sent.', { AlertID: alertId });
}

function handleResolveEmergencyAlert_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Emergency_Alerts');
  if (!sheet) return jsonErr_('Emergency_Alerts tab not found.');
  var alertId = String(payload.AlertID || '').trim();
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) === alertId) {
      sheet.getRange(i + 1, 10, 1, 2).setValues([['RESOLVED', payload.AdminRemarks || 'Resolved by admin']]);
      invalidateReqSheetCache_('Emergency_Alerts');
      bumpSyncVersionSafe_('Emergency_Alerts', 'resolveEmergencyAlert');
      return jsonOk_('Emergency resolved.');
    }
  }
  return jsonErr_('Alert not found.');
}

function handleAdminSendAlertNotification_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var ss = getSpreadsheet_();
  var notifSheet = ss.getSheetByName('Notifications') || ss.insertSheet('Notifications');
  var targetGroup = String(payload.TargetGroup || 'ALL_RIDERS').toUpperCase();
  var targetId = String(payload.TargetID || '').trim().toUpperCase();
  var title = String(payload.Title || '').trim();
  var message = String(payload.Message || '').trim();
  var priority = String(payload.Priority || 'URGENT').toUpperCase();
  if (!title || !message) return jsonErr_('Alert title and message are required.');

  var notifType = priority === 'URGENT' ? 'ADMIN_ALERT_URGENT' : (priority === 'WARNING' ? 'ADMIN_ALERT_WARNING' : 'ADMIN_ALERT_INFO');
  var recipients = [];

  if (targetGroup === 'ALL_RIDERS') {
    var rRows = getAllRows_(FLEDX_SHEETS.RIDERS);
    for (var i = 0; i < rRows.length; i++) {
      if (String(rRows[i].Is_Deleted || '').trim().toUpperCase() === 'TRUE') continue;
      if (String(rRows[i].Status || '').trim().toUpperCase() === 'APPROVED' && rRows[i].RiderID) {
        recipients.push(String(rRows[i].RiderID).trim().toUpperCase());
      }
    }
  } else if (targetGroup === 'SINGLE_RIDER') {
    if (targetId) recipients.push(targetId);
  } else if (targetGroup === 'ALL_MECHANICS') {
    var mRows = getAllRows_(FLEDX_SHEETS.MECHANICS);
    for (var j = 0; j < mRows.length; j++) {
      if (String(mRows[j].Is_Deleted || '').trim().toUpperCase() === 'TRUE') continue;
      if (String(mRows[j].Status || '').trim().toUpperCase() === 'APPROVED' &&
          String(mRows[j].IsActive || 'TRUE').trim().toUpperCase() !== 'FALSE' &&
          mRows[j].MechanicID) {
        recipients.push(String(mRows[j].MechanicID).trim().toUpperCase());
      }
    }
  } else if (targetGroup === 'SINGLE_MECHANIC') {
    if (targetId) recipients.push(targetId);
  }

  var now = new Date().toISOString();
  var baseTs = Date.now();
  var batchRows = [];
  for (var k = 0; k < recipients.length; k++) {
    batchRows.push([
      'NTF-' + baseTs + '-' + k,
      recipients[k],
      title,
      message,
      notifType,
      'FALSE',
      now
    ]);
  }
  if (batchRows.length > 0) {
    var startRow = Math.max(2, notifSheet.getLastRow() + 1);
    notifSheet.getRange(startRow, 1, batchRows.length, 7).setValues(batchRows);
    invalidateReqSheetCache_('Notifications');
    bumpSyncVersionSafe_('Notifications', 'adminSendAlertNotification');
  }
  return jsonOk_('Alert sent to ' + recipients.length + ' recipient(s).', { sentCount: recipients.length });
}

function handleAdminGetSentAlerts_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Notifications');
  if (!sheet) return jsonOk_('Sent alerts loaded.', []);
  var data = sheet.getDataRange().getValues();
  var out = [];
  for (var i = data.length - 1; i >= 1; i--) {
    if (String(data[i][4]).indexOf('ADMIN_ALERT_') === 0) {
      out.push({
        NotificationID: data[i][0],
        RiderID: data[i][1],
        Title: data[i][2],
        Message: data[i][3],
        NotificationType: data[i][4],
        IsRead: data[i][5],
        CreatedAt: data[i][6]
      });
    }
  }
  return jsonOk_('Sent alerts loaded.', out);
}

function handleGetMechanicNotifications_(payload) {
  var ctx = requireOilJobMechanicSession_(payload);
  var mechId = String(ctx.mechanic.MechanicID).toUpperCase();
  var rows = getAllRows_(FLEDX_SHEETS.NOTIFICATIONS)
    .filter(function (n) {
      return String(n.RiderID || '').toUpperCase() === mechId;
    })
    .reverse();
  return jsonOk_('Mechanic notifications loaded.', rows);
}

function handleMarkMechanicNotificationRead_(payload) {
  var ctx = requireOilJobMechanicSession_(payload);
  var mechId = String(ctx.mechanic.MechanicID).toUpperCase();
  var notifId = String(payload.NotificationID || '').trim();
  var rows = getAllRows_(FLEDX_SHEETS.NOTIFICATIONS);
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].RiderID || '').toUpperCase() === mechId && (notifId === 'ALL' || String(rows[i].NotificationID) === notifId)) {
      updateRowObj_(FLEDX_SHEETS.NOTIFICATIONS, rows[i]._rowIndex, { IsRead: 'TRUE' });
    }
  }
  return jsonOk_('Notification updated.', null);
}

