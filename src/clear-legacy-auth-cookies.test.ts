import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest, NextResponse } from "next/server";
import {
  clearLegacyAuthCookies,
  clearLegacyAuthCookiesInBrowser,
} from "./clear-legacy-auth-cookies.js";
import { agentDebugLog } from "@majico-xyz/debug";

vi.mock("@/lib/supabase/ssr-config", () => ({
  collectLegacyAuthCookieNames: (names: string[]) =>
    names.filter((n) => n.startsWith("sb-old-")),
  isStagingAuthEnvironment: vi.fn(() => true),
}));

vi.mock("@/lib/debug/agent-log", () => ({
  agentDebugLog: vi.fn(),
}));

import { isStagingAuthEnvironment } from "@majico-xyz/supabase";

function makeRequest(cookieNames: string[]) {
  return {
    cookies: {
      getAll: () => cookieNames.map((name) => ({ name, value: "v" })),
    },
    nextUrl: { protocol: "https:" },
  } as Pick<NextRequest, "cookies" | "nextUrl">;
}

describe("clearLegacyAuthCookies", () => {
  it("clears legacy sb cookie names on response", () => {
    const response = NextResponse.next();
    const setSpy = vi.spyOn(response.cookies, "set");

    clearLegacyAuthCookies(
      response,
      makeRequest(["sb-old-auth", "sb-current-auth"])
    );

    expect(setSpy).toHaveBeenCalledTimes(1);
    expect(setSpy.mock.calls[0]?.[0]).toBe("sb-old-auth");
    expect(agentDebugLog).toHaveBeenCalled();
  });

  it("does not log when no legacy cookies are present", () => {
    vi.mocked(agentDebugLog).mockClear();
    const response = NextResponse.next();
    clearLegacyAuthCookies(response, makeRequest(["sb-current-auth"]));
    expect(agentDebugLog).not.toHaveBeenCalled();
  });

  it("omits secure cookie flag on http requests", () => {
    const response = NextResponse.next();
    const setSpy = vi.spyOn(response.cookies, "set");
    clearLegacyAuthCookies(response, {
      cookies: {
        getAll: () => [{ name: "sb-old-auth", value: "v" }],
      },
      nextUrl: { protocol: "http:" },
    } as Pick<NextRequest, "cookies" | "nextUrl">);
    expect(setSpy.mock.calls[0]?.[2]).not.toHaveProperty("secure");
  });
});

describe("clearLegacyAuthCookiesInBrowser", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("no-ops when document is undefined", () => {
    expect(() => clearLegacyAuthCookiesInBrowser()).not.toThrow();
  });

  it("expires legacy cookies in browser staging", () => {
    const cookieSetter = vi.fn();
    let cookieValue = "sb-old-auth=1; sb-current=2";
    vi.stubGlobal("document", {
      get cookie() {
        return cookieValue;
      },
      set cookie(value: string) {
        cookieSetter(value);
        cookieValue = value;
      },
    });
    vi.stubGlobal("window", { location: { protocol: "https:" } });

    clearLegacyAuthCookiesInBrowser();

    expect(cookieSetter).toHaveBeenCalled();
    expect(cookieSetter.mock.calls[0]?.[0]).toContain("sb-old-auth=");
    expect(cookieSetter.mock.calls[0]?.[0]).toContain("Max-Age=0");
  });

  it("ignores empty cookie name segments", () => {
    vi.mocked(isStagingAuthEnvironment).mockReturnValue(true);
    const cookieSetter = vi.fn();
    vi.stubGlobal("window", { location: { protocol: "https:" } });
    vi.stubGlobal("document", {
      get cookie() {
        return "=orphan; sb-old-auth=1";
      },
      set cookie(value: string) {
        cookieSetter(value);
      },
    });
    clearLegacyAuthCookiesInBrowser();
    expect(cookieSetter).toHaveBeenCalledTimes(1);
  });

  it("no-ops in browser when not staging", () => {
    vi.mocked(isStagingAuthEnvironment).mockReturnValue(false);
    const cookieSetter = vi.fn();
    vi.stubGlobal("document", {
      get cookie() {
        return "sb-old-auth=1";
      },
      set cookie(value: string) {
        cookieSetter(value);
      },
    });
    clearLegacyAuthCookiesInBrowser();
    expect(cookieSetter).not.toHaveBeenCalled();
  });

  it("omits Secure on http pages", () => {
    vi.mocked(isStagingAuthEnvironment).mockReturnValue(true);
    const cookieSetter = vi.fn();
    let cookieValue = "sb-old-auth=1";
    vi.stubGlobal("document", {
      get cookie() {
        return cookieValue;
      },
      set cookie(value: string) {
        cookieSetter(value);
        cookieValue = value;
      },
    });
    vi.stubGlobal("window", { location: { protocol: "http:" } });
    clearLegacyAuthCookiesInBrowser();
    expect(cookieSetter.mock.calls[0]?.[0]).not.toContain("Secure");
  });

  it("clears cookies when window is undefined but document exists", () => {
    vi.mocked(isStagingAuthEnvironment).mockReturnValue(true);
    const cookieSetter = vi.fn();
    vi.stubGlobal("window", undefined);
    vi.stubGlobal("document", {
      get cookie() {
        return "sb-old-auth=1";
      },
      set cookie(value: string) {
        cookieSetter(value);
      },
    });
    clearLegacyAuthCookiesInBrowser();
    expect(cookieSetter).toHaveBeenCalled();
    expect(cookieSetter.mock.calls[0]?.[0]).not.toContain("Secure");
  });
});
