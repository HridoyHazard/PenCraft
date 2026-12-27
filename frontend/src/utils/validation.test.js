import { describe, expect, it } from "vitest";
import {
  validateEmail,
  validateImageFile,
  validatePassword,
} from "./validation";

describe("client validation", () => {
  it("validates email shapes", () => {
    expect(validateEmail("reader@example.com")).toBe(true);
    expect(validateEmail("not-an-email")).toBe(false);
  });

  it("enforces password length, byte limit, and character mix", () => {
    expect(validatePassword("")).toMatch(/at least 8/);
    expect(validatePassword("onlyletters")).toMatch(/letter and one number/);
    expect(validatePassword("a1".repeat(40))).toMatch(/72 bytes/);
    expect(validatePassword("gardennotes24")).toBe("");
  });

  it("accepts only supported image files up to 5 MB", () => {
    expect(validateImageFile({ type: "image/webp", size: 1024 })).toBe("");
    expect(validateImageFile({ type: "image/svg+xml", size: 1024 })).toMatch(
      /JPG, PNG, or WebP/
    );
    expect(validateImageFile({ type: "image/png", size: 6 * 1024 * 1024 })).toMatch(
      /5 MB/
    );
    expect(validateImageFile(null)).toMatch(/choose an image/);
  });
});
