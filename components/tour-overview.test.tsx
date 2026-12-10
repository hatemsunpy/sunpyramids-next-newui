import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { TourOverview } from "@/components/tour/TourOverview";
import type { Tour } from "@/types/api";

afterEach(cleanup);

function tourWithDestinations(destinations: Tour["destinations"]): Tour {
  return { destinations };
}

describe("tour overview quick facts", () => {
  it("counts only enabled, featured, non-global destinations to match Nuxt", () => {
    render(
      <TourOverview
        tour={tourWithDestinations([
          { id: 1, slug: "egypt", name: "Egypt", title: "Egypt", global: true, enabled: true, featured: true },
          { id: 2, slug: "cairo", name: "Cairo", title: "Cairo Highlights", global: false, enabled: true, featured: true },
          { id: 3, slug: "luxor", name: "Luxor", title: "Luxor Highlights", global: false, enabled: true, featured: true },
          { id: 4, slug: "giza", name: "Giza", title: "Giza Highlights", global: false, enabled: true, featured: true },
          { id: 5, slug: "aswan", name: "Aswan", title: "Aswan Highlights", global: false, enabled: true, featured: true },
          { id: 6, slug: "karnak", name: "Karnak", title: "Karnak Temple", global: false, enabled: true, featured: false },
          { id: 7, slug: "disabled-city", name: "Disabled", title: "Disabled City", global: false, enabled: false, featured: true },
        ])}
      />,
    );
    expect(screen.getByText("Cities")).toBeInTheDocument();
    expect(screen.getByText("4 Cities")).toBeInTheDocument();
    expect(screen.queryByText("Egypt")).not.toBeInTheDocument();
    expect(screen.queryByText("Cairo Highlights")).not.toBeInTheDocument();
  });

  it("uses singular City phrasing for a single counted destination even when a global destination exists", () => {
    render(
      <TourOverview
        tour={tourWithDestinations([
          { id: 1, slug: "egypt", name: "Egypt", title: "Egypt", global: true, enabled: true, featured: true },
          { id: 2, slug: "jordan", name: "Jordan", title: "Jordan", global: false, enabled: true, featured: true },
        ])}
      />,
    );
    expect(screen.getByText("1 City")).toBeInTheDocument();
  });

  it("omits the Cities fact when no enabled featured non-global destinations exist", () => {
    render(
      <TourOverview
        tour={tourWithDestinations([
          { id: 1, slug: "egypt", name: "Egypt", title: "Egypt", global: true, enabled: true, featured: true },
          { id: 2, slug: "karnak", name: "Karnak", title: "Karnak", global: false, enabled: true, featured: false },
        ])}
      />,
    );
    expect(screen.queryByText("Cities")).not.toBeInTheDocument();
  });
});