import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  canSendOtpNow,
  getOtpCooldownSecondsRemaining,
  getOtpSendsThisHour,
  normalizeOtpEmail,
  OTP_MAX_PER_HOUR,
  OTP_MIN_INTERVAL_SEC,
  recordOtpSend,
} from "./otp-resend-limits.js";

function installSessionStorageMock(): void {
  const store: Record<string, string> = {};
  const mock = {
    getItem: (k: string) => (k in store ? store[k]! : null),
    setItem: (k: string, v: string) => {
      store[k] = v;
    },
    removeItem: (k: string) => {
      delete store[k];
    },
    clear: () => {
      for (const k of Object.keys(store)) delete store[k];
    },
    get length() {
      return Object.keys(store).length;
    },
    key: (i: number) => Object.keys(store)[i] ?? null,
  };
  vi.stubGlobal("sessionStorage", mock);
}

describe("otp-resend-limits", () => {
  const email = "User@Example.com";

  beforeEach(() => {
    installSessionStorageMock();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-29T12:00:00.000Z"));
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("normalizes email for storage key", () => {
    recordOtpSend("  A@B.C  ");
    expect(sessionStorage.length).toBe(1);
    expect(sessionStorage.getItem("majico_otp_send_ts:a@b.c")).toBeTruthy();
  });

  it("allows first send and blocks within min interval", () => {
    expect(canSendOtpNow(email).ok).toBe(true);
    recordOtpSend(email);
    expect(canSendOtpNow(email).ok).toBe(false);
    expect(getOtpCooldownSecondsRemaining(email)).toBeGreaterThan(0);
    vi.advanceTimersByTime((OTP_MIN_INTERVAL_SEC - 1) * 1000);
    expect(canSendOtpNow(email).ok).toBe(false);
    vi.advanceTimersByTime(2000);
    expect(canSendOtpNow(email).ok).toBe(true);
  });

  it("caps sends per hour", () => {
    for (let i = 0; i < OTP_MAX_PER_HOUR; i++) {
      expect(canSendOtpNow(email).ok).toBe(true);
      recordOtpSend(email);
      vi.advanceTimersByTime(OTP_MIN_INTERVAL_SEC * 1000);
    }
    const blocked = canSendOtpNow(email);
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) {
      expect(blocked.retryAfterSec).toBeGreaterThan(0);
    }
    expect(getOtpSendsThisHour(email)).toBe(OTP_MAX_PER_HOUR);
  });

  it("prunes sends older than one hour", () => {
    recordOtpSend(email);
    vi.advanceTimersByTime(OTP_MIN_INTERVAL_SEC * 1000);
    for (let i = 0; i < OTP_MAX_PER_HOUR - 1; i++) {
      recordOtpSend(email);
      vi.advanceTimersByTime(OTP_MIN_INTERVAL_SEC * 1000);
    }
    expect(getOtpSendsThisHour(email)).toBe(OTP_MAX_PER_HOUR);
    vi.advanceTimersByTime(60 * 60 * 1000 + 1000);
    expect(getOtpSendsThisHour(email)).toBe(0);
    expect(canSendOtpNow(email).ok).toBe(true);
  });

  it("returns zero cooldown for emails with no send history", () => {
    expect(getOtpCooldownSecondsRemaining("fresh@example.com")).toBe(0);
    expect(getOtpSendsThisHour("fresh@example.com")).toBe(0);
  });

  it("reports cooldown seconds after a send", () => {
    recordOtpSend(email);
    expect(getOtpCooldownSecondsRemaining(email)).toBeGreaterThan(0);
    vi.advanceTimersByTime(OTP_MIN_INTERVAL_SEC * 1000);
    expect(getOtpCooldownSecondsRemaining(email)).toBe(0);
  });

  it("allows sends when sessionStorage is unavailable", () => {
    vi.unstubAllGlobals();
    vi.stubGlobal("sessionStorage", undefined);
    expect(canSendOtpNow(email).ok).toBe(true);
    expect(() => recordOtpSend(email)).not.toThrow();
    expect(getOtpSendsThisHour(email)).toBe(0);
  });

  it("treats corrupt sessionStorage JSON as empty", () => {
    const store: Record<string, string> = {
      "majico_otp_send_ts:user@example.com": "{bad json",
    };
    vi.stubGlobal("sessionStorage", {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => {
        store[k] = v;
      },
      removeItem: (k: string) => {
        delete store[k];
      },
      clear: () => {
        for (const key of Object.keys(store)) delete store[key];
      },
    });
    expect(canSendOtpNow(email).ok).toBe(true);
  });

  it("treats non-array sessionStorage payloads as empty", () => {
    const store: Record<string, string> = {
      "majico_otp_send_ts:user@example.com": JSON.stringify({ bad: true }),
    };
    vi.stubGlobal("sessionStorage", {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => {
        store[k] = v;
      },
      removeItem: (k: string) => {
        delete store[k];
      },
      clear: () => {},
    });
    expect(canSendOtpNow(email).ok).toBe(true);
  });

  it("ignores non-number timestamps in storage", () => {
    const store: Record<string, string> = {
      "majico_otp_send_ts:user@example.com": JSON.stringify([
        Date.now(),
        "bad",
      ]),
    };
    vi.stubGlobal("sessionStorage", {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => {
        store[k] = v;
      },
      removeItem: (k: string) => {
        delete store[k];
      },
      clear: () => {},
    });
    expect(getOtpSendsThisHour(email)).toBe(1);
  });

  it("ignores sessionStorage write failures", () => {
    vi.stubGlobal("sessionStorage", {
      getItem: () => null,
      setItem: () => {
        throw new Error("quota");
      },
      removeItem: () => {},
      clear: () => {},
    });
    expect(() => recordOtpSend(email)).not.toThrow();
  });
});
