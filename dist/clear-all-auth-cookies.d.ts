import type { NextRequest, NextResponse } from "next/server";
/** Wipe every `sb-*` cookie on the request (full auth reset). */
export declare function clearAllSupabaseAuthCookies(response: NextResponse, request: Pick<NextRequest, "cookies" | "nextUrl">): string[];
