/**
 * User-facing copy for Supabase auth errors (magic link / OTP).
 *
 * @param err - Supabase or fetch error shape
 * @param fallback - message when `err.message` is empty
 * @param appOrigin - browser or request origin for redirect URL hints
 */
export function formatAuthErrorMessage(
  err: { message?: string; status?: number; code?: string },
  fallback: string,
  appOrigin = "http://localhost:3000"
): string {
  const message = err.message?.trim();
  if (!message) return fallback;
  if (/redirect/i.test(message) && /url/i.test(message)) {
    return `${message} Add ${appOrigin}/auth/callback to Supabase Auth redirect URLs.`;
  }
  if (/otp.*expired|expired.*otp|token.*expired/i.test(message)) {
    return "That code has expired. Request a new link and try again.";
  }
  if (/invalid.*otp|otp.*invalid|invalid.*token/i.test(message)) {
    return "That code is invalid. Check the code from your latest email or request a new link.";
  }
  return message;
}
