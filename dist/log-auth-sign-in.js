/**
 * Logs magic-link send progress. Always logs on the server; in the browser only
 * in development so production users are not spammed.
 */
export function logAuthSignIn(step, data) {
    const entry = { step, ...(data ? { data } : {}) };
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
export function redactEmailForLog(email) {
    const trimmed = email.trim();
    const at = trimmed.indexOf("@");
    if (at <= 0)
        return "(invalid-email)";
    const local = trimmed.slice(0, at);
    const domain = trimmed.slice(at + 1);
    const prefix = local.slice(0, Math.min(2, local.length));
    return `${prefix}***@${domain}`;
}
