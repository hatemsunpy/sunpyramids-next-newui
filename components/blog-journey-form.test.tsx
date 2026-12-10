import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { BlogJourneyForm } from "@/components/BlogJourneyForm";
import { apiGet, apiPost, getCookie } from "@/lib/client-api";
import { emitGenerateLead } from "@/lib/analytics/datalayer";
import type { ApiPage } from "@/types/api";

const push = vi.fn();

vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/lib/client-api", () => ({
  apiGet: vi.fn(),
  apiPost: vi.fn(),
  getCookie: vi.fn(),
}));
vi.mock("@/lib/recaptcha", () => ({
  generateRecaptchaToken: vi.fn().mockResolvedValue("recaptcha-test-token"),
}));
vi.mock("@/lib/analytics/datalayer", () => ({
  emitGenerateLead: vi.fn(),
}));

const DESTINATIONS: ApiPage[] = [
  { id: 1, slug: "cairo", title: "Cairo" },
  { id: 2, slug: "luxor", title: "Luxor" },
];

function localTodayIso() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

describe("BlogJourneyForm", () => {
  beforeEach(() => {
    vi.mocked(apiGet).mockResolvedValue({
      data: [{ id: 65, name: "Egypt", code: "EG", phone_code: "+20", length: 10 }],
    });
    vi.mocked(apiPost).mockResolvedValue({ status: true });
    vi.mocked(getCookie).mockReturnValue("");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Country lookup unavailable")));
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    vi.unstubAllGlobals();
    window.sessionStorage.clear();
  });

  it("renders all journey fields and enforces traveler stepper bounds", async () => {
    const ui = render(<BlogJourneyForm locale="en" destinations={DESTINATIONS} />);

    expect(screen.getByRole("heading", { name: /PLAN YOUR JOURNEY/i })).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Name *")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("E-mail *")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Select your Nationality" })).toBeInTheDocument();

    const destinationSelect = screen.getByRole("combobox", { name: "Where do you want to go" });
    expect(destinationSelect.querySelectorAll("option")).toHaveLength(3);

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Country calling code: Egypt +20" })).toBeEnabled(),
    );

    expect(screen.getByPlaceholderText("From *")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("To *")).toBeInTheDocument();
    expect(screen.queryByRole("checkbox", { name: /Add flight offer/i })).not.toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Tell us about your dream trip/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Submit/i })).toBeInTheDocument();

    const decAdults = screen.getByRole("button", { name: "Decrease adults" });
    const incAdults = screen.getByRole("button", { name: "Increase adults" });
    const decChildren = screen.getByRole("button", { name: "Decrease children" });
    const incChildren = screen.getByRole("button", { name: "Increase children" });
    const decInfants = screen.getByRole("button", { name: "Decrease infants" });
    const incInfants = screen.getByRole("button", { name: "Increase infants" });

    // Defaults: adults = 2, children = 0, infants = 0
    expect(ui.container.querySelector('input[name="adults"]')).toHaveValue("2");
    expect(ui.container.querySelector('input[name="children"]')).toHaveValue("0");
    expect(ui.container.querySelector('input[name="infants"]')).toHaveValue("0");
    expect(decChildren).toBeDisabled();
    expect(decInfants).toBeDisabled();

    fireEvent.click(decAdults);
    expect(ui.container.querySelector('input[name="adults"]')).toHaveValue("1");
    expect(decAdults).toBeDisabled();

    fireEvent.click(incAdults);
    fireEvent.click(incChildren);
    fireEvent.click(incInfants);
    expect(ui.container.querySelector('input[name="adults"]')).toHaveValue("2");
    expect(ui.container.querySelector('input[name="children"]')).toHaveValue("1");
    expect(ui.container.querySelector('input[name="infants"]')).toHaveValue("1");
  });

  it("posts the exact custom/trips payload, emits lead, and routes to /thankful", async () => {
    const ui = render(<BlogJourneyForm locale="en" destinations={DESTINATIONS} />);
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Country calling code: Egypt +20" })).toBeEnabled(),
    );

    fireEvent.change(screen.getByPlaceholderText("Name *"), {
      target: { value: "Jane Doe" },
    });
    fireEvent.change(screen.getByPlaceholderText("E-mail *"), {
      target: { value: "jane@example.com" },
    });
    fireEvent.change(screen.getByRole("combobox", { name: "Select your Nationality" }), {
      target: { value: "Egypt" },
    });
    fireEvent.change(screen.getByRole("combobox", { name: "Where do you want to go" }), {
      target: { value: "luxor" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "Phone number without country code" }), {
      target: { value: "1012345678" },
    });

    fireEvent.click(screen.getByPlaceholderText("From *"));
    fireEvent.click(screen.getByRole("button", { name: "Today" }));
    fireEvent.click(screen.getByPlaceholderText("To *"));
    fireEvent.click(screen.getByRole("button", { name: "Today" }));

    fireEvent.click(screen.getByRole("button", { name: "Increase adults" }));
    fireEvent.click(screen.getByRole("button", { name: "Increase children" }));
    fireEvent.change(screen.getByPlaceholderText(/Tell us about your dream trip/i), {
      target: { value: "Private Nile cruise" },
    });

    fireEvent.submit(ui.container.querySelector("form")!);

    const today = localTodayIso();
    await waitFor(() =>
      expect(apiPost).toHaveBeenCalledWith(
        "custom/trips",
        {
          destination: "luxor",
          type: "exact_time",
          name: "Jane Doe",
          first_name: "Jane",
          last_name: "Doe",
          phone_number: "+201012345678",
          email: "jane@example.com",
          adults: 3,
          children: 1,
          infants: 0,
          nationality: "Egypt",
          min_person_budget: 1000,
          max_person_budget: 3000,
          flight_offer: false,
          additional_notes: "Private Nile cruise",
          start_date: today,
          end_date: today,
          recaptcha_token: "recaptcha-test-token",
        },
        "en",
        false,
      ),
    );

    expect(emitGenerateLead).toHaveBeenCalledWith("custom_trip");
    const stored = window.sessionStorage.getItem("sunpyramids-handoff:thankful-name");
    expect(stored).not.toBeNull();
    expect(JSON.parse(stored!)).toEqual({
      value: { text: "Jane Doe" },
      expiresAt: expect.any(Number),
    });
    expect(push).toHaveBeenCalledWith("/thankful");
  });

  it.each(["transport failure", "rejected result"])("defaults destination to egypt and stays on the form after %s", async (failure) => {
    if (failure === "transport failure") vi.mocked(apiPost).mockRejectedValue(new Error("Server busy"));
    else vi.mocked(apiPost).mockResolvedValue({ status: false, message: "Server busy" });
    const ui = render(<BlogJourneyForm locale="en" destinations={DESTINATIONS} />);
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Country calling code: Egypt +20" })).toBeEnabled(),
    );

    fireEvent.change(screen.getByPlaceholderText("Name *"), {
      target: { value: "SingleWord" },
    });
    fireEvent.change(screen.getByPlaceholderText("E-mail *"), {
      target: { value: "single@example.com" },
    });
    fireEvent.change(screen.getByRole("combobox", { name: "Select your Nationality" }), {
      target: { value: "Egypt" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "Phone number without country code" }), {
      target: { value: "1012345678" },
    });

    fireEvent.click(screen.getByPlaceholderText("From *"));
    fireEvent.click(screen.getByRole("button", { name: "Today" }));
    fireEvent.click(screen.getByPlaceholderText("To *"));
    fireEvent.click(screen.getByRole("button", { name: "Today" }));

    fireEvent.submit(ui.container.querySelector("form")!);

    await waitFor(() =>
      expect(apiPost).toHaveBeenCalledWith(
        "custom/trips",
        expect.objectContaining({
          destination: "egypt",
          first_name: "SingleWord",
          last_name: "none",
        }),
        "en",
        false,
      ),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent("Server busy");
    expect(push).not.toHaveBeenCalled();
    expect(emitGenerateLead).not.toHaveBeenCalled();
  });
});
