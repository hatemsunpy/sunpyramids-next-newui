import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TourHighlights, hasMeaningfulHighlightsHtml } from "@/components/tour/TourHighlights";
import { TourHighlightsDestinations } from "@/components/tour/TourHighlightsDestinations";
import { TourPage } from "@/components/TourPage";
import type { Tour, TripTaxonomy } from "@/types/api";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/tour/egypt-highlights-tour",
  useSearchParams: () => new URLSearchParams(),
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const banner = "https://sunpyramidstours.com/images/destination/banner.jpg";
const phoneBanner = "https://sunpyramidstours.com/images/destination/phone-banner.jpg";
const featuredImage = "https://sunpyramidstours.com/images/destination/featured.jpg";
const galleryImage = "https://sunpyramidstours.com/images/gallery/first.jpg";

function highlightsTour(fields: Record<string, unknown> = {}): Tour {
  return {
    title: "Egypt Highlights Tour",
    destinations: [
      { id: 7, slug: "luxor-highlights", title: "Luxor Highlights", enabled: true, featured: true, ...fields },
      { id: 8, parent_id: 7, slug: "karnak-temple", title: "Karnak Temple", enabled: true, featured: false },
    ],
  };
}

describe("tour highlight destinations", () => {
  it("renders highlights prose, map button, and attractions without destination image tiles", () => {
    const tour: Tour = {
      ...highlightsTour({ banner, phone_banner: phoneBanner, featured_image: featuredImage, gallery: [galleryImage] }),
      highlights: "<p>See the desert at sunset.</p>",
    };
    const { container } = render(<TourHighlights tour={tour} locale="en" />);

    expect(screen.getByText("See the desert at sunset.")).toBeVisible();
    expect(screen.getByRole("button", { name: /Explore all destinations \(1\)/ })).toBeVisible();
    expect(screen.getByText("Luxor Highlights Attractions")).toBeVisible();
    expect(screen.getByText("Karnak Temple")).toBeVisible();

    expect(container.querySelectorAll(".tour-destination-story-item")).toHaveLength(0);
    expect(container.querySelectorAll(".tour-destination-story-media")).toHaveLength(0);
    expect(container.querySelectorAll("img")).toHaveLength(0);
    expect(screen.queryByText("Key Destination")).toBeNull();
  });

  it("opens the destinations modal when clicking Explore all destinations", () => {
    const tour = highlightsTour({ featured_image: featuredImage });
    render(<TourHighlights tour={tour} locale="en" />);

    fireEvent.click(screen.getByRole("button", { name: /Explore all destinations/ }));

    expect(screen.getByRole("dialog", { name: "View Destinations" })).toBeVisible();
  });

  it("renders nothing when there are no enabled non-global destinations", () => {
    const { container } = render(
      <TourHighlightsDestinations
        tour={{
          destinations: [
            { id: 1, slug: "disabled", title: "Disabled", enabled: false, featured: true },
            { id: 2, slug: "global", title: "Global", enabled: true, featured: true, global: true },
          ],
        }}
        locale="en"
      />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it.each(["<p>.</p>", "<p>&nbsp;</p>", "   ... —  ", "<ul><li></li></ul>", null, undefined])(
    "hides empty or punctuation-only highlights (%j) when no non-global destinations exist",
    (placeholder) => {
      const tour: Tour = {
        title: "Christmas Tour",
        highlights: placeholder as string,
        destinations: [{ id: 3, slug: "egypt", title: "Egypt", enabled: true, featured: false, global: true }],
      };
      const { container } = render(<TourHighlights tour={tour} locale="en" />);
      expect(container).toBeEmptyDOMElement();
    },
  );

  it("hides placeholder highlights prose while keeping non-global destinations", () => {
    const tour: Tour = {
      ...highlightsTour({ featured_image: featuredImage }),
      highlights: "<p>.</p>",
    };
    const { container } = render(<TourHighlights tour={tour} locale="en" />);

    expect(container.querySelector(".tour-highlight-story")).toBeNull();
    expect(screen.getByRole("button", { name: /Explore all destinations/ })).toBeVisible();
  });

  it("omits the Highlights section and nav link on TourPage for placeholder highlights with global-only destinations", () => {
    vi.stubGlobal("ResizeObserver", class {
      observe() {}
      unobserve() {}
      disconnect() {}
    });
    const tour: Tour = {
      id: 616,
      slug: "celebrate-the-christmas-watching-the-wonders-of-egypt-in-8-days",
      title: "Celebrate the Christmas Watching the Wonders of Egypt in 8 days",
      highlights: "<p>.</p>",
      destinations: [{ id: 3, slug: "egypt", title: "Egypt", enabled: true, featured: false, global: true }],
      days: [{ id: 1, title: "Day 1: Arrival Cairo", description: "<p>Welcome</p>" }],
    };
    const taxonomy: TripTaxonomy = {
      allCategories: [],
      rootCategories: [],
      childCategories: [],
      destinations: [],
      counts: {},
    };
    const { container } = render(
      <TourPage tour={tour} locale="en" taxonomy={taxonomy} />,
    );

    expect(container.querySelector("#highlights")).toBeNull();
    expect(screen.queryByRole("link", { name: "Highlights" })).toBeNull();
  });

  it("preserves meaningful non-Latin highlights text", () => {
    expect(hasMeaningfulHighlightsHtml("<p>游览吉萨金字塔</p>")).toBe(true);
    expect(hasMeaningfulHighlightsHtml("<p>أهرامات الجيزة</p>")).toBe(true);
    expect(hasMeaningfulHighlightsHtml("<p>&#160;.&nbsp;</p>")).toBe(false);
  });
});
