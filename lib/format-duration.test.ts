import { describe, expect, it } from "vitest";
import { formatTourDuration } from "@/lib/format-duration";

describe("formatTourDuration", () => {
  it("normalizes slash and backslash separators consistently", () => {
    expect(formatTourDuration("4 Nights/5 Days")).toBe("4 Nights / 5 Days");
    expect(formatTourDuration("4 Nights/ 5 Days")).toBe("4 Nights / 5 Days");
    expect(formatTourDuration("4 Days \\ 3 nights")).toBe("4 Days / 3 Nights");
    expect(formatTourDuration("3 Nights/4 Days")).toBe("3 Nights / 4 Days");
  });

  it("fixes singular/plural and casing for English days, nights, and hours", () => {
    expect(formatTourDuration("8 Days / 7 Night")).toBe("8 Days / 7 Nights");
    expect(formatTourDuration("4 Days / 3 Night")).toBe("4 Days / 3 Nights");
    expect(formatTourDuration("2 Days / 1 Night")).toBe("2 Days / 1 Night");
    expect(formatTourDuration("5 hour")).toBe("5 Hours");
    expect(formatTourDuration("1 hours")).toBe("1 Hour");
    expect(formatTourDuration("8 hours")).toBe("8 Hours");
    expect(formatTourDuration("4 days")).toBe("4 Days");
    expect(formatTourDuration("1 days")).toBe("1 Day");
    expect(formatTourDuration("About 8 Hours")).toBe("About 8 Hours");
    expect(formatTourDuration("Up to 4 Hours")).toBe("Up to 4 Hours");
  });

  it("leaves bare numeric values unguessed and keeps non-English labels intact", () => {
    expect(formatTourDuration("8")).toBe("8");
    expect(formatTourDuration("12")).toBe("12");
    expect(formatTourDuration("4 Nuits/5 Jours")).toBe("4 Nuits / 5 Jours");
    expect(formatTourDuration("5 Tage")).toBe("5 Tage");
    expect(formatTourDuration("5天")).toBe("5天");
  });

  it("falls back to duration_in_days when duration text is absent", () => {
    expect(formatTourDuration(undefined, 5)).toBe("5 Days");
    expect(formatTourDuration("", 1)).toBe("1 Day");
    expect(formatTourDuration(null, null)).toBe("");
  });
});
