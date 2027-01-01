export interface FallbackFleetInputs {
  riders: Array<Record<string, unknown>>;
  bikes: Array<Record<string, unknown>>;
  assignmentsData: {
    active: Array<Record<string, unknown>>;
    handovers: Array<Record<string, unknown>>;
    receivings: Array<Record<string, unknown>>;
  };
}

export interface NormalizedDashboardSummary extends Record<string, unknown> {
  riderStats: {
    total: number;
    approved: number;
    pending: number;
    rejected: number;
    suspended: number;
    active: number;
  };
  bikeStats: {
    total: number;
    assigned: number;
    available: number;
    parking: number;
    maintenance: number;
    damaged: number;
  };
  mulkiyaStats: {
    valid: number;
    expiringSoon: number;
    urgent: number;
    expired: number;
    notUploaded: number;
  };
  mulkiyaAlerts: Array<Record<string, unknown>>;
  operationsStats: {
    totalHandovers: number;
    totalReceivings: number;
    pendingPenalties: number;
    pendingOilRequests: number;
    pendingPartsRequests: number;
    openMaintenance: number;
    totalInspections: number;
    openDisputes: number;
    unreadMessages: number;
    activeMechanics: number;
  };
  reports: {
    ridersByProject: Record<string, number>;
    bikesByBrand: Record<string, number>;
    ridersByLocation: Record<string, number>;
    bikesByLocation: Record<string, number>;
    bikesByParking: Record<string, number>;
    activeAssignmentsCount: number;
  };
  currentAssignments: Array<Record<string, unknown>>;
}

function asObj(v: unknown): Record<string, unknown> {
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
}

function asNum(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function asNumMap(v: unknown): Record<string, number> {
  const src = asObj(v);
  const out: Record<string, number> = {};
  for (const [k, val] of Object.entries(src)) {
    out[k] = asNum(val);
  }
  return out;
}

function isNotDeleted(row: Record<string, unknown>): boolean {
  return String(row?.Is_Deleted || '').trim().toUpperCase() !== 'TRUE';
}

function countByUpper(rows: Array<Record<string, unknown>>, field: string, value: string): number {
  const target = value.trim().toUpperCase();
  return rows.filter((r) => String(r?.[field] || '').trim().toUpperCase() === target).length;
}

function groupByField(rows: Array<Record<string, unknown>>, field: string): Record<string, number> {
  const map: Record<string, number> = {};
  for (const row of rows) {
    const key = String(row?.[field] || '').trim() || 'Unspecified';
    map[key] = (map[key] || 0) + 1;
  }
  return map;
}

export function hasFallbackFleetData(inputs: FallbackFleetInputs): boolean {
  return (
    inputs.riders.length > 0 ||
    inputs.bikes.length > 0 ||
    inputs.assignmentsData.active.length > 0 ||
    inputs.assignmentsData.handovers.length > 0 ||
    inputs.assignmentsData.receivings.length > 0
  );
}

export function normalizeDashboardSummary(raw: Record<string, unknown>): NormalizedDashboardSummary {
  const rs = asObj(raw.riderStats);
  const bs = asObj(raw.bikeStats);
  const ms = asObj(raw.mulkiyaStats);
  const ops = asObj(raw.operationsStats);
  const reports = asObj(raw.reports);
  const currentAssignments = Array.isArray(raw.currentAssignments)
    ? (raw.currentAssignments as Array<Record<string, unknown>>)
    : [];
  const mulkiyaAlerts = Array.isArray(raw.mulkiyaAlerts)
    ? (raw.mulkiyaAlerts as Array<Record<string, unknown>>)
    : [];

  return {
    ...raw,
    riderStats: {
      total: asNum(rs.total),
      approved: asNum(rs.approved),
      pending: asNum(rs.pending),
      rejected: asNum(rs.rejected),
      suspended: asNum(rs.suspended),
      active: asNum(rs.active),
    },
    bikeStats: {
      total: asNum(bs.total),
      assigned: asNum(bs.assigned),
      available: asNum(bs.available),
      parking: asNum(bs.parking),
      maintenance: asNum(bs.maintenance),
      damaged: asNum(bs.damaged),
    },
    mulkiyaStats: {
      valid: asNum(ms.valid),
      expiringSoon: asNum(ms.expiringSoon),
      urgent: asNum(ms.urgent),
      expired: asNum(ms.expired),
      notUploaded: asNum(ms.notUploaded),
    },
    mulkiyaAlerts,
    operationsStats: {
      totalHandovers: asNum(ops.totalHandovers),
      totalReceivings: asNum(ops.totalReceivings),
      pendingPenalties: asNum(ops.pendingPenalties),
      pendingOilRequests: asNum(ops.pendingOilRequests),
      pendingPartsRequests: asNum(ops.pendingPartsRequests),
      openMaintenance: asNum(ops.openMaintenance),
      totalInspections: asNum(ops.totalInspections),
      openDisputes: asNum(ops.openDisputes),
      unreadMessages: asNum(ops.unreadMessages),
      activeMechanics: asNum(ops.activeMechanics),
    },
    reports: {
      ridersByProject: asNumMap(reports.ridersByProject),
      bikesByBrand: asNumMap(reports.bikesByBrand),
      ridersByLocation: asNumMap(reports.ridersByLocation),
      bikesByLocation: asNumMap(reports.bikesByLocation),
      bikesByParking: asNumMap(reports.bikesByParking),
      activeAssignmentsCount:
        reports.activeAssignmentsCount !== undefined
          ? asNum(reports.activeAssignmentsCount)
          : currentAssignments.length,
    },
    currentAssignments,
  };
}

export function buildDashboardFallbackSummary(inputs: FallbackFleetInputs): NormalizedDashboardSummary {
  const activeRiders = inputs.riders.filter(isNotDeleted);
  const activeBikes = inputs.bikes.filter(isNotDeleted);
  const activeAssignments = inputs.assignmentsData.active.filter(
    (a) => String(a?.AssignmentStatus || 'ACTIVE').trim().toUpperCase() === 'ACTIVE'
  );
  const activeRiderIds = new Set(
    activeAssignments
      .map((a) => String(a?.RiderID || '').trim().toUpperCase())
      .filter(Boolean)
  );
  const parkingBikes = activeBikes.filter(
    (b) => String(b?.BikeStatus || '').trim().toUpperCase() === 'PARKING'
  );

  return {
    riderStats: {
      total: activeRiders.length,
      approved: countByUpper(activeRiders, 'Status', 'APPROVED'),
      pending: countByUpper(activeRiders, 'Status', 'PENDING'),
      rejected: countByUpper(activeRiders, 'Status', 'REJECTED'),
      suspended: countByUpper(activeRiders, 'Status', 'SUSPENDED'),
      active: activeRiderIds.size,
    },
    bikeStats: {
      total: activeBikes.length,
      assigned: countByUpper(activeBikes, 'BikeStatus', 'ASSIGNED'),
      available: countByUpper(activeBikes, 'BikeStatus', 'AVAILABLE'),
      parking: parkingBikes.length,
      maintenance: countByUpper(activeBikes, 'BikeStatus', 'MAINTENANCE'),
      damaged: countByUpper(activeBikes, 'BikeStatus', 'DAMAGED'),
    },
    mulkiyaStats: {
      valid: countByUpper(activeBikes, 'Mulkiya_Status', 'VALID'),
      expiringSoon: countByUpper(activeBikes, 'Mulkiya_Status', 'EXPIRING_SOON'),
      urgent: countByUpper(activeBikes, 'Mulkiya_Status', 'URGENT'),
      expired: countByUpper(activeBikes, 'Mulkiya_Status', 'EXPIRED'),
      notUploaded: activeBikes.filter((b) => {
        const st = String(b?.Mulkiya_Status || '').trim().toUpperCase();
        return !st || st === 'NOT_UPLOADED';
      }).length,
    },
    mulkiyaAlerts: [],
    operationsStats: {
      totalHandovers: inputs.assignmentsData.handovers.length,
      totalReceivings: inputs.assignmentsData.receivings.length,
      pendingPenalties: 0,
      pendingOilRequests: 0,
      pendingPartsRequests: 0,
      openMaintenance: 0,
      totalInspections: 0,
      openDisputes: 0,
      unreadMessages: 0,
      activeMechanics: 0,
    },
    reports: {
      ridersByProject: groupByField(activeRiders, 'Project'),
      bikesByBrand: groupByField(activeBikes, 'BikeBrand'),
      ridersByLocation: groupByField(activeRiders, 'WorkLocation'),
      bikesByLocation: groupByField(activeBikes, 'WorkLocation'),
      bikesByParking: groupByField(parkingBikes, 'ParkingLocation'),
      activeAssignmentsCount: activeAssignments.length,
    },
    currentAssignments: activeAssignments,
  };
}
