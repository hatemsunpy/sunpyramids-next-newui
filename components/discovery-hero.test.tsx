import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

vi.mock("@/lib/image-blur.server", () => ({
  getImageBlurDataURL: vi.fn(async () => null),
}));

import { DiscoveryHero } from "@/components/DiscoveryHero";

afterEach(cleanup);

describe("DiscoveryHero counter labels", () => {
  it("renders destination counter labels in EN (singular & plural) and FR", async () => {
    render(await DiscoveryHero({ title: "One Day Tours", totalCount: 9, countKind: "destinations", locale: "en" }));
    expect(screen.getByText((_, el) => el?.className === "meta-pill" && el.textContent === "9 Destinations")).toBeInTheDocument();

    cleanup();
    render(await DiscoveryHero({ title: "One Day Tours", totalCount: 1, countKind: "destinations", locale: "en" }));
    expect(screen.getByText((_, el) => el?.className === "meta-pill" && el.textContent === "1 Destination")).toBeInTheDocument();

    cleanup();
    render(await DiscoveryHero({ title: "Excursions", totalCount: 9, countKind: "destinations", locale: "fr" }));
    expect(screen.getByText((_, el) => el?.className === "meta-pill" && el.textContent === "9 destinations")).toBeInTheDocument();
  });

  it("renders category counter labels in EN and FR", async () => {
    render(await DiscoveryHero({ title: "Nile Cruises", totalCount: 4, countKind: "categories", locale: "en" }));
    expect(screen.getByText((_, el) => el?.className === "meta-pill" && el.textContent === "4 Categories")).toBeInTheDocument();

    cleanup();
    render(await DiscoveryHero({ title: "Croisières sur le Nil", totalCount: 4, countKind: "categories", locale: "fr" }));
    expect(screen.getByText((_, el) => el?.className === "meta-pill" && el.textContent === "4 catégories")).toBeInTheDocument();
  });

  it("keeps Experiences Available as the default countKind for actual tour listings", async () => {
    render(await DiscoveryHero({ title: "Deluxe Nile Cruises", totalCount: 12, locale: "en" }));
    expect(screen.getByText((_, el) => el?.className === "meta-pill" && el.textContent === "12 Experiences Available")).toBeInTheDocument();

    cleanup();
    render(await DiscoveryHero({ title: "Single Tour", totalCount: 1, locale: "en" }));
    expect(screen.getByText((_, el) => el?.className === "meta-pill" && el.textContent === "1 Experience Available")).toBeInTheDocument();
  });
});
