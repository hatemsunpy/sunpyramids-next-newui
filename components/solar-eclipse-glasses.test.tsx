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
import { solarEclipseGlassesCopy } from "@/components/solar-eclipse-glasses-copy";
import { apiGet, apiPost } from "@/lib/client-api";
import type { ApiPage, Locale, Tour } from "@/types/api";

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
  short_description: "One frame for 2 August at Karnak, for the Egyptian sun, and for home.",
  content: "<p>Dynamic CMS content here.</p>",
  gallery: ["https://example.com/img1.jpg"],
};

const tours: Tour[] = [
  { id: 1, title: "Eclipse Tour Luxor", slug: "eclipse-tour-luxor" } as Tour,
];

describe("SolarEclipseGlassesPage", () => {
  it("renders hero title, price badge, campaign CTAs, breadcrumbs, and 4 key facts below hero", () => {
    render(<SolarEclipseGlassesPage page={page} event={null} tours={tours} locale="en" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Solar Eclipse Glasses Guide");
    expect(screen.getAllByText("USD 230").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByRole("link", { name: "Reserve on WhatsApp" })).toHaveAttribute(
      "href",
      expect.stringContaining("201095888830"),
    );
    expect(screen.getByRole("link", { name: "See our eclipse tours" })).toHaveAttribute(
      "href",
      "/trips?title=eclipse",
    );
    expect(screen.getByRole("link", { name: "Reserve Your Set" })).toHaveAttribute(
      "href",
      "#order-eclipse-glasses",
    );
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(screen.getByText("2 Aug 2027 · Karnak")).toBeInTheDocument();
    expect(screen.getByText("6m 22s")).toBeInTheDocument();
    expect(screen.getAllByText("Meets ISO 12312-2:2015").length).toBeGreaterThan(0);
    expect(screen.getByText("USD 230 · Pre-order by 1 Jul")).toBeInTheDocument();
  });

  it("renders all 4 brochure eyewear images, interactive mode tabs, and In the Box checklist", () => {
    render(<SolarEclipseGlassesPage page={page} event={null} tours={tours} locale="en" />);
    expect(screen.getByRole("heading", { name: "One Frame, Three Ways to Wear It" })).toBeInTheDocument();

    const imgs = Array.from(document.querySelectorAll('img[src*="/images/eclipse-eyewear/"]')).map((img) =>
      img.getAttribute("src"),
    );
    expect(imgs).toEqual(
      expect.arrayContaining([
        "/images/eclipse-eyewear/mode-eclipse.webp",
        "/images/eclipse-eyewear/mode-daywear.webp",
        "/images/eclipse-eyewear/mode-evening.webp",
        "/images/eclipse-eyewear/frame-flatlay.webp",
      ]),
    );

    const daywearTab = screen.getByRole("tab", { name: "Daywear" });
    fireEvent.click(daywearTab);
    expect(daywearTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText(/Clip on the polarized UV400 overlay/i)).toBeInTheDocument();

    const eveningTab = screen.getByRole("tab", { name: "Evening" });
    fireEvent.click(eveningTab);
    expect(eveningTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText(/32 g recycled acetate frame indoors/i)).toBeInTheDocument();
    expect(screen.getByText("Felt-lined hard protective carrying case")).toBeInTheDocument();
  });

  it("synchronizes Noir/Tortie finish two-way between showcase switcher and sticky order form", () => {
    render(<SolarEclipseGlassesPage page={page} event={null} tours={tours} locale="en" />);
    const tortieBtn = screen.getByRole("button", { name: /Tortie/i });
    const tortieRadio = screen.getByRole("radio", { name: /^Tortie$/i });
    const noirRadio = screen.getByRole("radio", { name: /^Noir$/i });

    expect(noirRadio).toBeChecked();
    fireEvent.click(tortieBtn);
    expect(tortieBtn).toHaveAttribute("aria-pressed", "true");
    expect(tortieRadio).toBeChecked();

    fireEvent.click(noirRadio);
    expect(noirRadio).toBeChecked();
    expect(tortieBtn).toHaveAttribute("aria-pressed", "false");
  });

  it("renders Safety You Can Trust (ORLAB, AAS, Official HALO partner without HALO links), Specs, Ordering & Bottom Form", () => {
    render(<SolarEclipseGlassesPage page={page} event={null} tours={tours} locale="en" />);
    expect(screen.getByRole("heading", { name: "Safety You Can Trust" })).toBeInTheDocument();
    expect(screen.getByText("0.00055%")).toBeInTheDocument();
    expect(screen.getByText("AAS-Listed")).toBeInTheDocument();
    expect(screen.getByText(/ORLAB, the Optics & Radiometry Laboratory at UNSW Sydney/i)).toBeInTheDocument();
    expect(screen.getByText(/Official HALO partner/i)).toBeInTheDocument();
    expect(screen.getByText("The Eclipse Eyewear Set (HALO Phoenix)")).toBeInTheDocument();
    expect(screen.getByText(/Lens 49 mm · Bridge 21 mm · Temple 142 mm/i)).toBeInTheDocument();
    expect(screen.getByText(/Pre-order deadline: 1 July 2027/i)).toBeInTheDocument();
    expect(screen.getByText("Not travelling with Sun Pyramids Tours?")).toBeInTheDocument();
    expect(document.getElementById("order-eclipse-glasses")).toBeInTheDocument();
    expect(document.querySelector(".home-help-panel-v2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Contact Now" })).toBeInTheDocument();
    expect(
      screen.getByText(/Only the silver eclipse overlay is for looking at the Sun\./i),
    ).toBeInTheDocument();
  });

  it("renders 5 viewing phases and Luxor totality schedule with exact milestone times", () => {
    render(<SolarEclipseGlassesPage page={page} event={null} tours={tours} locale="en" />);
    expect(screen.getByText("Luxor Totality Schedule (August 2, 2027)")).toBeInTheDocument();
    expect(screen.getByText("Totality begins")).toBeInTheDocument();
    expect(screen.getByText("1:02 PM")).toBeInTheDocument();
    expect(screen.getByText("Maximum eclipse")).toBeInTheDocument();
    expect(screen.getByText("1:05 PM")).toBeInTheDocument();
    expect(screen.getByText("Totality ends")).toBeInTheDocument();
    expect(screen.getByText("1:08 PM")).toBeInTheDocument();
    expect(screen.getByText("Entire eclipse process:")).toBeInTheDocument();
    expect(screen.getByText("Approximately 2 hours and 46 minutes.")).toBeInTheDocument();
    expect(screen.getByText("1. Partial Eclipse Begins")).toBeInTheDocument();
    expect(screen.getByText("3. Totality (Luxor Path Only)")).toBeInTheDocument();
    expect(screen.getAllByText("Silver Overlay ON")).toHaveLength(4);
    expect(screen.getByText("Filter OFF · Totality Only")).toBeInTheDocument();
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

  it("localizes full campaign copy and internal links cleanly for fr and de", () => {
    const { unmount } = render(<SolarEclipseGlassesPage page={null} event={null} tours={[]} locale="fr" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Lunettes d'éclipse pour l'Égypte 2027");
    expect(screen.getByText("Une monture, trois façons de la porter")).toBeInTheDocument();
    expect(screen.getByText("Calendrier de la totalité à Louxor (2 août 2027)")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voir nos circuits éclipse" })).toHaveAttribute(
      "href",
      "/fr/trips?title=eclipse",
    );
    unmount();

    render(<SolarEclipseGlassesPage page={null} event={null} tours={[]} locale="de" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Sonnenfinsternis-Brillen für Ägypten 2027");
    expect(screen.getByText("Ein Rahmen, drei Tragevarianten")).toBeInTheDocument();
    expect(screen.getByText("Totalitäts-Zeitplan für Luxor (2. August 2027)")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Finsternis-Touren ansehen" })).toHaveAttribute(
      "href",
      "/de/trips?title=eclipse",
    );
  });

  it("contains zero banned compliance terms or links to haloeclipse.com across all 7 locales", () => {
    const serialized = JSON.stringify(solarEclipseGlassesCopy);
    expect(serialized).not.toMatch(/certif|zertifiziert|认证|nasa approved|aas approved|100% safe|haloeclipse\.com/i);

    const locales: Locale[] = ["en", "fr", "de", "it", "pt", "es", "zh"];
    for (const loc of locales) {
      const { container, unmount } = render(<SolarEclipseGlassesPage page={null} event={null} tours={[]} locale={loc} />);
      expect(container.textContent || "").not.toMatch(/certif|zertifiziert|认证|nasa approved|aas approved|100% safe|free glasses included|countdown|limited stock/i);
      const haloLinks = Array.from(container.querySelectorAll("a")).filter((a) =>
        (a.getAttribute("href") || "").includes("haloeclipse"),
      );
      expect(haloLinks).toHaveLength(0);
      unmount();
    }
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
  it("validates missing required fields inline and updates live USD total on quantity selection", async () => {
    const ui = render(<SolarEclipseOrderForm locale="en" />);
    const submitBtn = screen.getByRole("button", { name: "Reserve Your Set" });
    await waitFor(() => expect(submitBtn).toBeEnabled());

    const qtySelect = screen.getByLabelText("Number of Sets");
    fireEvent.change(qtySelect, { target: { value: "3" } });
    expect(screen.getByText("USD 690")).toBeInTheDocument();

    fireEvent.change(qtySelect, { target: { value: "10+" } });
    expect(screen.getByText("USD 2,300+ (confirmed on inquiry)")).toBeInTheDocument();

    fireEvent.submit(ui.container.querySelector("form")!);

    expect(apiPost).not.toHaveBeenCalled();
    expect(screen.getAllByRole("alert").length).toBeGreaterThanOrEqual(4);
  });

  it("submits eyewear set order inquiry to Laravel contact-requests and redirects to /thankful", async () => {
    const ui = render(<SolarEclipseOrderForm locale="en" />);
    const submitBtn = screen.getByRole("button", { name: "Reserve Your Set" });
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
    fireEvent.change(screen.getByLabelText("Number of Sets"), {
      target: { value: "2" },
    });
    fireEvent.click(screen.getByRole("radio", { name: "Tortie" }));
    fireEvent.click(screen.getByRole("radio", { name: /pre-pay & collect/i }));
    fireEvent.change(screen.getByLabelText(/Arrival Date, Hotel or Delivery Notes/i), {
      target: { value: "Collect at Giza office" },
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
          message:
            "[Product: The Eclipse Eyewear Set | Sets: 2 | Finish: Tortie | Booked with Sun Pyramids: No | Est. Total: USD 460]\nCollect at Giza office",
          type: "form_contact",
        },
        "en",
      ),
    );
    expect(push).toHaveBeenCalledWith("/thankful");
  });
});
