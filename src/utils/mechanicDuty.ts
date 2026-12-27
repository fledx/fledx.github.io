export type MechanicDutyStatus = 'ON DUTY' | 'OFF DUTY';

export interface MechanicDutyRecord {
  Duty_ID: string;
  Mechanic_ID: string;
  Mechanic_Name: string;
  Duty_Start_Date: string;
  Duty_Start_Time: string;
  Duty_Start_Timestamp: string;
  Duty_End_Date: string;
  Duty_End_Time: string;
  Duty_End_Timestamp: string;
  Total_Duty_Minutes: number;
  Duty_Status: MechanicDutyStatus | string;
  Created_At: string;
  Client_Request_Id?: string;
}

export interface DutyTimerBreakdown {
  totalSeconds: number;
  hours: number;
  minutes: number;
  seconds: number;
  hoursStr: string;
  minutesStr: string;
  secondsStr: string;
  formattedClock: string;
}

export interface PendingDutyAction {
  kind: 'START' | 'END';
  mechanicId: string;
  mechanicName: string;
  dutyId?: string;
  clientRequestId: string;
  capturedTimestampIso: string;
  capturedDate: string;
  capturedTime: string;
  startTimestampIso?: string;
  createdAtMs: number;
  attempts: number;
  lastError?: string;
}

export interface MechanicDutySummaryRow {
  mechanicId: string;
  mechanicName: string;
  totalMinutes: number;
  totalHoursDecimal: number;
  totalHoursFormatted: string;
  completedSessions: number;
  activeSessions: number;
  isCurrentlyOnDuty: boolean;
  activeSinceTimestamp: string;
  lastDutyDate: string;
}

export const MECHANIC_DUTY_TIMEZONE = 'Asia/Dubai';

export const MECHANIC_DUTY_COLUMNS = [
  'Duty_ID',
  'Mechanic_ID',
  'Mechanic_Name',
  'Duty_Start_Date',
  'Duty_Start_Time',
  'Duty_Start_Timestamp',
  'Duty_End_Date',
  'Duty_End_Time',
  'Duty_End_Timestamp',
  'Total_Duty_Minutes',
  'Duty_Status',
  'Created_At',
] as const;

export function formatDubaiDateAndTime(
  dateInput: Date | number | string = new Date(),
  timeZone: string = MECHANIC_DUTY_TIMEZONE
): { date: string; time: string; dateTime: string; iso: string } {
  const ms =
    dateInput instanceof Date
      ? dateInput.getTime()
      : typeof dateInput === 'number'
      ? dateInput
      : parseServerDutyTimestampMs(dateInput) || Date.now();
  const d = new Date(Number.isFinite(ms) ? ms : Date.now());
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '00';
  const date = `${get('year')}-${get('month')}-${get('day')}`;
  const time = `${get('hour')}:${get('minute')}:${get('second')}`;
  return {
    date,
    time,
    dateTime: `${date} ${time}`,
    iso: d.toISOString(),
  };
}

export function parseServerDutyTimestampMs(
  timestamp: unknown,
  fallbackDate?: unknown,
  fallbackTime?: unknown
): number {
  if (typeof timestamp === 'number' && Number.isFinite(timestamp) && timestamp > 0) {
    return timestamp;
  }
  if (timestamp instanceof Date && Number.isFinite(timestamp.getTime())) {
    return timestamp.getTime();
  }

  const raw = String(timestamp || '').trim();
  if (raw) {
    if (/^\d{10,13}$/.test(raw)) {
      const n = Number(raw);
      return raw.length === 10 ? n * 1000 : n;
    }

    // Standard ISO-8601 with timezone (Z or +/-HH:MM)
    if (/(?:Z|[+-]\d{2}:?\d{2})$/i.test(raw)) {
      const parsed = Date.parse(raw);
      if (Number.isFinite(parsed)) return parsed;
    }

    // Naive 'YYYY-MM-DD HH:mm:ss' or 'YYYY-MM-DDTHH:mm:ss' -> interpret in Asia/Dubai (UTC+4)
    const dubaiMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/);
    if (dubaiMatch) {
      const [, y, m, d, hh, mm, ss] = dubaiMatch;
      return Date.UTC(
        Number(y),
        Number(m) - 1,
        Number(d),
        Number(hh) - 4,
        Number(mm),
        Number(ss || 0)
      );
    }

    const fallbackParsed = Date.parse(raw);
    if (Number.isFinite(fallbackParsed)) return fallbackParsed;
  }

  const fDate = String(fallbackDate || '').trim();
  const fTime = String(fallbackTime || '').trim();
  if (fDate) {
    const dMatch = fDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
    const tMatch = fTime.match(/^(\d{2}):(\d{2})(?::(\d{2}))?/);
    if (dMatch) {
      return Date.UTC(
        Number(dMatch[1]),
        Number(dMatch[2]) - 1,
        Number(dMatch[3]),
        Number(tMatch?.[1] || 0) - 4,
        Number(tMatch?.[2] || 0),
        Number(tMatch?.[3] || 0)
      );
    }
  }

  return 0;
}

export function computeElapsedDutySeconds(
  startTimestamp: unknown,
  nowMs: number = Date.now(),
  fallbackDate?: unknown,
  fallbackTime?: unknown
): number {
  const startMs = parseServerDutyTimestampMs(startTimestamp, fallbackDate, fallbackTime);
  if (!startMs || !Number.isFinite(nowMs)) return 0;
  return Math.max(0, Math.floor((nowMs - startMs) / 1000));
}

export function formatDutyHmsBreakdown(totalSecondsInput: number): DutyTimerBreakdown {
  const safeSeconds = Math.max(0, Math.floor(Number.isFinite(totalSecondsInput) ? totalSecondsInput : 0));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = Math.floor(safeSeconds % 60);

  const hoursStr = String(hours).padStart(2, '0');
  const minutesStr = String(minutes).padStart(2, '0');
  const secondsStr = String(seconds).padStart(2, '0');

  return {
    totalSeconds: safeSeconds,
    hours,
    minutes,
    seconds,
    hoursStr,
    minutesStr,
    secondsStr,
    formattedClock: `${hoursStr}:${minutesStr}:${secondsStr}`,
  };
}

export function computeTotalDutyMinutes(startMs: number, endMs: number): number {
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) return 0;
  return Math.round(((endMs - startMs) / 60000) * 100) / 100;
}

export function formatDutyMinutesAsHours(totalMinutesInput: unknown): {
  totalMinutes: number;
  decimalHours: number;
  compactHours: string;
  hmsLabel: string;
} {
  const totalMinutes = Math.max(0, Number(totalMinutesInput || 0) || 0);
  const decimalHours = Math.round((totalMinutes / 60) * 100) / 100;
  const totalSec = Math.round(totalMinutes * 60);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const compactHours = `${hrs}h ${String(mins).padStart(2, '0')}m`;
  const hmsLabel =
    hrs > 0
      ? `${hrs}h ${String(mins).padStart(2, '0')}m`
      : mins > 0
      ? `${mins}m ${String(secs).padStart(2, '0')}s`
      : `${secs}s`;
  return { totalMinutes, decimalHours, compactHours, hmsLabel };
}

export function normalizeDutyStatus(status: unknown): MechanicDutyStatus {
  const s = String(status || '').trim().toUpperCase().replace(/_/g, ' ');
  return s === 'ON DUTY' ? 'ON DUTY' : 'OFF DUTY';
}

export function isDutyActive(record: Partial<MechanicDutyRecord> | Record<string, unknown> | null | undefined): boolean {
  if (!record) return false;
  if (String((record as Record<string, unknown>).Is_Deleted || '').toUpperCase() === 'TRUE') return false;
  return normalizeDutyStatus((record as Record<string, unknown>).Duty_Status) === 'ON DUTY';
}

export function summarizeMechanicDutyRecords(
  records: Array<Record<string, unknown>>,
  nowMs: number = Date.now()
): {
  totalSessions: number;
  activeNowCount: number;
  totalCompletedMinutes: number;
  totalCompletedHoursDecimal: number;
  byMechanic: MechanicDutySummaryRow[];
} {
  const map = new Map<string, MechanicDutySummaryRow>();
  let totalSessions = 0;
  let activeNowCount = 0;
  let totalCompletedMinutes = 0;

  for (const row of records || []) {
    if (!row || String(row.Is_Deleted || '').toUpperCase() === 'TRUE') continue;
    const mechId = String(row.Mechanic_ID || '').trim().toUpperCase();
    if (!mechId) continue;
    totalSessions += 1;

    const mechName = String(row.Mechanic_Name || mechId).trim();
    const active = isDutyActive(row);
    const startDate = String(row.Duty_Start_Date || '').trim();
    const startTs = String(row.Duty_Start_Timestamp || '').trim();
    const storedMinutes = Math.max(0, Number(row.Total_Duty_Minutes || 0) || 0);
    const liveMinutes = active
      ? Math.round((computeElapsedDutySeconds(startTs, nowMs, row.Duty_Start_Date, row.Duty_Start_Time) / 60) * 100) / 100
      : storedMinutes;

    if (!active) {
      totalCompletedMinutes += storedMinutes;
    } else {
      activeNowCount += 1;
    }

    const existing = map.get(mechId) || {
      mechanicId: mechId,
      mechanicName: mechName,
      totalMinutes: 0,
      totalHoursDecimal: 0,
      totalHoursFormatted: '0h 00m',
      completedSessions: 0,
      activeSessions: 0,
      isCurrentlyOnDuty: false,
      activeSinceTimestamp: '',
      lastDutyDate: '',
    };

    if (mechName && existing.mechanicName === existing.mechanicId) {
      existing.mechanicName = mechName;
    }

    if (active) {
      existing.activeSessions += 1;
      existing.isCurrentlyOnDuty = true;
      existing.activeSinceTimestamp = startTs || existing.activeSinceTimestamp;
    } else {
      existing.completedSessions += 1;
      existing.totalMinutes = Math.round((existing.totalMinutes + liveMinutes) * 100) / 100;
    }

    if (startDate && (!existing.lastDutyDate || startDate > existing.lastDutyDate)) {
      existing.lastDutyDate = startDate;
    }

    const formatted = formatDutyMinutesAsHours(existing.totalMinutes);
    existing.totalHoursDecimal = formatted.decimalHours;
    existing.totalHoursFormatted = formatted.compactHours;
    map.set(mechId, existing);
  }

  const byMechanic = Array.from(map.values()).sort((a, b) => {
    if (a.isCurrentlyOnDuty !== b.isCurrentlyOnDuty) return a.isCurrentlyOnDuty ? -1 : 1;
    return b.totalMinutes - a.totalMinutes;
  });

  return {
    totalSessions,
    activeNowCount,
    totalCompletedMinutes: Math.round(totalCompletedMinutes * 100) / 100,
    totalCompletedHoursDecimal: Math.round((totalCompletedMinutes / 60) * 100) / 100,
    byMechanic,
  };
}

function dutyStorageKey(prefix: string, mechanicId: string): string {
  return `${prefix}_${String(mechanicId || '').trim().toUpperCase()}`;
}

export function readCachedActiveDuty(mechanicId: string): MechanicDutyRecord | null {
  const cleanId = String(mechanicId || '').trim().toUpperCase();
  if (!cleanId || typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(dutyStorageKey('fledx_mech_active_duty', cleanId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MechanicDutyRecord;
    if (!parsed || String(parsed.Mechanic_ID || '').toUpperCase() !== cleanId) return null;
    if (!isDutyActive(parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeCachedActiveDuty(mechanicId: string, record: MechanicDutyRecord | null): void {
  const cleanId = String(mechanicId || '').trim().toUpperCase();
  if (!cleanId || typeof localStorage === 'undefined') return;
  try {
    const key = dutyStorageKey('fledx_mech_active_duty', cleanId);
    if (!record || !isDutyActive(record)) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(record));
    }
  } catch {
    // ignore storage errors
  }
}

export function readCachedDutyHistory(mechanicId: string): MechanicDutyRecord[] {
  const cleanId = String(mechanicId || '').trim().toUpperCase();
  if (!cleanId || typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(dutyStorageKey('fledx_mech_duty_history', cleanId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MechanicDutyRecord[]) : [];
  } catch {
    return [];
  }
}

export function writeCachedDutyHistory(mechanicId: string, records: MechanicDutyRecord[]): void {
  const cleanId = String(mechanicId || '').trim().toUpperCase();
  if (!cleanId || typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(
      dutyStorageKey('fledx_mech_duty_history', cleanId),
      JSON.stringify(Array.isArray(records) ? records.slice(0, 100) : [])
    );
  } catch {
    // ignore storage errors
  }
}

export function readPendingDutyAction(mechanicId: string): PendingDutyAction | null {
  const cleanId = String(mechanicId || '').trim().toUpperCase();
  if (!cleanId || typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(dutyStorageKey('fledx_mech_pending_duty', cleanId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingDutyAction;
    if (!parsed || String(parsed.mechanicId || '').toUpperCase() !== cleanId) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writePendingDutyAction(mechanicId: string, pending: PendingDutyAction | null): void {
  const cleanId = String(mechanicId || '').trim().toUpperCase();
  if (!cleanId || typeof localStorage === 'undefined') return;
  try {
    const key = dutyStorageKey('fledx_mech_pending_duty', cleanId);
    if (!pending) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(pending));
    }
  } catch {
    // ignore storage errors
  }
}

export function generateDutyClientRequestId(prefix: 'START' | 'END', mechanicId: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 12)
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  return `${prefix}-${String(mechanicId || 'MECH').trim().toUpperCase()}-${rand}`;
}
