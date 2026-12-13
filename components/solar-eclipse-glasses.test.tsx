import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

vi.mock("@/styles/solar-eclipse-glasses.module.scss", () => ({
  default: new Proxy({}, { get: (_, prop) => String(prop) }),
}));
vi.mock("@/components/HomeNeedHelpForm", () => ({ HomeNeedHelpForm: () => null }));

import { SolarEclipseGlassesPage } from "@/components/SolarEclipseGlassesPage";
import type { ApiPage, Tour } from "@/types/api";

afterEach(() => {
  cleanup();
});

const page: ApiPage = {
  title: "Solar Eclipse Glasses Guide",
  short_description: "Learn how to view the 2027 eclipse safely.",
  content: "<p>Dynamic CMS content here.</p>",
  gallery: ["https://example.com/img1.jpg"],
};

const tours: Tour[] = [
  { id: 1, title: "Eclipse Tour Luxor", slug: "eclipse-tour-luxor" } as Tour,
];

describe("SolarEclipseGlassesPage", () => {
  it("renders hero title from page, breadcrumbs, and 4 key facts", () => {
    render(<SolarEclipseGlassesPage page={page} event={null} tours={tours} locale="en" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Solar Eclipse Glasses Guide");
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(screen.getByText("2 Aug 2027")).toBeInTheDocument();
    expect(screen.getByText("ISO 12312-2")).toBeInTheDocument();
    expect(screen.getByText("~6m 22s")).toBeInTheDocument();
    expect(screen.getByText("Luxor & Nile Valley")).toBeInTheDocument();
  });

  it("renders 5 viewing phases with explicit glasses guidance", () => {
    render(<SolarEclipseGlassesPage page={page} event={null} tours={tours} locale="en" />);
    expect(screen.getByText("1. Partial Eclipse Begins")).toBeInTheDocument();
    expect(screen.getByText("3. Totality (Luxor Path Only)")).toBeInTheDocument();
    expect(screen.getAllByText("Glasses ON")).toHaveLength(4);
    expect(screen.getByText("Glasses OFF · Totality Only")).toBeInTheDocument();
  });

  it("renders ISO checklist, Safe vs Never Safe, optics warning, and Egypt regions", () => {
    render(<SolarEclipseGlassesPage page={page} event={null} tours={tours} locale="en" />);
    expect(screen.getByText(/Confirm the ISO 12312-2 standard mark/)).toBeInTheDocument();
    expect(screen.getByText("Safe Viewing Methods")).toBeInTheDocument();
    expect(screen.getByText("Never Safe for Direct Viewing")).toBeInTheDocument();
    expect(screen.getByText("Optics & Photography Safety")).toBeInTheDocument();
    expect(screen.getByText("Luxor & Karnak")).toBeInTheDocument();
    expect(screen.getByText("Aswan & Southern Nile")).toBeInTheDocument();
  });

  it("renders native details FAQs", () => {
    render(<SolarEclipseGlassesPage page={page} event={null} tours={tours} locale="en" />);
    const details = document.querySelectorAll("details");
    expect(details.length).toBe(6);
  });

  it("renders dynamic CMS content and gallery when populated", () => {
    render(<SolarEclipseGlassesPage page={page} event={null} tours={tours} locale="en" />);
    expect(screen.getByText("Dynamic CMS content here.")).toBeInTheDocument();
    const galleryImgs = Array.from(document.querySelectorAll(".galleryStrip img"));
    expect(galleryImgs).toHaveLength(1);
    expect(galleryImgs[0]).toHaveAttribute("src", expect.stringContaining("example.com"));
  });

  it("renders tours with TourCard when non-empty and omits tour cards without fake tours when empty", () => {
    const { unmount } = render(<SolarEclipseGlassesPage page={page} event={null} tours={tours} locale="en" />);
    expect(screen.getByText("Eclipse Tour Luxor")).toBeInTheDocument();
    unmount();

    render(<SolarEclipseGlassesPage page={page} event={null} tours={[]} locale="en" />);
    expect(screen.queryByText("Eclipse Tour Luxor")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Solar Eclipse Event in Egypt 2027" })).toHaveAttribute(
      "href",
      "/event/solar-eclipse-event-in-egypt-august-2027",
    );
    expect(screen.getAllByRole("link", { name: "Make Your Trip" }).length).toBeGreaterThan(0);
  });

  it("localizes full copy and prefixes internal links for fr and de", () => {
    const { unmount } = render(<SolarEclipseGlassesPage page={null} event={null} tours={[]} locale="fr" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Lunettes d'éclipse pour l'Égypte 2027");
    expect(screen.getByText("Les 5 phases de l'éclipse")).toBeInTheDocument();
    expect(screen.getByText("Méthodes sûres")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voir les circuits éclipse" })).toHaveAttribute(
      "href",
      "/fr/trips?title=eclipse",
    );
    unmount();

    render(<SolarEclipseGlassesPage page={null} event={null} tours={[]} locale="de" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Sonnenfinsternis-Brillen für Ägypten 2027");
    expect(screen.getByText("Die 5 Phasen der Sonnenfinsternis")).toBeInTheDocument();
    expect(screen.getByText("Sichere Methoden")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sonnenfinsternis-Touren ansehen" })).toHaveAttribute(
      "href",
      "/de/trips?title=eclipse",
    );
  });

  it("does not contain banned marketing claims or fake urgency countdowns", () => {
    const { container } = render(<SolarEclipseGlassesPage page={page} event={null} tours={[]} locale="en" />);
    const text = container.textContent || "";
    expect(text).not.toMatch(/free glasses included/i);
    expect(text).not.toMatch(/countdown/i);
    expect(text).not.toMatch(/limited stock|only \d+ left/i);
  });
});
