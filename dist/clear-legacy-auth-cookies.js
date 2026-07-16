import { agentDebugLog } from "@majico-xyz/debug";
import { collectLegacyAuthCookieNames, isStagingAuthEnvironment, } from "@majico-xyz/supabase";
function clearCookieOptions(request) {
    const secure = request?.nextUrl.protocol === "https:";
    return {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 0,
        ...(secure ? { secure: true } : {}),
    };
}
/** Drop stale Supabase auth cookies that break staging PKCE when mixed namespaces coexist. */
export function clearLegacyAuthCookies(response, request) {
    const opts = clearCookieOptions(request);
    const legacy = collectLegacyAuthCookieNames(request.cookies.getAll().map((c) => c.name));
    for (const name of legacy) {
        response.cookies.set(name, "", opts);
    }
    if (legacy.length > 0) {
        // #region agent log
        agentDebugLog({
            location: "clear-legacy-auth-cookies.ts:clearLegacyAuthCookies",
            message: "cleared stale sb cookies",
            hypothesisId: "A",
            data: { cleared: legacy },
        });
        // #endregion
    }
}
/** Client-side: clear non-staging auth cookies on the sign-in page (httpOnly cleared on next /auth/* hit). */
export function clearLegacyAuthCookiesInBrowser() {
    if (typeof document === "undefined" || !isStagingAuthEnvironment())
        return;
    const secure = typeof window !== "undefined" && window.location.protocol === "https:";
    const names = document.cookie
        .split(";")
        .map((c) => c.trim().split("=")[0])
        .filter(Boolean);
    for (const name of collectLegacyAuthCookieNames(names)) {
        document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax${secure ? "; Secure" : ""}`;
    }
}
