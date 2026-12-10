import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { TourBreadcrumb } from "@/components/tour/TourBreadcrumb";
import type { Tour, TripTaxonomy } from "@/types/api";

afterEach(() => {
  cleanup();
});

const taxonomy: TripTaxonomy = {
  allCategories: [
    { id: 17, title: "Nile Cruises", slug: "nile-cruises", parent_id: null },
    { id: 19, title: "Deluxe Nile Cruise", slug: "deluxe-nile-cruise", parent_id: 17 },
    { id: 73, title: "Multi-Country", slug: "middle-east-tours", parent_id: null },
    { id: 74, title: "Egypt & Jordan", slug: "egypt-and-jordan-tour-packages", parent_id: 73 },
  ],
  rootCategories: [],
  childCategories: [],
  destinations: [],
  counts: {},
};

describe("TourBreadcrumb canonical category links", () => {
  it("links nile-cruises children to the nested Nuxt path across locales", () => {
    const tour: Tour = { categories: [{ id: 19, title: "Deluxe Nile Cruise", slug: "deluxe-nile-cruise" }] };

    render(<TourBreadcrumb title="Oberoi Zahra" locale="en" tour={tour} taxonomy={taxonomy} />);
    expect(screen.getByRole("link", { name: "Deluxe Nile Cruise" })).toHaveAttribute(
      "href",
      "/egypt-tours/nile-cruises/deluxe-nile-cruise",
    );
    expect(screen.getByRole("link", { name: "Back to Deluxe Nile Cruise" })).toHaveAttribute(
      "href",
      "/egypt-tours/nile-cruises/deluxe-nile-cruise",
    );

    cleanup();
    render(<TourBreadcrumb title="Oberoi Zahra" locale="fr" tour={tour} taxonomy={taxonomy} />);
    expect(screen.getByRole("link", { name: "Deluxe Nile Cruise" })).toHaveAttribute(
      "href",
      "/fr/egypt-tours/nile-cruises/deluxe-nile-cruise",
    );
  });

  it("nests multi-country child links under middle-east-tours", () => {
    const tour: Tour = {
      categories: [{ id: 74, title: "Egypt & Jordan", slug: "egypt-and-jordan-tour-packages" }],
    };

    render(<TourBreadcrumb title="Cairo & Petra" locale="en" tour={tour} taxonomy={taxonomy} />);
    expect(screen.getByRole("link", { name: "Egypt & Jordan" })).toHaveAttribute(
      "href",
      "/middle-east-tours/egypt-and-jordan-tour-packages",
    );
  });
});
