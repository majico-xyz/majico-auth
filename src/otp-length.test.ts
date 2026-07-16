import { describe, expect, it } from "vitest";
import {
  AUTH_OTP_LENGTH,
  isCompleteAuthOtpCode,
  normalizeAuthOtpCode,
} from "./otp-length.js";

describe("auth otp length", () => {
  it("expects 8 digits for Supabase email OTP", () => {
    expect(AUTH_OTP_LENGTH).toBe(8);
  });

  it("normalizes pasted codes with spaces", () => {
    expect(normalizeAuthOtpCode("12 34 56 78")).toBe("12345678");
  });

  it("rejects incomplete codes", () => {
    expect(isCompleteAuthOtpCode("1234567")).toBe(false);
    expect(isCompleteAuthOtpCode("12345678")).toBe(true);
  });
});
