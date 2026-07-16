import type { NextRequest, NextResponse } from "next/server";

function clearCookieOptions(request: Pick<NextRequest, "nextUrl">) {
  const secure = request.nextUrl.protocol === "https:";
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
    ...(secure ? { secure: true as const } : {}),
  };
}

/** Wipe every `sb-*` cookie on the request (full auth reset). */
export function clearAllSupabaseAuthCookies(
  response: NextResponse,
  request: Pick<NextRequest, "cookies" | "nextUrl">
): string[] {
  const opts = clearCookieOptions(request);
  const cleared: string[] = [];
  for (const cookie of request.cookies.getAll()) {
    if (!cookie.name.startsWith("sb-")) continue;
    response.cookies.set(cookie.name, "", opts);
    cleared.push(cookie.name);
  }
  return cleared;
}
