import { describe, expect, it } from "vitest";
import { formatAuthErrorMessage } from "./format-auth-error-message.js";

describe("formatAuthErrorMessage", () => {
  it("uses fallback when message is empty", () => {
    expect(formatAuthErrorMessage({}, "fallback")).toBe("fallback");
  });

  it("appends redirect URL hint for redirect errors", () => {
    expect(
      formatAuthErrorMessage(
        { message: "Invalid redirect URL" },
        "fallback",
        "http://localhost:3000"
      )
    ).toContain("http://localhost:3000/auth/callback");
  });

  it("maps expired OTP copy", () => {
    expect(
      formatAuthErrorMessage({ message: "otp_expired" }, "fallback")
    ).toContain("expired");
  });

  it("maps invalid OTP copy", () => {
    expect(
      formatAuthErrorMessage({ message: "invalid_otp" }, "fallback")
    ).toContain("invalid");
  });

  it("returns the original message for other auth errors", () => {
    expect(
      formatAuthErrorMessage({ message: "rate limit exceeded" }, "fallback")
    ).toBe("rate limit exceeded");
  });
});
