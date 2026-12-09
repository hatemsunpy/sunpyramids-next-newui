import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";
import { BlogTableOfContents, type BlogHeading } from "@/components/BlogTableOfContents";

const HEADINGS: BlogHeading[] = [
  { id: "h-1", level: 2, title: "Section 1" },
  { id: "h-2", level: 3, title: "Section 2" },
  { id: "h-3", level: 3, title: "Section 3" },
  { id: "h-4", level: 3, title: "Section 4" },
  { id: "h-5", level: 3, title: "Section 5" },
  { id: "h-6", level: 3, title: "Section 6" },
  { id: "h-7", level: 2, title: "Section 7" },
];

type ObserverCallback = (entries: IntersectionObserverEntry[]) => void;

describe("BlogTableOfContents", () => {
  let observerCallback: ObserverCallback | null = null;
  let originalIntersectionObserver: typeof IntersectionObserver;
  let originalMatchMedia: typeof window.matchMedia;
  let reducedMotion = false;

  beforeEach(() => {
    reducedMotion = false;
    originalIntersectionObserver = globalThis.IntersectionObserver;
    originalMatchMedia = window.matchMedia;

    for (const heading of HEADINGS) {
      const el = document.createElement("h2");
      el.id = heading.id;
      document.body.appendChild(el);
    }

    globalThis.IntersectionObserver = class MockIntersectionObserver {
      constructor(cb: ObserverCallback) {
        observerCallback = cb;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
      readonly root = null;
      readonly rootMargin = "";
      readonly thresholds = [];
    } as unknown as typeof IntersectionObserver;

    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)" ? reducedMotion : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  });

  afterEach(() => {
    cleanup();
    document.body.innerHTML = "";
    observerCallback = null;
    globalThis.IntersectionObserver = originalIntersectionObserver;
    window.matchMedia = originalMatchMedia;
    vi.restoreAllMocks();
  });

  function setupScrollLayout(nav: HTMLElement, initialScrollTop = 0) {
    let scrollTopValue = initialScrollTop;
    Object.defineProperty(nav, "clientHeight", { value: 310, configurable: true });
    Object.defineProperty(nav, "scrollHeight", { value: 600, configurable: true });
    Object.defineProperty(nav, "scrollTop", {
      get: () => scrollTopValue,
      set: (value: number) => {
        scrollTopValue = value;
      },
      configurable: true,
    });

    nav.getBoundingClientRect = () =>
      ({ top: 100, bottom: 410, left: 0, right: 300, width: 300, height: 310 }) as DOMRect;

    const scrollToSpy = vi.fn(({ top }: { top?: number }) => {
      if (typeof top === "number") scrollTopValue = top;
    });
    nav.scrollTo = scrollToSpy as unknown as HTMLElement["scrollTo"];

    const links = Array.from(nav.querySelectorAll("a"));
    const scrollIntoViewSpies = links.map((link, index) => {
      const topOffset = index * 70;
      link.getBoundingClientRect = () =>
        ({
          top: 100 + topOffset - scrollTopValue,
          bottom: 100 + topOffset + 40 - scrollTopValue,
          left: 0,
          right: 280,
          width: 280,
          height: 40,
        }) as DOMRect;
      const spy = vi.fn();
      link.scrollIntoView = spy;
      return spy;
    });

    return { scrollToSpy, scrollIntoViewSpies, getScrollTop: () => scrollTopValue };
  }

  function triggerIntersection(id: string) {
    const target = document.getElementById(id)!;
    act(() => {
      observerCallback?.([
        {
          target,
          isIntersecting: true,
          boundingClientRect: { top: 130 } as DOMRectReadOnly,
        } as IntersectionObserverEntry,
      ]);
    });
  }

  it("scrolls down smoothly inside the TOC container when the active heading moves below the viewport", () => {
    const { container } = render(<BlogTableOfContents headings={HEADINGS} />);
    const nav = container.querySelector(".blog-post-toc-links") as HTMLElement;
    const { scrollToSpy, scrollIntoViewSpies } = setupScrollLayout(nav, 0);

    // Index 5 ("h-6"): relativeTop = 350, relativeBottom = 390 (> visibleBottom 294)
    // Centered targetTop = clamp(350 - (310 - 40) / 2, 0, 290) = 215
    triggerIntersection("h-6");

    expect(scrollToSpy).toHaveBeenCalledWith({ top: 215, behavior: "smooth" });
    for (const spy of scrollIntoViewSpies) {
      expect(spy).not.toHaveBeenCalled();
    }
  });

  it("scrolls back up inside the TOC container when the active heading moves above the viewport", () => {
    const { container } = render(<BlogTableOfContents headings={HEADINGS} />);
    const nav = container.querySelector(".blog-post-toc-links") as HTMLElement;
    const { scrollToSpy } = setupScrollLayout(nav, 250);

    // Index 1 ("h-2"): relativeTop = 70 (< visibleTop 266)
    // Centered targetTop = clamp(70 - (310 - 40) / 2, 0, 290) = 0
    triggerIntersection("h-2");

    expect(scrollToSpy).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
  });

  it("skips scrolling when the active heading is already comfortably inside the visible TOC bounds", () => {
    const { container } = render(<BlogTableOfContents headings={HEADINGS} />);
    const nav = container.querySelector(".blog-post-toc-links") as HTMLElement;
    const { scrollToSpy } = setupScrollLayout(nav, 0);

    // Index 2 ("h-3"): relativeTop = 140 (>= 16), relativeBottom = 180 (<= 294)
    triggerIntersection("h-3");

    expect(scrollToSpy).not.toHaveBeenCalled();
  });

  it("uses auto scroll behavior when prefers-reduced-motion is reduce", () => {
    reducedMotion = true;
    const { container } = render(<BlogTableOfContents headings={HEADINGS} />);
    const nav = container.querySelector(".blog-post-toc-links") as HTMLElement;
    const { scrollToSpy } = setupScrollLayout(nav, 0);

    triggerIntersection("h-6");

    expect(scrollToSpy).toHaveBeenCalledWith({ top: 215, behavior: "auto" });
  });
});
