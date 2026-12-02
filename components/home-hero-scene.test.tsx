import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { HomeHeroScene } from "@/components/HomeHeroScene";

const slides = [
  { title: "Egypt tours", accent: "Local experts", description: "Discover Egypt" },
  { title: "Nile cruises", accent: "Luxor to Aswan", description: "Explore the Nile" },
];

function renderHero() {
  return render(<HomeHeroScene images={["/images/one.webp", "/images/two.webp"]} alt="Egypt" slides={slides} />);
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: false })));
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("keeps a slow first slide visible and prepares the next one near the first transition", () => {
  let firstImageLoaded = false;
  vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockImplementation(() => firstImageLoaded);
  const { container } = renderHero();

  act(() => vi.advanceTimersByTime(6000));
  expect(screen.getByRole("heading", { name: "Egypt tours Local experts" })).toBeVisible();
  expect(container.querySelectorAll(".hero-media-slide")).toHaveLength(1);

  firstImageLoaded = true;
  fireEvent.load(screen.getByRole("img", { name: "Egypt" }));
  act(() => vi.advanceTimersByTime(2999));
  expect(container.querySelectorAll(".hero-media-slide")).toHaveLength(1);
  act(() => vi.advanceTimersByTime(1));
  expect(container.querySelectorAll(".hero-media-slide")).toHaveLength(2);
  expect(screen.getByRole("button", { name: "Go to slide 1" })).toHaveAttribute("aria-current", "true");

  act(() => vi.advanceTimersByTime(2000));
  expect(screen.getByRole("heading", { name: "Nile cruises Luxor to Aswan" })).toBeVisible();
});

it("keeps the carousel navigable with reduced motion", () => {
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: true })));
  renderHero();
  act(() => vi.advanceTimersByTime(10000));
  expect(screen.getByRole("heading", { name: "Egypt tours Local experts" })).toBeVisible();

  fireEvent.click(screen.getByRole("button", { name: "Next slide" }));
  expect(screen.getByRole("heading", { name: "Nile cruises Luxor to Aswan" })).toBeVisible();
});
