import { describe, expect, it } from "vitest";
import { rewriteAuthLinkToPublicOrigin } from "./rewrite-auth-link.js";

describe("rewriteAuthLinkToPublicOrigin", () => {
  it("rewrites redirect_to to staging host", () => {
    const link =
      "https://xxx.supabase.co/auth/v1/verify?token=abc&type=magiclink&redirect_to=https%3A%2F%2Fmajico.xyz%2Fauth%2Fcallback%3Fnext%3D%2Fstudio";
    const out = rewriteAuthLinkToPublicOrigin(link, "https://majico.d3bu7.com");
    expect(out).toContain("redirect_to=");
    expect(decodeURIComponent(out)).toContain("majico.d3bu7.com/auth/callback");
    expect(out).not.toContain("majico.xyz");
  });

  it("rewrites direct callback links on wrong host", () => {
    const link = "https://127.0.0.1:3000/auth/callback?code=xyz";
    expect(
      rewriteAuthLinkToPublicOrigin(link, "https://majico.d3bu7.com")
    ).toBe("https://majico.d3bu7.com/auth/callback?code=xyz");
  });

  it("rewrites homelab GoTrue /verify link redirect_to to staging host", () => {
    const link =
      "https://supabase.majico.d3bu7.com/verify?token=abc&type=magiclink&redirect_to=https%3A%2F%2Fmajico.xyz%2Fauth%2Fcallback";
    const out = rewriteAuthLinkToPublicOrigin(link, "https://majico.d3bu7.com");
    expect(decodeURIComponent(out)).toContain("majico.d3bu7.com/auth/callback");
    expect(out).not.toContain("majico.xyz");
  });

  it("returns invalid link unchanged", () => {
    expect(
      rewriteAuthLinkToPublicOrigin("not-a-url", "https://majico.d3bu7.com")
    ).toBe("not-a-url");
  });

  it("keeps link when redirect_to is malformed", () => {
    const link = "https://supabase.example/oauth?redirect_to=%%%invalid";
    expect(
      rewriteAuthLinkToPublicOrigin(link, "https://majico.d3bu7.com")
    ).toBe(link);
  });

  it("rewrites hash access_token links on wrong host", () => {
    const link = "https://wrong.example/auth/callback#access_token=abc";
    expect(
      rewriteAuthLinkToPublicOrigin(link, "https://majico.d3bu7.com")
    ).toBe("https://majico.d3bu7.com/auth/callback#access_token=abc");
  });

  it("leaves unrelated URLs unchanged", () => {
    const link = "https://example.com/docs/readme";
    expect(
      rewriteAuthLinkToPublicOrigin(link, "https://majico.d3bu7.com")
    ).toBe(link);
  });
});
