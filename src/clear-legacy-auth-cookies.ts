import { agentDebugLog } from "@majico-xyz/debug";
import {
  collectLegacyAuthCookieNames,
  isStagingAuthEnvironment,
} from "@majico-xyz/supabase";
import type { NextRequest, NextResponse } from "next/server";

function clearCookieOptions(request?: Pick<NextRequest, "nextUrl">) {
  const secure = request?.nextUrl.protocol === "https:";
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
    ...(secure ? { secure: true as const } : {}),
  };
}

/** Drop stale Supabase auth cookies that break staging PKCE when mixed namespaces coexist. */
export function clearLegacyAuthCookies(
  response: NextResponse,
  request: Pick<NextRequest, "cookies" | "nextUrl">
): void {
  const opts = clearCookieOptions(request);
  const legacy = collectLegacyAuthCookieNames(
    request.cookies.getAll().map((c) => c.name)
  );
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
export function clearLegacyAuthCookiesInBrowser(): void {
  if (typeof document === "undefined" || !isStagingAuthEnvironment()) return;
  const secure =
    typeof window !== "undefined" && window.location.protocol === "https:";
  const names = document.cookie
    .split(";")
    .map((c) => c.trim().split("=")[0])
    .filter(Boolean);
  for (const name of collectLegacyAuthCookieNames(names)) {
    document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax${secure ? "; Secure" : ""}`;
  }
}
