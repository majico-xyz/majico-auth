/**
 * Rewrite magic-link / callback URLs so the app host matches `MAJICO_PUBLIC_URL`.
 */
export function rewriteAuthLinkToPublicOrigin(link, publicOrigin) {
    const pub = new URL(publicOrigin.replace(/\/$/, "") + "/");
    let url;
    try {
        url = new URL(link);
    }
    catch {
        return link;
    }
    const redirectTo = url.searchParams.get("redirect_to");
    if (redirectTo) {
        try {
            const redir = new URL(redirectTo);
            redir.protocol = pub.protocol;
            redir.host = pub.host;
            url.searchParams.set("redirect_to", redir.toString());
            return url.toString();
        }
        catch {
            /* keep original */
        }
    }
    if (url.pathname.includes("/auth/callback") ||
        url.pathname.includes("/auth/v1/verify") ||
        url.pathname === "/verify" ||
        url.hash.includes("access_token")) {
        const rebuilt = new URL(url.pathname + url.search + url.hash, pub.origin);
        return rebuilt.toString();
    }
    return link;
}
