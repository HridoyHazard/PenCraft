import { describe, expect, it } from "vitest";
import { formatDate, getErrorMessage, getInitials, readingTime } from "./format";

describe("format utilities", () => {
  it("formats valid dates and ignores invalid ones", () => {
    expect(formatDate(new Date(2026, 11, 26))).toBe("December 26, 2026");
    expect(formatDate(new Date(2026, 11, 26), { short: true })).toBe("Dec 26, 2026");
    expect(formatDate("not-a-date")).toBe("");
  });

  it("estimates reading time with a one-minute minimum", () => {
    expect(readingTime("")).toBe(1);
    expect(readingTime("one two three")).toBe(1);
    expect(readingTime(Array.from({ length: 401 }, () => "word").join(" "))).toBe(3);
  });

  it("extracts readable API and network errors", () => {
    expect(getErrorMessage({ data: { message: "Email already used" } })).toBe(
      "Email already used"
    );
    expect(getErrorMessage({ status: "FETCH_ERROR", error: "Failed" })).toMatch(
      /Unable to reach the server/
    );
    expect(getErrorMessage(null, "Fallback")).toBe("Fallback");
  });

  it("builds initials from the first two name parts", () => {
    expect(getInitials("Ada Lovelace")).toBe("AL");
    expect(getInitials("  ")).toBe("P");
  });
});
