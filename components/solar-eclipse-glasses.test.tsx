import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

const push = vi.fn();

vi.mock("@/styles/solar-eclipse-glasses.module.scss", () => ({
  default: new Proxy({}, { get: (_, prop) => String(prop) }),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/lib/client-api", () => ({ apiGet: vi.fn(), apiPost: vi.fn() }));
vi.mock("@/lib/recaptcha", () => ({ generateRecaptchaToken: vi.fn().mockResolvedValue(null) }));

import { SolarEclipseGlassesPage } from "@/components/SolarEclipseGlassesPage";
import { mergeUniqueTours } from "@/components/SolarEclipseGlassesRoute";
import { SolarEclipseOrderForm } from "@/components/SolarEclipseOrderForm";
import { apiGet, apiPost } from "@/lib/client-api";
import type { ApiPage, Tour } from "@/types/api";

beforeEach(() => {
  vi.mocked(apiGet).mockResolvedValue({
    data: [{ id: 65, name: "Egypt", code: "EG", phone_code: "+20", length: 10 }],
  });
  vi.mocked(apiPost).mockResolvedValue({ status: true });
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Country lookup unavailable")));
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  window.sessionStorage.clear();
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
  it("renders hero title, sales CTAs, breadcrumbs, and 4 key facts", () => {
    render(<SolarEclipseGlassesPage page={page} event={null} tours={tours} locale="en" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Solar Eclipse Glasses Guide");
    expect(screen.getByRole("link", { name: "Order Eclipse Glasses" })).toHaveAttribute(
      "href",
      "#order-eclipse-glasses",
    );
    expect(screen.getByRole("link", { name: "View Eclipse Tours" })).toHaveAttribute(
      "href",
      "/trips?title=eclipse",
    );
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(screen.getByText("2 Aug 2027")).toBeInTheDocument();
    expect(screen.getByText("ISO 12312-2")).toBeInTheDocument();
    expect(screen.getByText("6m 22s")).toBeInTheDocument();
    expect(screen.getByText("Cairo · Luxor · Aswan")).toBeInTheDocument();
  });

  it("renders sales pack tiers, ordering steps, sticky order form sidebar, and bottom help form", () => {
    render(<SolarEclipseGlassesPage page={page} event={null} tours={tours} locale="en" />);
    expect(screen.getByText("Order Options for Travelers, Families & Groups")).toBeInTheDocument();
    expect(screen.getByText("Solo & Couple Packs")).toBeInTheDocument();
    expect(screen.getByText("Family & Small Group Packs")).toBeInTheDocument();
    expect(screen.getByText("Bulk, Cruise & Event Orders")).toBeInTheDocument();
    expect(screen.getByText("How Ordering & Coordination in Egypt Works")).toBeInTheDocument();
    expect(document.getElementById("order-eclipse-glasses")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Order ISO 12312-2 Eclipse Glasses" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Request Quote & Availability" })).toBeInTheDocument();
    expect(document.querySelector(".home-help-panel-v2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Contact Now" })).toBeInTheDocument();
  });

  it("renders 5 viewing phases with explicit glasses guidance", () => {
    render(<SolarEclipseGlassesPage page={page} event={null} tours={tours} locale="en" />);
    expect(screen.getByText("1. Partial Eclipse Begins")).toBeInTheDocument();
    expect(screen.getByText("3. Totality (Luxor Path Only)")).toBeInTheDocument();
    expect(screen.getAllByText("Glasses ON")).toHaveLength(4);
    expect(screen.getByText("Glasses OFF · Totality Only")).toBeInTheDocument();
  });

  it("renders ISO checklist, Safe vs Never Safe, optics warning, and Egypt regions table", () => {
    render(<SolarEclipseGlassesPage page={page} event={null} tours={tours} locale="en" />);
    expect(screen.getByText(/Confirm the ISO 12312-2 standard mark/)).toBeInTheDocument();
    expect(screen.getByText("Safe Viewing Methods")).toBeInTheDocument();
    expect(screen.getByText("Never Safe for Direct Viewing")).toBeInTheDocument();
    expect(screen.getByText("Optics & Photography Safety")).toBeInTheDocument();
    expect(screen.getByText("Luxor & Karnak")).toBeInTheDocument();
    expect(screen.getByText("Aswan & Southern Nile")).toBeInTheDocument();
  });

  it("omits the FAQ section when no Dashboard FAQs exist for this page", () => {
    render(<SolarEclipseGlassesPage page={page} event={null} tours={tours} faqs={[]} locale="en" />);
    expect(document.querySelectorAll("details")).toHaveLength(0);
    expect(screen.queryByRole("heading", { name: "Frequently Asked Questions" })).not.toBeInTheDocument();
  });

  it("renders Dashboard-managed FAQs with sanitized HTML when provided", () => {
    const dashboardFaqs: ApiPage[] = [
      {
        id: 101,
        tag: "pages.solar-eclipse-2027-glasses",
        question: "Dashboard eclipse FAQ?",
        answer: "<p>Answer from Laravel Dashboard.</p>",
      },
    ];
    render(<SolarEclipseGlassesPage page={page} event={null} tours={tours} faqs={dashboardFaqs} locale="en" />);
    expect(screen.getByRole("heading", { name: "Frequently Asked Questions" })).toBeInTheDocument();
    expect(document.querySelectorAll("details")).toHaveLength(1);
    expect(screen.getByText("Dashboard eclipse FAQ?")).toBeInTheDocument();
    expect(screen.getByText("Answer from Laravel Dashboard.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /See more/i })).toHaveAttribute("href", "/faqs");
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

  it("renders the Luxor totality timing schedule with milestone times and total duration", () => {
    render(<SolarEclipseGlassesPage page={page} event={null} tours={tours} locale="en" />);
    expect(
      screen.getByRole("heading", { name: "Luxor Totality Schedule (August 2, 2027)" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Totality begins")).toBeInTheDocument();
    expect(screen.getByText("1:02 PM")).toBeInTheDocument();
    expect(screen.getByText("Maximum eclipse")).toBeInTheDocument();
    expect(screen.getByText("1:05 PM")).toBeInTheDocument();
    expect(screen.getByText("Totality ends")).toBeInTheDocument();
    expect(screen.getByText("1:08 PM")).toBeInTheDocument();
    expect(screen.getByText(/Entire eclipse process/)).toBeInTheDocument();
    expect(screen.getByText("Approximately 2 hours and 46 minutes.")).toBeInTheDocument();
  });

  it("localizes full sales and guide copy and prefixes internal links for fr and de", () => {
    const { unmount } = render(<SolarEclipseGlassesPage page={null} event={null} tours={[]} locale="fr" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Lunettes d'éclipse pour l'Égypte 2027");
    expect(screen.getByText("Options de commande pour voyageurs, familles et groupes")).toBeInTheDocument();
    expect(screen.getByText("Les 5 phases de l'éclipse")).toBeInTheDocument();
    expect(screen.getByText("Méthodes sûres")).toBeInTheDocument();
    expect(screen.getByText("Calendrier de la totalité à Louxor (2 août 2027)")).toBeInTheDocument();
    expect(screen.getByText("Début de la totalité")).toBeInTheDocument();
    expect(screen.getByText("13:02")).toBeInTheDocument();
    expect(screen.getByText("Maximum de l'éclipse")).toBeInTheDocument();
    expect(screen.getByText("13:05")).toBeInTheDocument();
    expect(screen.getByText("Fin de la totalité")).toBeInTheDocument();
    expect(screen.getByText("13:08")).toBeInTheDocument();
    expect(screen.getByText(/Durée totale de l'éclipse/)).toBeInTheDocument();
    expect(screen.getByText("Environ 2 heures et 46 minutes.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voir les circuits éclipse" })).toHaveAttribute(
      "href",
      "/fr/trips?title=eclipse",
    );
    unmount();

    render(<SolarEclipseGlassesPage page={null} event={null} tours={[]} locale="de" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Sonnenfinsternis-Brillen für Ägypten 2027");
    expect(screen.getByText("Bestelloptionen für Reisende, Familien & Gruppen")).toBeInTheDocument();
    expect(screen.getByText("Die 5 Phasen der Sonnenfinsternis")).toBeInTheDocument();
    expect(screen.getByText("Sichere Methoden")).toBeInTheDocument();
    expect(screen.getByText("Totalitäts-Zeitplan für Luxor (2. August 2027)")).toBeInTheDocument();
    expect(screen.getByText("Beginn der Totalität")).toBeInTheDocument();
    expect(screen.getByText("13:02")).toBeInTheDocument();
    expect(screen.getByText("Maximum der Finsternis")).toBeInTheDocument();
    expect(screen.getByText("Ende der Totalität")).toBeInTheDocument();
    expect(screen.getByText("13:08")).toBeInTheDocument();
    expect(screen.getByText(/Gesamter Finsternisverlauf/)).toBeInTheDocument();
    expect(screen.getByText("Etwa 2 Stunden und 46 Minuten.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Finsternis-Touren ansehen" })).toHaveAttribute(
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

describe("mergeUniqueTours", () => {
  it("deduplicates across title and category queries, falls back cleanly, and caps at 4", () => {
    const titleTours = [
      { id: 723, title: "Cairo Eclipse Tour", slug: "cairo-eclipse" } as Tour,
      { id: 719, title: "Luxor Eclipse Tour", slug: "luxor-eclipse" } as Tour,
    ];
    const categoryTours = [
      { id: 719, title: "Luxor Eclipse Tour", slug: "luxor-eclipse" } as Tour,
      { id: 720, title: "Aswan Eclipse Tour", slug: "aswan-eclipse" } as Tour,
      { id: 715, title: "Nile Eclipse Cruise", slug: "nile-eclipse" } as Tour,
      { id: 999, title: "Extra Tour Beyond Limit", slug: "extra-tour" } as Tour,
    ];

    expect(mergeUniqueTours(titleTours, categoryTours, 4).map((t) => t.id)).toEqual([723, 719, 720, 715]);
    expect(mergeUniqueTours([], categoryTours, 4).map((t) => t.id)).toEqual([719, 720, 715, 999]);
  });
});

describe("SolarEclipseOrderForm", () => {
  it("validates missing required fields inline without calling apiPost", async () => {
    const ui = render(<SolarEclipseOrderForm locale="en" />);
    await waitFor(() => expect(screen.getByRole("button", { name: "Request Quote & Availability" })).toBeEnabled());

    fireEvent.submit(ui.container.querySelector("form")!);

    expect(apiPost).not.toHaveBeenCalled();
    expect(screen.getAllByRole("alert").length).toBeGreaterThanOrEqual(4);
  });

  it("submits sales order inquiry to Laravel contact-requests and redirects to /thankful", async () => {
    const ui = render(<SolarEclipseOrderForm locale="en" />);
    const submitBtn = screen.getByRole("button", { name: "Request Quote & Availability" });
    await waitFor(() => expect(submitBtn).toBeEnabled());

    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: "Hatem Test" } });
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: "hatem@example.com" } });
    fireEvent.pointerDown(screen.getByRole("button", { name: "Nationality" }), {
      button: 0,
      ctrlKey: false,
    });
    fireEvent.click(await screen.findByRole("menuitem", { name: "Egypt" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Phone number without country code" }), {
      target: { value: "1012345678" },
    });
    fireEvent.change(screen.getByLabelText(/Pack Size/i), {
      target: { value: "5–15 pairs (Family / Small Group)" },
    });
    fireEvent.change(screen.getByLabelText(/City, Hotel or Delivery Notes/i), {
      target: { value: "Arriving in Luxor Aug 1" },
    });

    fireEvent.submit(ui.container.querySelector("form")!);

    await waitFor(() =>
      expect(apiPost).toHaveBeenCalledWith(
        "contact-requests",
        {
          name: "Hatem Test",
          email: "hatem@example.com",
          phone: "+201012345678",
          country: "Egypt",
          subject: "Solar Eclipse 2027 Glasses Order Inquiry",
          message: "[Order Pack: 5–15 pairs (Family / Small Group)]\nArriving in Luxor Aug 1",
          type: "form_contact",
        },
        "en",
      ),
    );
    expect(push).toHaveBeenCalledWith("/thankful");
  });
});
