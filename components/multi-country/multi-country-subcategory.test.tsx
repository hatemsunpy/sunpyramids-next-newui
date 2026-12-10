import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import {
  isMultiCountryParent,
  isMultiCountrySubcategory,
  subcategoryOrderHref,
} from "@/components/multi-country/routes";
import { MultiCountrySubcategoryToolbar } from "@/components/multi-country/MultiCountrySubcategoryToolbar";
import { MultiCountrySiblingNav } from "@/components/multi-country/MultiCountrySiblingNav";
import { MultiCountrySubcategoryIntro } from "./MultiCountrySubcategoryIntro";

let mockSearchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => mockSearchParams,
}));

afterEach(() => {
  cleanup();
  mockSearchParams = new URLSearchParams();
});

describe("multi-country route classifier", () => {
  it("recognizes the five canonical journey subcategories", () => {
    for (const slug of [
      "egypt-and-jordan-tour-packages",
      "egypt-and-turkey-tour-packages",
      "egypt-and-morocco-tour-packages",
      "egypt-and-tunisia-tour-packages",
      "egypt-jordan-turkey-tours",
    ]) {
      expect(isMultiCountrySubcategory(["middle-east-tours", slug])).toBe(true);
      expect(isMultiCountrySubcategory([slug])).toBe(false);
    }
  });

  it("rejects the parent, other categories and wrong parent paths", () => {
    expect(isMultiCountryParent(["middle-east-tours"])).toBe(true);
    expect(isMultiCountrySubcategory(["middle-east-tours"])).toBe(false);
    expect(isMultiCountrySubcategory(["nile-cruises"])).toBe(false);
    expect(isMultiCountrySubcategory(["nile-cruises", "egypt-and-jordan-tour-packages"])).toBe(false);
    expect(isMultiCountryParent(["egypt-and-jordan-tour-packages"])).toBe(false);
  });
});

describe("subcategoryOrderHref", () => {
  it("applies a non-default order while resetting pagination", () => {
    expect(subcategoryOrderHref("/egypt-tours/egypt-and-jordan-tour-packages", "page=2", "price,asc"))
      .toBe("/egypt-tours/egypt-and-jordan-tour-packages?order=price%2Casc");
  });

  it("preserves unrelated params and drops the default order", () => {
    expect(subcategoryOrderHref("/p", "page=2&order=price%2Casc&flag=x", "display_order,asc"))
      .toBe("/p?flag=x");
  });

  it("returns the bare path when nothing remains", () => {
    expect(subcategoryOrderHref("/p", "page=3", "display_order,asc")).toBe("/p");
  });
});

describe("MultiCountrySubcategoryToolbar", () => {
  it("renders the localized heading, meta-only count and parent return link", () => {
    mockSearchParams = new URLSearchParams("order=price%2Casc");
    const { container } = render(
      <MultiCountrySubcategoryToolbar
        basePath="/egypt-tours/egypt-and-jordan-tour-packages"
        currentOrder="price,asc"
        from={1}
        to={3}
        total={5}
      />
    );

    const heading = screen.getByRole("heading", { level: 2, name: "Explore tours" });
    expect(heading.id).toBe("mc-results");
    expect(screen.getByText("Showing 1–3 of 5 experiences")).toBeDefined();
    expect(screen.getByRole("link", { name: "All journeys" }).getAttribute("href")).toBe("/middle-east-tours");
    expect(screen.getByRole("button", { name: "Sort by" })).toBeDefined();
    expect(container.querySelector<HTMLElement>(".search-select-value")?.textContent).toBe("Lowest Price");
  });

  it("localizes the toolbar and prefixes the return link", () => {
    render(
      <MultiCountrySubcategoryToolbar
        basePath="/fr/egypt-tours/egypt-and-jordan-tour-packages"
        locale="fr"
        from={1}
        to={2}
        total={2}
      />
    );

    expect(screen.getByRole("heading", { name: "Voir les circuits" })).toBeDefined();
    expect(screen.getByText("Affichage de 1–2 sur 2 expériences")).toBeDefined();
    expect(screen.getByRole("link", { name: "Tous les voyages" }).getAttribute("href")).toBe("/fr/middle-east-tours");
    expect(screen.getByRole("button", { name: "Trier par" })).toBeDefined();
  });

  it("hides count and sort when the API meta reports no experiences", () => {
    const { container } = render(
      <MultiCountrySubcategoryToolbar basePath="/egypt-tours/egypt-and-turkey-tour-packages" from={0} to={0} total={0} />
    );

    expect(screen.getByRole("heading", { name: "Explore tours" })).toBeDefined();
    expect(screen.queryByText(/Showing/)).toBeNull();
    expect(container.querySelector(".mc-sub-sort")).toBeNull();
    expect(screen.queryByRole("button", { name: "Sort by" })).toBeNull();
    expect(screen.getByRole("link", { name: "All journeys" })).toBeDefined();
  });
});

describe("MultiCountrySubcategoryIntro hero loading", () => {
  afterEach(() => {
    // React 19 inserts preload links into <head>, outside Testing Library's cleanup.
    document.head.querySelectorAll('link[rel="preload"][as="image"]').forEach((link) => link.remove());
  });

  it("does not preload the desktop fallback when a mobile art-directed source is present", () => {
    const { container } = render(<MultiCountrySubcategoryIntro
      page={{
        title: "Egypt and Jordan",
        banner: "/images/desktop.webp",
        phone_banner: "/images/mobile.webp",
      }}
      locale="en" total={0} tours={[]}
    />);

    expect(container.querySelector("picture source")).toHaveAttribute("media", "(max-width: 768px)");
    expect(container.querySelector("picture source")).toHaveAttribute("srcSet", "/images/mobile.webp");
    const img = container.querySelector<HTMLImageElement>("picture img");
    expect(img).toHaveAttribute("src", "/images/desktop.webp");
    expect(img).toHaveAttribute("loading", "eager");
    expect(img).toHaveAttribute("fetchpriority", "high");
    expect(document.head.querySelector('link[rel="preload"][as="image"]')).toBeNull();
  });

  it("keeps the original priority preload when only one banner source exists", () => {
    const { container } = render(<MultiCountrySubcategoryIntro
      page={{ title: "Single banner", banner: "/images/only.webp" }}
      locale="en" total={0} tours={[]}
    />);

    const img = container.querySelector<HTMLImageElement>("picture img");
    expect(img).toHaveAttribute("src", "/images/only.webp");
    expect(img).not.toHaveAttribute("loading");
    expect(img).not.toHaveAttribute("fetchpriority");
    expect(document.head.querySelector('link[rel="preload"][as="image"]')).not.toBeNull();
  });
});

it("uses current API sibling labels and canonical localized links", () => {
  render(<MultiCountrySiblingNav
    locale="fr"
    currentSlug="new-combination"
    journeys={[{ slug: "new-combination", label: "Nouveau circuit" }, { slug: "custom & journey", label: "Autre voyage" }]}
  />);
  expect(screen.getByRole("link", { name: "Nouveau circuit" })).toHaveAttribute("href", "/fr/middle-east-tours/new-combination");
  expect(screen.getByRole("link", { name: "Nouveau circuit" })).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("link", { name: "Autre voyage" })).toHaveAttribute("href", "/fr/middle-east-tours/custom%20%26%20journey");
});
