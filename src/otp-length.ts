/** Supabase GoTrue email OTP length (magic link / signInWithOtp). */
export const AUTH_OTP_LENGTH = 8;

export function normalizeAuthOtpCode(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, AUTH_OTP_LENGTH);
}

export function isCompleteAuthOtpCode(raw: string): boolean {
  return normalizeAuthOtpCode(raw).length === AUTH_OTP_LENGTH;
}
