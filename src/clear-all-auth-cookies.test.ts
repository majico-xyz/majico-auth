import { describe, expect, it, vi } from "vitest";
import { NextRequest, NextResponse } from "next/server";
import { clearAllSupabaseAuthCookies } from "./clear-all-auth-cookies.js";

function makeRequest(
  cookies: Array<{ name: string; value: string }>,
  protocol = "https:"
) {
  return {
    cookies: {
      getAll: () => cookies,
    },
    nextUrl: { protocol },
  } as Pick<NextRequest, "cookies" | "nextUrl">;
}

describe("clearAllSupabaseAuthCookies", () => {
  it("clears only sb-* cookies", () => {
    const response = NextResponse.next();
    const setSpy = vi.spyOn(response.cookies, "set");

    const cleared = clearAllSupabaseAuthCookies(
      response,
      makeRequest([
        { name: "sb-access-token", value: "a" },
        { name: "other", value: "b" },
        { name: "sb-refresh-token", value: "c" },
      ])
    );

    expect(cleared).toEqual(["sb-access-token", "sb-refresh-token"]);
    expect(setSpy).toHaveBeenCalledTimes(2);
    expect(setSpy.mock.calls[0]?.[2]).toMatchObject({
      maxAge: 0,
      secure: true,
    });
  });

  it("omits secure flag on http", () => {
    const response = NextResponse.next();
    const setSpy = vi.spyOn(response.cookies, "set");

    clearAllSupabaseAuthCookies(
      response,
      makeRequest([{ name: "sb-test", value: "x" }], "http:")
    );

    expect(setSpy.mock.calls[0]?.[2]).toMatchObject({ maxAge: 0 });
    expect(setSpy.mock.calls[0]?.[2]).not.toHaveProperty("secure");
  });
});
