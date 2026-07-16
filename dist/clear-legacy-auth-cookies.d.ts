import type { NextRequest, NextResponse } from "next/server";
/** Drop stale Supabase auth cookies that break staging PKCE when mixed namespaces coexist. */
export declare function clearLegacyAuthCookies(response: NextResponse, request: Pick<NextRequest, "cookies" | "nextUrl">): void;
/** Client-side: clear non-staging auth cookies on the sign-in page (httpOnly cleared on next /auth/* hit). */
export declare function clearLegacyAuthCookiesInBrowser(): void;
