/** Supabase GoTrue email OTP length (magic link / signInWithOtp). */
export declare const AUTH_OTP_LENGTH = 8;
export declare function normalizeAuthOtpCode(raw: string): string;
export declare function isCompleteAuthOtpCode(raw: string): boolean;
