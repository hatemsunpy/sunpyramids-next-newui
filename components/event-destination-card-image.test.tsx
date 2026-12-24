import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { HomeUpcomingEventCard } from "@/components/HomeUpcomingEventCard";
import { DestinationCard } from "@/components/DestinationCard";

afterEach(cleanup);

const ENCODED_EVENT_IMAGE =
  "https://cdn.sunpyramidstours.com/Events%20Photos/New%20Events%202027/new-year-egypt.webp";
const RAW_SPACE_EVENT_IMAGE =
  "https://cdn.sunpyramidstours.com/Events Photos/Featured/Abu Simbel Sun Festival - Feb 2026.webp";
const EXPECTED_RAW_SPACE_NORMALIZED =
  "https://cdn.sunpyramidstours.com/Events%20Photos/Featured/Abu%20Simbel%20Sun%20Festival%20-%20Feb%202026.webp";

describe("event and destination card image URL normalization", () => {
  it("preserves already percent-encoded URLs on HomeUpcomingEventCard", () => {
    const { container } = render(
      <HomeUpcomingEventCard
        event={{
          id: 80,
          slug: "new-year-egypt-event",
          title: "New Year's Eve in Egypt",
          date: "2026-12-31T00:00:00.000000Z",
          featured_image: ENCODED_EVENT_IMAGE,
        }}
      />,
    );

    const img = container.querySelector("img");
    expect(img).not.toBeNull();
    expect(img?.getAttribute("data-image-source")).toBe(ENCODED_EVENT_IMAGE);
    const src = img?.getAttribute("src") || "";
    const proxiedUrl = new URL(src, "http://localhost").searchParams.get("url");
    expect(src).not.toContain("%252520");
    expect(proxiedUrl).toBe(ENCODED_EVENT_IMAGE);
    expect(proxiedUrl).not.toContain("%2520");
  });

  it("encodes unencoded spaces once on HomeUpcomingEventCard", () => {
    const { container } = render(
      <HomeUpcomingEventCard
        event={{
          id: 57,
          slug: "abu-simbel-sun-festival-february",
          title: "Abu Simbel Sun Festival - Feb 2027",
          date: "2027-02-22T00:00:00.000000Z",
          featured_image: RAW_SPACE_EVENT_IMAGE,
        }}
      />,
    );

    const img = container.querySelector("img");
    expect(img).not.toBeNull();
    expect(img?.getAttribute("data-image-source")).toBe(EXPECTED_RAW_SPACE_NORMALIZED);
    const src = img?.getAttribute("src") || "";
    const proxiedUrl = new URL(src, "http://localhost").searchParams.get("url");
    expect(src).not.toContain("%252520");
    expect(proxiedUrl).toBe(EXPECTED_RAW_SPACE_NORMALIZED);
    expect(proxiedUrl).not.toContain("%2520");
  });

  it("preserves already percent-encoded URLs on DestinationCard", () => {
    const { container } = render(
      <DestinationCard
        basePath="/egypt-tours"
        destination={{
          id: 101,
          slug: "siwa",
          title: "Siwa",
          featured_image: ENCODED_EVENT_IMAGE,
        }}
      />,
    );

    const img = container.querySelector("img");
    expect(img).not.toBeNull();
    expect(img?.getAttribute("data-image-source")).toBe(ENCODED_EVENT_IMAGE);
    const src = img?.getAttribute("src") || "";
    const proxiedUrl = new URL(src, "http://localhost").searchParams.get("url");
    expect(src).not.toContain("%252520");
    expect(proxiedUrl).toBe(ENCODED_EVENT_IMAGE);
    expect(proxiedUrl).not.toContain("%2520");
  });

  it("encodes unencoded spaces once on DestinationCard", () => {
    const { container } = render(
      <DestinationCard
        basePath="/egypt-tours"
        destination={{
          id: 102,
          slug: "abu-simbel",
          title: "Abu Simbel",
          featured_image: RAW_SPACE_EVENT_IMAGE,
        }}
      />,
    );

    const img = container.querySelector("img");
    expect(img).not.toBeNull();
    expect(img?.getAttribute("data-image-source")).toBe(EXPECTED_RAW_SPACE_NORMALIZED);
    const src = img?.getAttribute("src") || "";
    const proxiedUrl = new URL(src, "http://localhost").searchParams.get("url");
    expect(src).not.toContain("%252520");
    expect(proxiedUrl).toBe(EXPECTED_RAW_SPACE_NORMALIZED);
    expect(proxiedUrl).not.toContain("%2520");
  });
});
