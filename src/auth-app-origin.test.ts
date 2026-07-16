import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildAuthCallbackUrl,
  resolveAuthBaseUrlForRequest,
} from "./auth-app-origin.js";

describe("resolveAuthBaseUrlForRequest", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("uses Host header on loopback when request.url is localhost", () => {
    vi.stubEnv("MAJICO_PUBLIC_URL", "https://majico.d3bu7.com");
    const request = new Request(
      "http://localhost:3000/auth/callback?next=%2F",
      { headers: { host: "127.0.0.1:3001" } }
    );
    expect(resolveAuthBaseUrlForRequest(request)).toBe("http://127.0.0.1:3001");
  });

  it("uses x-forwarded-host behind reverse proxy", () => {
    vi.stubEnv("MAJICO_PUBLIC_URL", "http://localhost:3000");
    const request = new Request("http://0.0.0.0:3000/auth/callback", {
      headers: {
        "x-forwarded-host": "majico.d3bu7.com",
        "x-forwarded-proto": "https",
      },
    });
    expect(resolveAuthBaseUrlForRequest(request)).toBe(
      "https://majico.d3bu7.com"
    );
  });

  it("uses request host for deployed staging origin", () => {
    vi.stubEnv("MAJICO_PUBLIC_URL", "https://majico.d3bu7.com");
    const request = new Request("https://majico.d3bu7.com/auth/callback");
    expect(resolveAuthBaseUrlForRequest(request)).toBe(
      "https://majico.d3bu7.com"
    );
  });

  it("falls back to request origin when env is unset on loopback", () => {
    vi.stubEnv("MAJICO_PUBLIC_URL", "");
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "");
    const request = new Request("http://localhost:3456/auth/callback", {
      headers: { host: "localhost:3456" },
    });
    expect(resolveAuthBaseUrlForRequest(request)).toBe("http://localhost:3456");
  });
});

describe("buildAuthCallbackUrl", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("returns undefined when window is undefined", () => {
    expect(buildAuthCallbackUrl("/flow")).toBeUndefined();
  });

  it("uses loopback origin on localhost browser even when env is staging", () => {
    vi.stubEnv("MAJICO_PUBLIC_URL", "https://majico.d3bu7.com");
    vi.stubGlobal("window", {
      location: {
        hostname: "localhost",
        origin: "http://localhost:3001",
      },
    });
    expect(buildAuthCallbackUrl("/flow")).toBe(
      "http://localhost:3001/auth/callback?next=%2Fflow"
    );
  });

  it("preserves 127.0.0.1 host from the browser tab", () => {
    vi.stubEnv("MAJICO_PUBLIC_URL", "http://localhost:3000");
    vi.stubGlobal("window", {
      location: {
        hostname: "127.0.0.1",
        origin: "http://127.0.0.1:3001",
      },
    });
    expect(buildAuthCallbackUrl("/studio")).toBe(
      "http://127.0.0.1:3001/auth/callback?next=%2Fstudio"
    );
  });

  it("uses env origin for deployed staging host", () => {
    vi.stubEnv("MAJICO_PUBLIC_URL", "https://majico.d3bu7.com");
    vi.stubGlobal("window", {
      location: {
        hostname: "majico.d3bu7.com",
        origin: "https://majico.d3bu7.com",
      },
    });
    expect(buildAuthCallbackUrl("/flow")).toBe(
      "https://majico.d3bu7.com/auth/callback?next=%2Fflow"
    );
  });

  it("uses env origin for production host", () => {
    vi.stubEnv("MAJICO_PUBLIC_URL", "https://majico.xyz");
    vi.stubGlobal("window", {
      location: {
        hostname: "majico.xyz",
        origin: "https://majico.xyz",
      },
    });
    expect(buildAuthCallbackUrl("/canvas")).toBe(
      "https://majico.xyz/auth/callback?next=%2Fcanvas"
    );
  });

  it("returns undefined when browser origin is empty on loopback", () => {
    vi.stubEnv("MAJICO_PUBLIC_URL", "");
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "");
    vi.stubGlobal("window", {
      location: {
        hostname: "localhost",
        origin: "",
      },
    });
    expect(buildAuthCallbackUrl("/flow")).toBeUndefined();
  });
});
