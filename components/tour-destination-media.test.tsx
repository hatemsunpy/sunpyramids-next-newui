import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TourHighlights } from "@/components/tour/TourHighlights";
import { TourHighlightsDestinations } from "@/components/tour/TourHighlightsDestinations";
import type { Tour } from "@/types/api";

afterEach(cleanup);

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
});
