/**
 * Client-side rate limits for magic-link (OTP) requests. Persists in
 * sessionStorage so refresh does not reset abuse window. Supabase also
 * enforces server-side limits; this layer improves UX and reduces noise.
 */
/** Minimum seconds between successful send attempts for the same email. */
export declare const OTP_MIN_INTERVAL_SEC = 60;
/** Max successful sends per email per rolling hour. */
export declare const OTP_MAX_PER_HOUR = 5;
export declare function normalizeOtpEmail(email: string): string;
/**
 * Call after a successful `signInWithOtp` (initial or resend).
 */
export declare function recordOtpSend(email: string): void;
export type OtpSendGate = {
    ok: true;
} | {
    ok: false;
    message: string;
    /** Seconds until min-interval allows retry (hourly cap may still apply). */
    retryAfterSec?: number;
};
/**
 * Whether another OTP may be requested now for this email (client limits only).
 */
export declare function canSendOtpNow(email: string): OtpSendGate;
/**
 * Seconds until the minimum interval allows another attempt (0 if allowed now;
 * hourly cap is checked separately via {@link canSendOtpNow}).
 */
export declare function getOtpCooldownSecondsRemaining(email: string): number;
/** Count of recorded sends in the rolling hour window (for tests / UI hints). */
export declare function getOtpSendsThisHour(email: string): number;
