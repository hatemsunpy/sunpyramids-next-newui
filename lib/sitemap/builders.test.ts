import { describe, expect, it } from "vitest";
import { buildSitemapCatalog, catalogGroups, pageSitemapRecords } from "@/lib/sitemap/builders";
import type { SitemapDataset } from "@/lib/sitemap/types";

const dataset: SitemapDataset = {
  pages: [{ key: "home" }],
  tours: Array.from({ length: 6 }, (_, index) => ({ slug: `tour-${index + 1}` })),
  blogs: [{ slug: "post-example" }],
  events: [{ id: 70, slug: "event-example" }],
  categories: [
    { id: 10, slug: "category-example" },
    { id: 17, slug: "nile-cruises", parent_id: null, link: "https://sunpyramidstours.com/egypt-tours/nile-cruises" },
    { id: 19, slug: "deluxe-nile-cruise", parent_id: 17, link: "https://sunpyramidstours.com/egypt-tours/deluxe-nile-cruise" },
    { id: 3, slug: "multi-days-tours", parent_id: null, link: "https://sunpyramidstours.com/egypt-tours/multi-days-tours" },
    { id: 48, slug: "easter-packages", parent_id: 3, link: "https://sunpyramidstours.com/egypt-tours/easter-packages" },
    { id: 73, slug: "middle-east-tours", parent_id: null, link: "https://sunpyramidstours.com/egypt-tours/middle-east-tours" },
    { id: 74, slug: "egypt-and-jordan-tour-packages", parent_id: 73, link: "https://sunpyramidstours.com/egypt-tours/egypt-and-jordan-tour-packages" },
  ],
  destinations: [{ slug: "destination-example" }],
  blogCategories: [
    { id: 1, slug: "guide-parent", parent_id: null },
    { id: 2, slug: "guide-child", parent_id: 1 },
  ],
};

describe("sitemap index grouping", () => {
  it("keeps every non-tour family in pages or posts and splits tours into three files", () => {
    const catalog = buildSitemapCatalog(dataset);
    const groups = catalogGroups(catalog);

    expect(groups.map(({ route }) => route)).toEqual([
      "/sitemap-pages.xml",
      "/sitemap-posts.xml",
      "/sitemap-tours-1.xml",
      "/sitemap-tours-2.xml",
      "/sitemap-tours-3.xml",
    ]);
    expect(pageSitemapRecords(catalog).map(({ loc }) => new URL(loc).pathname)).toEqual([
      "/",
      "/egypt-tours/category-example",
      "/middle-east-tours",
      "/middle-east-tours/egypt-and-jordan-tour-packages",
      "/egypt-tours/multi-days-tours",
      "/egypt-tours/multi-days-tours/easter-packages",
      "/egypt-tours/nile-cruises",
      "/egypt-tours/nile-cruises/deluxe-nile-cruise",
      "/egypt-tours/one-day-tours/destination-example",
      "/egypt-travel-guide/guide-parent",
      "/egypt-travel-guide/guide-parent/guide-child",
      "/event/event-example",
    ].sort((a, b) => a.localeCompare(b)));
    expect(catalog.posts.map(({ loc }) => new URL(loc).pathname)).toEqual(["/blog/post-example"]);
    expect(catalog.tourChunks.map((chunk) => chunk.length)).toEqual([2, 2, 2]);
  });
});
