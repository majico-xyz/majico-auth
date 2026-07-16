import { describe, expect, it } from "vitest";
import { DEFAULT_POST_AUTH_PATH } from "./default-post-auth-path.js";

describe("DEFAULT_POST_AUTH_PATH", () => {
  it("points to studio, not the retired flow route", () => {
    expect(DEFAULT_POST_AUTH_PATH).toBe("/studio");
    expect(DEFAULT_POST_AUTH_PATH).not.toBe("/flow");
  });
});
