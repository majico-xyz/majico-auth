/**
 * Base URL for redirects after `/auth/callback` runs (server-side).
 */
export declare function resolveAuthBaseUrlForRequest(request: Request): string;
/**
 * Full callback URL for `signInWithOtp` / `signInWithOAuth` `redirectTo` /
 * `emailRedirectTo`. Client-only — call from user interaction handlers, not SSR.
 *
 * @param nextPath - post-auth path (query param `next`)
 */
export declare function buildAuthCallbackUrl(nextPath: string): string | undefined;
