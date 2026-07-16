/** Structured sign-in flow steps for dev/server logs. */
export type AuthSignInLogStep = "client:submit" | "client:rate-limited" | "client:send-request" | "client:send-network-error" | "client:send-failed" | "client:send-ok" | "server:send-otp:start" | "server:send-otp:invalid-body" | "server:send-otp:rate-limited" | "server:send-otp:missing-email" | "server:send-otp:not-configured" | "server:send-otp:no-callback-url" | "server:send-otp:supabase-error" | "server:send-otp:ok";
export type AuthSignInLogPayload = {
    step: AuthSignInLogStep;
    data?: Record<string, unknown>;
};
/**
 * Logs magic-link send progress. Always logs on the server; in the browser only
 * in development so production users are not spammed.
 */
export declare function logAuthSignIn(step: AuthSignInLogStep, data?: Record<string, unknown>): void;
/** Redacts email for logs — keeps domain for support debugging. */
export declare function redactEmailForLog(email: string): string;
