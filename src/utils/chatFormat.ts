const DUBAI_TZ = 'Asia/Dubai';
const DUBAI_OFFSET_MS = 4 * 60 * 60 * 1000;

/**
 * Parse any chat timestamp stored by Google Sheets, Apps Script, or Node into epoch ms.
 * Handles:
 *  - 'yyyy-MM-dd HH:mm:ss' (treated as Asia/Dubai UTC+4)
 *  - 'yyyy-MM-ddTHH:mm:ss[.sss]Z' or with offset
 *  - JS Date.toString() strings like 'Mon Dec 28 2026 06:51:00 GMT+0400 (Gulf Standard Time)'
 *  - Date instances and numeric epoch ms
 */
export function parseChatTimestampMs(raw: unknown): number {
  if (raw === null || raw === undefined || raw === '') return 0;
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : 0;
  if (raw instanceof Date) {
    const t = raw.getTime();
    return Number.isFinite(t) ? t : 0;
  }

  const s = String(raw).trim();
  if (!s || /^sending/i.test(s)) return 0;

  // Canonical Dubai string: 'yyyy-MM-dd HH:mm:ss' (or without seconds)
  const dubaiMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?(?:\.(\d{1,3}))?$/);
  if (dubaiMatch) {
    const year = Number(dubaiMatch[1]);
    const month = Number(dubaiMatch[2]) - 1;
    const day = Number(dubaiMatch[3]);
    const hour = Number(dubaiMatch[4]);
    const minute = Number(dubaiMatch[5]);
    const second = Number(dubaiMatch[6] || 0);
    const ms = Number((dubaiMatch[7] || '0').padEnd(3, '0'));
    return Date.UTC(year, month, day, hour, minute, second, ms) - DUBAI_OFFSET_MS;
  }

  // Date-only 'yyyy-MM-dd'
  const dateOnly = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateOnly) {
    return Date.UTC(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3])) - DUBAI_OFFSET_MS;
  }

  // DD/MM/YYYY or MM/DD/YYYY HH:mm[:ss] [AM|PM] (localized Google Sheets display format)
  const dmyMatch = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})(?:[ T]+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?)?$/i);
  if (dmyMatch) {
    const p1 = Number(dmyMatch[1]);
    const p2 = Number(dmyMatch[2]);
    const isUsOrder = p2 > 12 && p1 >= 1 && p1 <= 12;
    const month = (isUsOrder ? p1 : p2) - 1;
    const day = isUsOrder ? p2 : p1;
    let hour = Number(dmyMatch[4] || 0);
    const ampm = String(dmyMatch[7] || '').toUpperCase();
    if (ampm === 'PM' && hour < 12) hour += 12;
    if (ampm === 'AM' && hour === 12) hour = 0;
    return (
      Date.UTC(
        Number(dmyMatch[3]),
        month,
        day,
        hour,
        Number(dmyMatch[5] || 0),
        Number(dmyMatch[6] || 0),
        0
      ) - DUBAI_OFFSET_MS
    );
  }

  // ISO with timezone ('Z' or '+HH:mm') or JS Date.toString() ('Mon Dec 28 2026 ... GMT+0400 ...')
  const parsed = Date.parse(s);
  return Number.isFinite(parsed) ? parsed : 0;
}

function getDubaiDateParts(ms: number): {
  year: number;
  month: number;
  day: number;
  hour24: number;
  minute: number;
} {
  const shifted = new Date(ms + DUBAI_OFFSET_MS);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    hour24: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
  };
}

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatChatDateKey(raw: unknown): string {
  const ms = parseChatTimestampMs(raw);
  if (!ms) return '';
  const p = getDubaiDateParts(ms);
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
}

export function formatChatTime(raw: unknown): string {
  if (typeof raw === 'string' && /^sending/i.test(raw.trim())) return 'Sending...';
  const ms = parseChatTimestampMs(raw);
  if (!ms) {
    const fallback = String(raw || '').trim();
    return fallback;
  }
  const p = getDubaiDateParts(ms);
  const period = p.hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = p.hour24 % 12 || 12;
  return `${hour12}:${String(p.minute).padStart(2, '0')} ${period}`;
}

export function formatChatDateLabel(raw: unknown, nowMs = Date.now()): string {
  const ms = parseChatTimestampMs(raw);
  if (!ms) return '';
  const key = formatChatDateKey(ms);
  const todayKey = formatChatDateKey(nowMs);
  if (key === todayKey) return 'Today';
  const yesterdayKey = formatChatDateKey(nowMs - 24 * 60 * 60 * 1000);
  if (key === yesterdayKey) return 'Yesterday';
  const p = getDubaiDateParts(ms);
  return `${p.day} ${MONTH_SHORT[p.month - 1]} ${p.year}`;
}

export function formatConversationPreviewTime(raw: unknown, nowMs = Date.now()): string {
  const ms = parseChatTimestampMs(raw);
  if (!ms) return '';
  const key = formatChatDateKey(ms);
  const todayKey = formatChatDateKey(nowMs);
  if (key === todayKey) return formatChatTime(ms);
  const yesterdayKey = formatChatDateKey(nowMs - 24 * 60 * 60 * 1000);
  if (key === yesterdayKey) return 'Yesterday';
  const p = getDubaiDateParts(ms);
  const nowParts = getDubaiDateParts(nowMs);
  return p.year === nowParts.year
    ? `${p.day} ${MONTH_SHORT[p.month - 1]}`
    : `${p.day} ${MONTH_SHORT[p.month - 1]} ${String(p.year).slice(-2)}`;
}

/**
 * Strictly sort chat messages chronologically (oldest first, newest last).
 * Optimistic (unsent) messages always stay pinned at the bottom in insertion order.
 */
export function sortChatMessages<T extends Record<string, unknown>>(messages: T[]): T[] {
  return [...messages].sort((a, b) => {
    const aOpt = Boolean(a._optimistic);
    const bOpt = Boolean(b._optimistic);
    if (aOpt !== bOpt) return aOpt ? 1 : -1;
    if (aOpt && bOpt) {
      return String(a.MessageID || '').localeCompare(String(b.MessageID || ''));
    }
    const aMs = parseChatTimestampMs(a.SentAt);
    const bMs = parseChatTimestampMs(b.SentAt);
    if (aMs !== bMs) return aMs - bMs;
    return String(a.MessageID || '').localeCompare(String(b.MessageID || ''));
  });
}

export { DUBAI_TZ };
