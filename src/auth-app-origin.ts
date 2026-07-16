import {
  getAuthCallbackUrl,
  resolveAuthPublicOrigin,
} from "@majico-xyz/public-app-url";

/**
 * Base URL for redirects after `/auth/callback` runs (server-side).
 */
export function resolveAuthBaseUrlForRequest(request: Request): string {
  return (
    resolveAuthPublicOrigin({ request }) ??
    new URL(request.url).origin.replace(/\/$/, "")
  );
}

/**
 * Full callback URL for `signInWithOtp` / `signInWithOAuth` `redirectTo` /
 * `emailRedirectTo`. Client-only — call from user interaction handlers, not SSR.
 *
 * @param nextPath - post-auth path (query param `next`)
 */
export function buildAuthCallbackUrl(nextPath: string): string | undefined {
  if (typeof window === "undefined") return undefined;

  const base = resolveAuthPublicOrigin({
    liveOrigin: window.location.origin,
    liveHostname: window.location.hostname,
  });
  if (!base) return undefined;
  return getAuthCallbackUrl(base, nextPath);
}
