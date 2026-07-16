function clearCookieOptions(request) {
    const secure = request.nextUrl.protocol === "https:";
    return {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 0,
        ...(secure ? { secure: true } : {}),
    };
}
/** Wipe every `sb-*` cookie on the request (full auth reset). */
export function clearAllSupabaseAuthCookies(response, request) {
    const opts = clearCookieOptions(request);
    const cleared = [];
    for (const cookie of request.cookies.getAll()) {
        if (!cookie.name.startsWith("sb-"))
            continue;
        response.cookies.set(cookie.name, "", opts);
        cleared.push(cookie.name);
    }
    return cleared;
}
