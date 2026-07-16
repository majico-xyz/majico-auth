/**
 * User-facing copy for Supabase auth errors (magic link / OTP).
 *
 * @param err - Supabase or fetch error shape
 * @param fallback - message when `err.message` is empty
 * @param appOrigin - browser or request origin for redirect URL hints
 */
export declare function formatAuthErrorMessage(err: {
    message?: string;
    status?: number;
    code?: string;
}, fallback: string, appOrigin?: string): string;
