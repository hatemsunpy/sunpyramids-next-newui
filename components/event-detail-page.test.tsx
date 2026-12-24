import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EventDetailPage } from "@/components/EventDetailPage";
import type { ApiPage, Tour } from "@/types/api";

vi.mock("@/components/ContactForm", () => ({
  ContactForm: ({ submitLabel, showLabels }: { submitLabel?: string; showLabels?: boolean }) => (
    <form data-testid="contact-form" data-show-labels={String(Boolean(showLabels))} data-submit-label={submitLabel ?? ""} />
  ),
}));

vi.mock("@/components/EventRelatedBlogs", () => ({
  EventRelatedBlogs: () => <div data-testid="related-blogs" />,
}));

afterEach(cleanup);

function eventFixture(overrides: Record<string, unknown> = {}): ApiPage {
  return {
    title: "Abu Simbel Sun Festival",
    date: "2026-02-22T18:00:00.000Z",
    status: "Active",
    location: "Abu Simbel Temple, Aswan",
    description: "<p>Sunrises over the Great Temple.</p>",
    ...overrides,
  } as ApiPage;
}

function tourFixture(overrides: Record<string, unknown> = {}): Tour {
  return {
    id: 1,
    slug: "abu-simbel-sun-festival-tour",
    title: "Abu Simbel Sun Festival Tour",
    ...overrides,
  } as Tour;
}

describe("EventDetailPage", () => {
  it("renders the unobstructed hero showcase card without a dark scrim over the photo", () => {
    const { container } = render(
      <EventDetailPage event={eventFixture()} relatedTours={[tourFixture()]} />,
    );

    const card = container.querySelector(".event-hero-card");
    expect(card).not.toBeNull();
    const stage = container.querySelector(".event-hero-stage");
    expect(stage).not.toBeNull();
    expect(stage?.querySelector(".event-hero-image")).not.toBeNull();
    expect(container.querySelector(".event-hero-scrim")).toBeNull();
    expect(screen.getByRole("heading", { level: 1, name: "Abu Simbel Sun Festival" })).toBeInTheDocument();
  });

  it("renders the breadcrumb inside the page above the hero", () => {
    const { container } = render(
      <EventDetailPage event={eventFixture()} relatedTours={[]} />,
    );

    const breadcrumb = container.querySelector(".event-breadcrumb-row .editorial-breadcrumb");
    expect(breadcrumb).not.toBeNull();
    expect(breadcrumb?.querySelector(".current")).toHaveTextContent("Abu Simbel Sun Festival");
  });

  it("renders EventHeroFacts with date and location only", () => {
    const { container } = render(
      <EventDetailPage event={eventFixture()} relatedTours={[]} />,
    );

    const facts = container.querySelector(".event-hero-facts");
    expect(facts?.querySelector('dt span')).toHaveTextContent("Date");
    expect(facts?.querySelectorAll("dt span")).toHaveLength(2);
    expect([...facts!.querySelectorAll("dt span")].map((node) => node.textContent)).toEqual(["Date", "Location"]);
    expect(facts?.textContent).toContain("22/02/2026");
    expect(facts?.textContent).toContain("Location");
    expect(facts?.textContent).toContain("Abu Simbel Temple, Aswan");

    expect(facts?.textContent).not.toContain("Start Date");
    expect(facts?.textContent).not.toContain("Status");
  });

  it("renders the optional status badge only when a non-empty status exists", () => {
    const { unmount } = render(
      <EventDetailPage event={eventFixture({ status: "Live" })} relatedTours={[]} />,
    );
    expect(document.querySelector(".event-status-badge")).toHaveTextContent("Live");
    unmount();

    render(<EventDetailPage event={eventFixture({ status: "" })} relatedTours={[]} />);
    expect(document.querySelector(".event-status-badge")).toBeNull();
  });

  it("renders the countdown container when an event date exists", () => {
    const { container } = render(
      <EventDetailPage event={eventFixture()} relatedTours={[]} />,
    );
    expect(container.querySelector(".event-countdown")).not.toBeNull();
  });

  it("omits the countdown container content when there is no usable date", () => {
    const { container } = render(
      <EventDetailPage event={eventFixture({ date: "" })} relatedTours={[]} />,
    );
    expect(container.querySelector(".event-countdown")).toBeNull();
  });

  it("renders EventDetails with the exact row labels and dl contract", () => {
    const { container } = render(
      <EventDetailPage event={eventFixture()} relatedTours={[]} />,
    );

    const card = container.querySelector(".event-details-card");
    expect(card).not.toBeNull();
    expect(screen.getByRole("heading", { level: 3, name: "Event Details" })).toBeInTheDocument();
    expect(card?.querySelector('dt span')).toHaveTextContent("Start Date");
    expect(card?.querySelector('dd time')).toHaveTextContent("22/02/2026");
    expect(card?.textContent).toContain("Status");
    expect(card?.textContent).toContain("Active");
    expect(card?.textContent).toContain("Location");

    const rows = [...container.querySelectorAll("dl.event-details-list > div")];
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      expect([...row.children].map((child) => child.tagName)).toEqual(["DT", "DD"]);
    }
  });

  it("renders the booking card with ContactForm showLabels and Inquire About Event", () => {
    render(<EventDetailPage event={eventFixture()} relatedTours={[]} />);

    expect(screen.getByRole("heading", { level: 3, name: "Book Your Ticket" })).toBeInTheDocument();

    const form = screen.getByTestId("contact-form");
    expect(form).toHaveAttribute("data-show-labels", "true");
    expect(form).toHaveAttribute("data-submit-label", "Inquire About Event");
  });

  it("renders the booking CTA and secondary anchor", () => {
    render(<EventDetailPage event={eventFixture()} relatedTours={[]} />);

    const primary = screen.getByRole("link", { name: /Inquire About Event/i });
    expect(primary).toHaveAttribute("href", "#event-booking");

    const secondary = screen.getByRole("link", { name: /About the event/i });
    expect(secondary).toHaveAttribute("href", "#event-overview");
  });

  it("renders related tours with the View all tours link", () => {
    render(<EventDetailPage event={eventFixture()} relatedTours={[tourFixture(), tourFixture({ id: 2, slug: "second" })]} />);

    expect(screen.getByRole("link", { name: /View all tours/i })).toHaveAttribute("href", "/trips");
    expect(document.querySelectorAll(".discovery-grid").length).toBeGreaterThan(0);
  });

  it("omits related tours when the list is empty", () => {
    const { container } = render(
      <EventDetailPage event={eventFixture()} relatedTours={[]} />,
    );
    expect(container.querySelector(".event-related-tours-section")).toBeNull();
  });

  it("renders the reviews panel aligned to the editorial container", () => {
    const { container } = render(
      <EventDetailPage event={eventFixture()} relatedTours={[]} />,
    );

    const panel = container.querySelector(".event-reviews-panel");
    expect(panel).not.toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "Clients Feedback" })).toBeInTheDocument();
    expect(container.querySelector("#event-reviews")).not.toBeNull();
  });

  it("renders the sanitized overview HTML in the prose column", () => {
    const { container } = render(
      <EventDetailPage event={eventFixture({ description: "<p>Sunrises over the Great Temple.</p>" })} relatedTours={[]} />,
    );

    const prose = container.querySelector(".event-overview .editorial-prose");
    expect(prose?.textContent).toContain("Sunrises over the Great Temple.");
  });

  it("omits optional status badge and countdown when API fields are absent", () => {
    const minimal = eventFixture({ status: "", location: "", date: "" });
    const { container } = render(
      <EventDetailPage event={minimal} relatedTours={[]} />,
    );

    expect(container.querySelector(".event-status-badge")).toBeNull();
    expect(container.querySelector(".event-countdown")).toBeNull();
    expect(container.querySelector(".event-command-facts")).toBeNull();
  });
});