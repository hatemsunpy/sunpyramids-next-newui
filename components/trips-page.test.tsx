import { afterEach, describe, expect, it, vi } from "vitest";
import { createElement, type ReactNode } from "react";
import { renderToReadableStream } from "react-dom/server";
import { screen } from "@testing-library/react";
import { TripsPage } from "@/components/TripsPage";
import type { ApiPage, Locale, Tour, TripTaxonomy } from "@/types/api";

// Phase 2 pagination tests: /trips pagination links must preserve the active
// days constraint. Verifies the actual hrefs rendered for page navigation.

const taxonomy: TripTaxonomy = {
  allCategories: [
    { id: 1, name: "Day Tour", title: "Day Tour", slug: "day-tour" },
    { id: 17, name: "Nile Cruises", title: "Nile Cruises", slug: "nile-cruises" },
  ],
  rootCategories: [
    { id: 1, name: "Day Tour", title: "Day Tour", slug: "day-tour" },
    { id: 17, name: "Nile Cruises", title: "Nile Cruises", slug: "nile-cruises" },
  ],
  childCategories: [],
  destinations: [
    { id: 13, title: "Aswan Tours", slug: "aswan" },
  ],
  counts: {},
  available: true,
};

const page: ApiPage = { title: "Egypt Tours" };
const tours: Tour[] = [
  { id: 1, title: "Cairo Day Tour", slug: "cairo-day-tour" },
  { id: 2, title: "Luxor Day Tour", slug: "luxor-day-tour" },
];
const meta = { from: 1, to: 24, total: 48, lastPage: 2 };

vi.mock("next/link", () => ({
  default: (props: { href: string; children: React.ReactNode } & Record<string, unknown>) =>
    createElement("a", { ...props, href: props.href }, props.children),
}));

afterEach(() => {
  document.body.innerHTML = "";
});

// Stream the real server tree so the async banner resolves before inspecting links.
async function renderPage(element: ReactNode) {
  const stream = await renderToReadableStream(element);
  await stream.allReady;
  document.body.innerHTML = await new Response(stream).text();
}

function page2Href() {
  const next = screen.getByRole("link", { name: /next/i });
  return next.getAttribute("href") ?? "";
}

describe("TripsPage pagination — days propagation", () => {
  it("renders a wishlist button for every trips result card", async () => {
    await renderPage(
      <TripsPage page={page} tours={tours} taxonomy={taxonomy} locale="en" active={{ page: 1 }} meta={meta} />,
    );
    expect(screen.getAllByRole("button", { name: "Add to wishlist" })).toHaveLength(tours.length);
  });

  it("days=5 → page 2 preserves days=5", async () => {
    await renderPage(
      <TripsPage page={page} tours={tours} taxonomy={taxonomy} locale="en" active={{ days: 5, page: 1 }} meta={meta} />,
    );
    const href = page2Href();
    expect(href).toContain("days=5");
    expect(href).toContain("page=2");
  });

  it("days=5 + destination → page 2 preserves both", async () => {
    await renderPage(
      <TripsPage
        page={page}
        tours={tours}
        taxonomy={taxonomy}
        locale="en"
        active={{ days: 5, destination: "aswan", page: 1 }}
        meta={meta}
      />,
    );
    const href = page2Href();
    expect(href).toContain("days=5");
    expect(href).toContain("destination=aswan");
    expect(href).toContain("page=2");
  });

  it("days=5 + main + destination → page 2 preserves all", async () => {
    await renderPage(
      <TripsPage
        page={page}
        tours={tours}
        taxonomy={taxonomy}
        locale="en"
        active={{ days: 5, main: "nile-cruises", destination: "aswan", page: 1 }}
        meta={meta}
      />,
    );
    const href = page2Href();
    expect(href).toContain("days=5");
    expect(href).toContain("main=nile-cruises");
    expect(href).toContain("destination=aswan");
    expect(href).toContain("page=2");
  });

  it("no days → pagination unchanged (no days param generated)", async () => {
    await renderPage(
      <TripsPage page={page} tours={tours} taxonomy={taxonomy} locale="en" active={{ page: 1 }} meta={meta} />,
    );
    expect(page2Href()).not.toContain("days=");
  });

  it("uses All Tours in breadcrumb and results heading even for non-Egypt filters, and localizes in FR", async () => {
    await renderPage(
      <TripsPage
        page={{ title: "Tours Search Results" }}
        tours={tours}
        taxonomy={taxonomy}
        locale="en"
        active={{ destination: "jordan", page: 1 }}
        meta={meta}
      />,
    );
    const nav = screen.getByRole("navigation", { name: "Breadcrumbs" });
    expect(nav.textContent).toContain("All Tours");
    expect(nav.textContent).not.toContain("Egypt Tours");
    expect(screen.getByRole("heading", { level: 2, name: "All Tours" })).toBeInTheDocument();

    document.body.innerHTML = "";
    await renderPage(
      <TripsPage
        page={{ title: "Résultats de recherche" }}
        tours={tours}
        taxonomy={taxonomy}
        locale="fr"
        active={{ page: 1 }}
        meta={meta}
      />,
    );
    const frNav = screen.getByRole("navigation", { name: "Fil d’Ariane" });
    expect(frNav.textContent).toContain("Tous les circuits");
    expect(screen.getByRole("heading", { level: 2, name: "Tous les circuits" })).toBeInTheDocument();
  });

  it("existing filters without days → pagination preserves title as before (regression)", async () => {
    await renderPage(
      <TripsPage
        page={page}
        tours={tours}
        taxonomy={taxonomy}
        locale="en"
        active={{ title: "cairo", page: 1 }}
        meta={meta}
      />,
    );
    expect(page2Href()).toContain("title=cairo");
    expect(page2Href()).toContain("page=2");
    expect(page2Href()).not.toContain("min_price=");
  });

  it("minPrice + maxPrice → page 2 preserves min_price and max_price", async () => {
    await renderPage(
      <TripsPage
        page={page}
        tours={tours}
        taxonomy={taxonomy}
        locale="en"
        active={{ minPrice: 100, maxPrice: 300, page: 1 }}
        meta={meta}
      />,
    );
    const href = page2Href();
    expect(href).toContain("min_price=100");
    expect(href).toContain("max_price=300");
    expect(href).toContain("page=2");
  });

  it("sort=adult_price,asc → page 2 preserves sort=adult_price,asc", async () => {
    await renderPage(
      <TripsPage
        page={page}
        tours={tours}
        taxonomy={taxonomy}
        locale="en"
        active={{ sort: "adult_price,asc", page: 1 }}
        meta={meta}
      />,
    );
    const href = page2Href();
    expect(href).toContain("sort=adult_price%2Casc");
    expect(href).toContain("page=2");
  });
});
