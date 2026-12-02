import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { HomeHeroScene } from "@/components/HomeHeroScene";

const slides = [
  { title: "Egypt tours", accent: "Local experts", description: "Discover Egypt" },
  { title: "Nile cruises", accent: "Luxor to Aswan", description: "Explore the Nile" },
  { title: "Red Sea", accent: "Coastal escapes", description: "Visit the coast" },
];
const images = ["/images/one.webp", "/images/two.webp", "/images/three.webp"];

function renderHero(count = 2) {
  return render(<HomeHeroScene images={images.slice(0, count)} alt="Egypt" slides={slides} />);
}

async function loadSlide(container: HTMLElement, index: number) {
  const image = container.querySelector<HTMLImageElement>(`img[src="${images[index]}"]`)!;
  Object.defineProperty(image, "naturalWidth", { value: 1200 });
  await act(async () => { fireEvent.load(image); });
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: false })));
  vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(false);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("offers a mobile derivative of the live hero and keeps the desktop source", () => {
  const source = "https://cdn.sunpyramidstours.com/home.webp";
  const { container } = render(<HomeHeroScene images={[source]} alt="Egypt" slides={slides} />);
  const mobile = container.querySelector("picture source");
  const desktop = screen.getByRole("img", { name: "Egypt" });
  expect(mobile).toHaveAttribute("media", "(max-width: 640px)");
  expect(mobile).toHaveAttribute("sizes", "420px");
  const candidates = mobile?.getAttribute("srcset")?.split(", ") ?? [];
  expect(candidates).toHaveLength(6);
  for (const entry of candidates) {
    const url = new URL(entry.split(" ")[0], "https://local.invalid");
    expect(url.searchParams.get("url")).toBe(source);
    expect(url.searchParams.get("variant")).toBe("hero-mobile");
  }
  expect(desktop).toHaveAttribute("data-image-source", source);
  expect(desktop.getAttribute("srcset")).not.toContain("variant=");
  expect(desktop).toHaveAttribute("fetchpriority", "high");
});

it("waits for the first slide and prepares the next one near the transition", async () => {
  const { container } = renderHero();

  act(() => vi.advanceTimersByTime(6000));
  expect(screen.getByRole("heading", { name: "Egypt tours Local experts" })).toBeVisible();
  expect(container.querySelectorAll(".hero-media-slide")).toHaveLength(1);

  await loadSlide(container, 0);
  act(() => vi.advanceTimersByTime(2999));
  expect(container.querySelectorAll(".hero-media-slide")).toHaveLength(1);
  act(() => vi.advanceTimersByTime(1));
  expect(container.querySelectorAll(".hero-media-slide")).toHaveLength(2);
  expect(screen.getByRole("button", { name: "Go to slide 1" })).toHaveAttribute("aria-current", "true");

  await loadSlide(container, 1);
  act(() => vi.advanceTimersByTime(1999));
  expect(screen.getByRole("heading", { name: "Egypt tours Local experts" })).toBeVisible();
  act(() => vi.advanceTimersByTime(1));
  expect(screen.getByRole("heading", { name: "Nile cruises Luxor to Aswan" })).toBeVisible();
});

it("keeps the current image and copy visible until a slow next image loads", async () => {
  const { container } = renderHero();
  await loadSlide(container, 0);
  act(() => vi.advanceTimersByTime(3000));
  act(() => vi.advanceTimersByTime(12000));

  expect(screen.getByRole("heading", { name: "Egypt tours Local experts" })).toBeVisible();
  expect(screen.getByRole("img", { name: "Egypt" })).toHaveStyle({ opacity: 1 });
  expect(screen.getByRole("button", { name: "Go to slide 1" })).toHaveAttribute("aria-current", "true");

  await loadSlide(container, 1);
  expect(screen.getByRole("heading", { name: "Nile cruises Luxor to Aswan" })).toBeVisible();
  expect(screen.getByRole("button", { name: "Go to slide 2" })).toHaveAttribute("aria-current", "true");
});

it("skips a failed image and keeps the current image until another is ready", async () => {
  const { container } = renderHero(3);
  await loadSlide(container, 0);
  act(() => vi.advanceTimersByTime(5000));
  fireEvent.error(container.querySelector(`img[src="${images[1]}"]`)!);
  expect(screen.getByRole("heading", { name: "Egypt tours Local experts" })).toBeVisible();

  act(() => vi.advanceTimersByTime(3000));
  await loadSlide(container, 2);
  act(() => vi.advanceTimersByTime(2000));
  expect(screen.getByRole("heading", { name: "Red Sea Coastal escapes" })).toBeVisible();
});

it("waits for a manually selected image with reduced motion", async () => {
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: true })));
  const { container } = renderHero();
  await loadSlide(container, 0);
  act(() => vi.advanceTimersByTime(10000));
  expect(screen.getByRole("heading", { name: "Egypt tours Local experts" })).toBeVisible();
  expect(container.querySelectorAll(".hero-media-slide")).toHaveLength(1);

  fireEvent.click(screen.getByRole("button", { name: "Next slide" }));
  expect(screen.getByRole("heading", { name: "Egypt tours Local experts" })).toBeVisible();
  await loadSlide(container, 1);
  expect(screen.getByRole("heading", { name: "Nile cruises Luxor to Aswan" })).toBeVisible();
});

it("keeps the latest manual selection when an earlier request finishes first", async () => {
  const { container } = renderHero(3);
  await loadSlide(container, 0);
  fireEvent.click(screen.getByRole("button", { name: "Go to slide 2" }));
  fireEvent.click(screen.getByRole("button", { name: "Go to slide 3" }));

  await loadSlide(container, 1);
  expect(screen.getByRole("heading", { name: "Egypt tours Local experts" })).toBeVisible();
  await loadSlide(container, 2);
  expect(screen.getByRole("heading", { name: "Red Sea Coastal escapes" })).toBeVisible();
});
