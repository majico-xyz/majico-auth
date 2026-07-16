import { describe, expect, it, vi } from "vitest";
import { logAuthSignIn, redactEmailForLog } from "./log-auth-sign-in.js";

describe("logAuthSignIn", () => {
  it("redacts email local part for logs", () => {
    expect(redactEmailForLog("julian.kleber@majico.xyz")).toBe(
      "ju***@majico.xyz"
    );
    expect(redactEmailForLog("invalid")).toBe("(invalid-email)");
  });

  it("logs on server without throwing", () => {
    const spy = vi.spyOn(console, "log").mockImplementation(() => {});
    logAuthSignIn("server:send-otp:ok", { email: redactEmailForLog("a@b.co") });
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });

  it("logs in the browser during development", () => {
    const spy = vi.spyOn(console, "log").mockImplementation(() => {});
    vi.stubEnv("NODE_ENV", "development");
    const originalWindow = globalThis.window;
    // @ts-expect-error test-only browser branch
    globalThis.window = {};
    logAuthSignIn("client:send-ok");
    expect(spy).toHaveBeenCalled();
    globalThis.window = originalWindow;
    vi.unstubAllEnvs();
    spy.mockRestore();
  });
});
