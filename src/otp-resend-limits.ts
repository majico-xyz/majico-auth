/**
 * Client-side rate limits for magic-link (OTP) requests. Persists in
 * sessionStorage so refresh does not reset abuse window. Supabase also
 * enforces server-side limits; this layer improves UX and reduces noise.
 */

const STORAGE_PREFIX = "majico_otp_send_ts:";

/** Minimum seconds between successful send attempts for the same email. */
export const OTP_MIN_INTERVAL_SEC = 60;

/** Max successful sends per email per rolling hour. */
export const OTP_MAX_PER_HOUR = 5;

const HOUR_MS = 60 * 60 * 1000;
const MIN_INTERVAL_MS = OTP_MIN_INTERVAL_SEC * 1000;

export function normalizeOtpEmail(email: string): string {
  return email.trim().toLowerCase();
}

function storageKey(email: string): string {
  return STORAGE_PREFIX + normalizeOtpEmail(email);
}

function readTimestamps(email: string): number[] {
  if (typeof sessionStorage === "undefined") return [];
  try {
    const raw = sessionStorage.getItem(storageKey(email));
    if (!raw) return [];
    const arr = JSON.parse(raw) as unknown;
    if (!Array.isArray(arr)) return [];
    return arr.filter((t): t is number => typeof t === "number");
  } catch {
    return [];
  }
}

function writeTimestamps(email: string, timestamps: number[]): void {
  if (typeof sessionStorage === "undefined") return;
  try {
    sessionStorage.setItem(storageKey(email), JSON.stringify(timestamps));
  } catch {
    /* quota / private mode */
  }
}

function pruneWindow(timestamps: number[], now: number): number[] {
  return timestamps.filter((t) => now - t < HOUR_MS);
}

/**
 * Call after a successful `signInWithOtp` (initial or resend).
 */
export function recordOtpSend(email: string): void {
  const now = Date.now();
  const prev = pruneWindow(readTimestamps(email), now);
  prev.push(now);
  writeTimestamps(email, prev);
}

export type OtpSendGate =
  | { ok: true }
  | {
      ok: false;
      message: string;
      /** Seconds until min-interval allows retry (hourly cap may still apply). */
      retryAfterSec?: number;
    };

/**
 * Whether another OTP may be requested now for this email (client limits only).
 */
export function canSendOtpNow(email: string): OtpSendGate {
  const now = Date.now();
  const ts = pruneWindow(readTimestamps(email), now);

  if (ts.length >= OTP_MAX_PER_HOUR) {
    const oldest = Math.min(...ts);
    const retryAfterMs = oldest + HOUR_MS - now;
    const minutes = Math.max(1, Math.ceil(retryAfterMs / 60000));
    return {
      ok: false,
      message: `Too many link requests this hour. Try again in about ${minutes} min.`,
      retryAfterSec: Math.ceil(retryAfterMs / 1000),
    };
  }

  const last = ts.length > 0 ? Math.max(...ts) : 0;
  if (last > 0 && now - last < MIN_INTERVAL_MS) {
    const retryAfterMs = MIN_INTERVAL_MS - (now - last);
    const sec = Math.max(1, Math.ceil(retryAfterMs / 1000));
    return {
      ok: false,
      message: `Please wait ${sec}s before requesting another link.`,
      retryAfterSec: sec,
    };
  }

  return { ok: true };
}

/**
 * Seconds until the minimum interval allows another attempt (0 if allowed now;
 * hourly cap is checked separately via {@link canSendOtpNow}).
 */
export function getOtpCooldownSecondsRemaining(email: string): number {
  const now = Date.now();
  const ts = pruneWindow(readTimestamps(email), now);
  if (ts.length === 0) return 0;
  const last = Math.max(...ts);
  const elapsed = now - last;
  if (elapsed >= MIN_INTERVAL_MS) return 0;
  return Math.ceil((MIN_INTERVAL_MS - elapsed) / 1000);
}

/** Count of recorded sends in the rolling hour window (for tests / UI hints). */
export function getOtpSendsThisHour(email: string): number {
  const now = Date.now();
  return pruneWindow(readTimestamps(email), now).length;
}
