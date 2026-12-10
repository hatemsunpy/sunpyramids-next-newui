import { describe, expect, it } from "vitest";
import {
  canonicalEgyptToursCategoryPath,
  canonicalEgyptToursRoutePath,
} from "@/lib/egypt-tours";

const taxonomy = [
  { id: 17, slug: "nile-cruises", parent_id: null },
  { id: 19, slug: "deluxe-nile-cruise", parent_id: 17 },
  { id: 35, slug: "4-days-deluxe-cruise", parent_id: 19 },
  { id: 3, slug: "multi-days-tours", parent_id: null },
  { id: 48, slug: "easter-packages", parent_id: 3 },
  { id: 50, slug: "pyramids-tours", parent_id: 3 },
  { id: 73, slug: "middle-east-tours", parent_id: null },
  { id: 74, slug: "egypt-and-jordan-tour-packages", parent_id: 73 },
];

describe("canonicalEgyptToursCategoryPath and canonicalEgyptToursRoutePath", () => {
  it("nests direct children of nile-cruises from flat or mismatched parent routes", () => {
    const page = { id: 19, slug: "deluxe-nile-cruise", parent_id: 17 };
    expect(canonicalEgyptToursCategoryPath(page, taxonomy)).toBe(
      "/egypt-tours/nile-cruises/deluxe-nile-cruise",
    );
    expect(canonicalEgyptToursRoutePath(["deluxe-nile-cruise"], page, taxonomy)).toBe(
      "/egypt-tours/nile-cruises/deluxe-nile-cruise",
    );
    expect(canonicalEgyptToursRoutePath(["wrong-parent", "deluxe-nile-cruise"], page, taxonomy)).toBe(
      "/egypt-tours/nile-cruises/deluxe-nile-cruise",
    );
  });

  it("nests direct children of multi-days-tours", () => {
    const page = { id: 48, slug: "easter-packages", parent_id: 3 };
    expect(canonicalEgyptToursRoutePath(["easter-packages"], page, taxonomy)).toBe(
      "/egypt-tours/multi-days-tours/easter-packages",
    );
  });

  it("keeps dedicated 1-segment marketing pages flat while preserving nested multi-days category route", () => {
    expect(canonicalEgyptToursRoutePath(["pyramids-tours"], { slug: "pyramids-tours" }, taxonomy)).toBe(
      "/egypt-tours/pyramids-tours",
    );
    expect(
      canonicalEgyptToursRoutePath(
        ["multi-days-tours", "pyramids-tours"],
        { id: 50, slug: "pyramids-tours", parent_id: 3 },
        taxonomy,
      ),
    ).toBe("/egypt-tours/multi-days-tours/pyramids-tours");
  });

  it("routes multi-country root and children to top-level /middle-east-tours from legacy routes", () => {
    const parentPage = { id: 73, slug: "middle-east-tours", parent_id: null };
    expect(
      canonicalEgyptToursRoutePath(["middle-east-tours"], parentPage, taxonomy),
    ).toBe("/middle-east-tours");
    const page = { id: 74, slug: "egypt-and-jordan-tour-packages", parent_id: 73 };
    expect(
      canonicalEgyptToursRoutePath(["middle-east-tours", "egypt-and-jordan-tour-packages"], page, taxonomy),
    ).toBe("/middle-east-tours/egypt-and-jordan-tour-packages");
    expect(
      canonicalEgyptToursRoutePath(["egypt-and-jordan-tour-packages"], page, taxonomy),
    ).toBe("/middle-east-tours/egypt-and-jordan-tour-packages");
  });

  it("keeps one-day-tours paths untouched and skips redirect when taxonomy is empty", () => {
    expect(canonicalEgyptToursRoutePath(["one-day-tours", "cairo"], null, taxonomy)).toBe(
      "/egypt-tours/one-day-tours/cairo",
    );
    expect(
      canonicalEgyptToursRoutePath(["deluxe-nile-cruise"], { id: 19, slug: "deluxe-nile-cruise", parent_id: 17 }, []),
    ).toBeNull();
  });
});
