/** Structured sign-in flow steps for dev/server logs. */
export type AuthSignInLogStep =
  | "client:submit"
  | "client:rate-limited"
  | "client:send-request"
  | "client:send-network-error"
  | "client:send-failed"
  | "client:send-ok"
  | "server:send-otp:start"
  | "server:send-otp:invalid-body"
  | "server:send-otp:rate-limited"
  | "server:send-otp:missing-email"
  | "server:send-otp:not-configured"
  | "server:send-otp:no-callback-url"
  | "server:send-otp:supabase-error"
  | "server:send-otp:ok";

export type AuthSignInLogPayload = {
  step: AuthSignInLogStep;
  data?: Record<string, unknown>;
};

/**
 * Logs magic-link send progress. Always logs on the server; in the browser only
 * in development so production users are not spammed.
 */
export function logAuthSignIn(
  step: AuthSignInLogStep,
  data?: Record<string, unknown>
): void {
  const entry: AuthSignInLogPayload = { step, ...(data ? { data } : {}) };
  const line = `[auth/sign-in] ${JSON.stringify(entry)}`;

  if (typeof window === "undefined") {
    console.log(line);
    return;
  }

  if (process.env.NODE_ENV === "development") {
    console.log(line);
  }
}

/** Redacts email for logs — keeps domain for support debugging. */
export function redactEmailForLog(email: string): string {
  const trimmed = email.trim();
  const at = trimmed.indexOf("@");
  if (at <= 0) return "(invalid-email)";
  const local = trimmed.slice(0, at);
  const domain = trimmed.slice(at + 1);
  const prefix = local.slice(0, Math.min(2, local.length));
  return `${prefix}***@${domain}`;
}
