/**
 * Rewrite magic-link / callback URLs so the app host matches `MAJICO_PUBLIC_URL`.
 */
export declare function rewriteAuthLinkToPublicOrigin(link: string, publicOrigin: string): string;
