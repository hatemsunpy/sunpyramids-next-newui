import { describe, expect, it } from "vitest";
import { buildLlmsTxt } from "@/lib/llms";
import type { SitemapCatalog } from "@/lib/sitemap/types";
import type { TripTaxonomy } from "@/types/api";

const taxonomy: TripTaxonomy = {
  allCategories: [
    { id: 13, slug: "one-day-tours", title: "One Day Tours", parent_id: 1 },
    { id: 3, slug: "multi-days-tours", title: "Multi-Day Tours", parent_id: null },
    { id: 8, slug: "egypt-classic-tours", title: "Egypt Classic Tours", parent_id: 3 },
    { id: 17, slug: "nile-cruises", title: "Nile Cruises", parent_id: null },
    { id: 19, slug: "deluxe-nile-cruise", title: "Deluxe Nile Cruises", parent_id: 17 },
    { id: 21, slug: "dahabiyat", title: "Dahabiyat", parent_id: 17, enabled: false },
    { id: 23, slug: "shore-excursions", title: "Shore Excursions", parent_id: 1 },
    { id: 73, slug: "middle-east-tours", title: "Multi-Country", parent_id: null },
    { id: 74, slug: "egypt-and-jordan-tour-packages", title: "Egypt & Jordan", parent_id: 73 },
  ],
  rootCategories: [],
  childCategories: [],
  destinations: [
    { id: 1, slug: "cairo", title: "Cairo" },
    { id: 2, slug: "hidden-city", title: "Hidden City", enabled: false },
  ],
  counts: {},
  available: true,
};

const catalog: SitemapCatalog = {
  pages: [
    { loc: "https://sunpyramidstours.com/about-us", locales: ["en", "fr"], images: [] },
    { loc: "https://sunpyramidstours.com/faqs", locales: ["en", "fr"], images: [] },
  ],
  posts: [{ loc: "https://sunpyramidstours.com/blog/test", locales: ["en"], images: [] }],
  events: [],
  travelGuide: [],
  taxonomies: [
    { loc: "https://sunpyramidstours.com/middle-east-tours", locales: ["en", "fr"], images: [] },
    { loc: "https://sunpyramidstours.com/middle-east-tours/egypt-and-jordan-tour-packages", locales: ["en", "fr"], images: [] },
    { loc: "https://sunpyramidstours.com/egypt-tours/nile-cruises/deluxe-nile-cruise", locales: ["en", "fr"], images: [] },
    { loc: "https://sunpyramidstours.com/egypt-tours/multi-days-tours/egypt-classic-tours", locales: ["en", "fr"], images: [] },
    { loc: "https://sunpyramidstours.com/egypt-tours/one-day-tours/cairo", locales: ["en", "fr"], images: [] },
  ],
  tourChunks: [
    [{ loc: "https://sunpyramidstours.com/tour/sample-tour", locales: ["en", "fr"], images: [] }],
  ],
};

describe("buildLlmsTxt", () => {
  it("builds spec-compliant markdown using canonical dynamic routes without hardcoded prices", () => {
    const txt = buildLlmsTxt({
      catalog,
      taxonomy,
      settings: {
        siteTitle: "Sun Pyramids Tours",
        notificationEmails: ["info@sunpyramidstours.com"],
        socialLinks: [],
        locationUrl: null,
      },
    });

    const lines = txt.split("\n");
    expect(lines[0]).toBe("# Sun Pyramids Tours");
    expect(lines[2].startsWith("> ")).toBe(true);
    expect(lines[2].length).toBeLessThan(200);

    expect(txt).toContain("https://sunpyramidstours.com/middle-east-tours)");
    expect(txt).toContain("https://sunpyramidstours.com/middle-east-tours/egypt-and-jordan-tour-packages)");
    expect(txt).toContain("https://sunpyramidstours.com/egypt-tours/nile-cruises/deluxe-nile-cruise)");
    expect(txt).toContain("https://sunpyramidstours.com/egypt-tours/multi-days-tours/egypt-classic-tours)");
    expect(txt).toContain("https://sunpyramidstours.com/egypt-tours/one-day-tours/cairo)");
    expect(txt).toContain("https://sunpyramidstours.com/sitemap.xml)");
    expect(txt).toContain("/sitemap-tours-1.xml");

    expect(txt).not.toContain("dahabiyat");
    expect(txt).not.toContain("hidden-city");
    expect(txt).not.toMatch(/\$\d+/);
  });
});
