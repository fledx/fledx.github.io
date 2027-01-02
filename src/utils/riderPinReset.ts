export const SELF_RESET_MAX_ATTEMPTS = 5;
export const SELF_RESET_WINDOW_MS = 15 * 60 * 1000;

export function normalizeRiderIdKey(raw: unknown): string {
  return String(raw || '').replace(/\s+/g, '').toUpperCase();
}

export function normalizePhoneDigits(phone: unknown): string {
  return String(phone || '').replace(/\D+/g, '');
}

export function riderPhoneMatches(storedMobile: unknown, inputMobile: unknown): boolean {
  const a = normalizePhoneDigits(storedMobile);
  const b = normalizePhoneDigits(inputMobile);
  if (!a || !b) return false;
  if (a === b) return true;
  if (a.length >= 9 && b.length >= 9) {
    return a.slice(-9) === b.slice(-9);
  }
  return false;
}

export function normalizeEmailKey(email: unknown): string {
  return String(email || '').trim().toLowerCase();
}

export function normalizePlateKey(plate: unknown): string {
  return String(plate || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
}

export function maskEmailAddress(email: unknown): string {
  const normalized = normalizeEmailKey(email);
  const atIdx = normalized.indexOf('@');
  if (atIdx <= 0) return '';
  const local = normalized.slice(0, atIdx);
  const domain = normalized.slice(atIdx);
  if (local.length <= 2) return `${local[0] || '*'}***${domain}`;
  return `${local.slice(0, 2)}***${domain}`;
}

export function validateNewRiderPin(
  newPin: unknown,
  confirmPin: unknown
): { ok: true; pin: string } | { ok: false; error: string } {
  const pin = String(newPin || '').trim();
  const confirm = String(confirmPin || '').trim();
  if (!pin || !confirm) {
    return { ok: false, error: 'New PIN and Confirm PIN are required.' };
  }
  if (!/^\d{4,12}$/.test(pin)) {
    return { ok: false, error: 'New PIN must be between 4 and 12 numeric digits.' };
  }
  if (pin !== confirm) {
    return { ok: false, error: 'New PIN and Confirm PIN do not match.' };
  }
  return { ok: true, pin };
}

export function verifyRiderSelfResetIdentity(
  rider: Record<string, unknown> | null | undefined,
  activeBikeReg: unknown,
  input: { riderId: unknown; mobile: unknown; verificationValue: unknown }
): { ok: true; matchedBy: 'EMAIL' | 'BIKE_NUMBER' } | { ok: false; reason: 'MISMATCH' | 'NEEDS_ADMIN_CODE' } {
  if (!rider) return { ok: false, reason: 'MISMATCH' };
  const inputRiderId = normalizeRiderIdKey(input.riderId);
  const storedRiderId = normalizeRiderIdKey(rider.RiderID);
  if (!inputRiderId || !storedRiderId || inputRiderId !== storedRiderId) {
    return { ok: false, reason: 'MISMATCH' };
  }

  if (!riderPhoneMatches(rider.Mobile, input.mobile)) {
    return { ok: false, reason: 'MISMATCH' };
  }

  const storedEmail = normalizeEmailKey(rider.Email);
  const storedBikePlates = [
    normalizePlateKey(rider.BikeNumber),
    normalizePlateKey(activeBikeReg),
  ].filter(Boolean);

  if (!storedEmail && storedBikePlates.length === 0) {
    return { ok: false, reason: 'NEEDS_ADMIN_CODE' };
  }

  const rawCheck = String(input.verificationValue || '').trim();
  if (!rawCheck) {
    return { ok: false, reason: 'MISMATCH' };
  }

  const inputEmail = normalizeEmailKey(rawCheck);
  if (storedEmail && inputEmail.includes('@') && inputEmail === storedEmail) {
    return { ok: true, matchedBy: 'EMAIL' };
  }

  const inputPlate = normalizePlateKey(rawCheck);
  if (inputPlate && storedBikePlates.includes(inputPlate)) {
    return { ok: true, matchedBy: 'BIKE_NUMBER' };
  }

  return { ok: false, reason: 'MISMATCH' };
}

export function evaluateSelfResetRateLimit(
  recentAttemptMs: number[],
  nowMs: number,
  maxAttempts = SELF_RESET_MAX_ATTEMPTS,
  windowMs = SELF_RESET_WINDOW_MS
): { allowed: boolean; activeAttempts: number[]; remainingAttempts: number; retryAfterMinutes: number } {
  const cutoff = nowMs - windowMs;
  const activeAttempts = (recentAttemptMs || []).filter((ts) => Number.isFinite(ts) && ts > cutoff);
  if (activeAttempts.length >= maxAttempts) {
    const oldest = Math.min(...activeAttempts);
    const retryAfterMinutes = Math.max(1, Math.ceil((oldest + windowMs - nowMs) / 60000));
    return {
      allowed: false,
      activeAttempts,
      remainingAttempts: 0,
      retryAfterMinutes,
    };
  }
  return {
    allowed: true,
    activeAttempts,
    remainingAttempts: maxAttempts - activeAttempts.length,
    retryAfterMinutes: 0,
  };
}
