import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TourBookingCard } from "@/components/tour/TourBookingCard";
import { TourHero } from "@/components/tour/TourHero";
import { TourSeasonPrices } from "@/components/tour/TourSeasonPrices";
import type { Tour } from "@/types/api";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2030-01-01T12:00:00Z"));
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ data: [] }))));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("shows the API starting price without a group label and keeps the live adult rate in the booking card", () => {
  const tour: Tour = {
    title: "Synthetic group tour",
    adult_price: 120,
    start_from: "43",
    pricing_groups: [{ from: 5, to: 20, price: 43, child_price: 20 }],
  };
  const { container } = render(<>
    <TourHero tour={tour} title={tour.title!} />
    <TourBookingCard tour={tour} locale="en" selectedOptions={[]} onSelectedOptionsChange={() => {}} />
  </>);

  expect(container.querySelector(".tour-hero-price-amount")).toHaveTextContent("$43.00");
  expect(screen.queryByText(/Group size/)).not.toBeInTheDocument();
  expect(container.querySelector(".tour-price-current")).toHaveTextContent("$120.00");
  expect(screen.getByText("$120.00 per adult")).toBeVisible();

  for (let adults = 1; adults < 5; adults += 1) {
    fireEvent.click(screen.getByRole("button", { name: "Increase Adults (12+)" }));
  }
  expect(container.querySelector(".tour-price-current")).toHaveTextContent("$215.00");
  expect(screen.getByText("$43.00 per adult")).toBeVisible();
});

it("updates the adult rate for the selected date and applies the same active offer as the booking total", () => {
  const tour: Tour = {
    id: 1,
    title: "Synthetic seasonal discount tour",
    adult_price: 100,
    child_price: 50,
    offer: 20,
    offer_end_date: "2030-01-02T12:00:00Z",
    seasons: [{
      calender_availability: {
        day_numbers: [1], day_names: ["tuesday"], month_names: ["january"], years_numbers: [2030],
      },
      pricing_groups: [{ from: 1, to: 10, price: 150, child_price: 60 }],
    }],
  };
  const { container } = render(<TourBookingCard tour={tour} locale="en"
    selectedOptions={[]} onSelectedOptionsChange={() => {}} />);

  fireEvent.click(screen.getByRole("button", { name: "Increase Children (3 - 11)" }));
  expect(container.querySelector(".tour-price-current")).toHaveTextContent("$120.00");
  expect(screen.getByText("$80.00 per adult")).toBeVisible();

  fireEvent.click(screen.getByPlaceholderText("Select date"));
  const dateCells = [...container.querySelectorAll<HTMLButtonElement>(".flowbite-datepicker-cell:not(.is-other-month)")];
  fireEvent.click(dateCells.find((button) => button.textContent === "1")!);
  expect(container.querySelector(".tour-price-current")).toHaveTextContent("$168.00");
  expect(screen.getByText("$120.00 per adult")).toBeVisible();
});

it("keeps a valid base rate when the API starting price is zero", () => {
  const { container } = render(<TourHero tour={{ start_from: 0, adult_price: 120 }} title="Synthetic standard tour" />);
  expect(container.querySelector(".tour-hero-price-amount")).toHaveTextContent("$120.00");
  expect(screen.queryByText(/Group size/)).not.toBeInTheDocument();
});

it("keeps gaps in the season dates and distinguishes quote-only rates from priced groups", () => {
  render(<TourSeasonPrices seasons={[{
    calender_availability: { day_numbers: [7, 2, 1, 5, 6, 1], month_names: ["july"], years_numbers: [2030] },
    pricing_groups: [{ from: 1, to: 1, price: "0.00" }, { from: 2, to: 4, price: 85 }],
  }]} />);

  expect(screen.getByRole("heading", { name: "(1–2, 5–7) Jul 2030" })).toBeVisible();
  expect(screen.getByText("Rates are available upon request through our operator.")).toBeVisible();
  expect(screen.getByText("$85.00")).toBeVisible();
  expect(screen.queryByText("$0.00")).not.toBeInTheDocument();
});

it("closes the calendar before the mobile booking panel and returns focus to the date field", () => {
  const { container } = render(<TourBookingCard tour={{ adult_price: 100 }} locale="en"
    selectedOptions={[]} onSelectedOptionsChange={() => {}} />);
  fireEvent.click(container.querySelector<HTMLButtonElement>(".tour-mobile-booking-bar button")!);
  const dateField = screen.getByPlaceholderText("Select date");
  fireEvent.keyDown(dateField, { key: "Enter" });
  expect(screen.getByRole("dialog", { name: "Calendar picker" })).toBeInTheDocument();
  const nextMonth = screen.getByRole("button", { name: "Next" });
  nextMonth.focus();
  fireEvent.keyDown(nextMonth, { key: "Escape" });

  expect(screen.queryByRole("dialog", { name: "Calendar picker" })).not.toBeInTheDocument();
  expect(screen.getByRole("dialog", { name: "Book this tour" })).toBeInTheDocument();
  expect(dateField).toHaveFocus();
  fireEvent.keyDown(dateField, { key: "Escape" });
  expect(screen.queryByRole("dialog", { name: "Book this tour" })).not.toBeInTheDocument();
});

it.each([
  { adult_price: 0 },
  { adult_price: "0" },
  { adult_price: 100, is_inquiry: true },
])("shows availability inquiries instead of checkout for %j", (pricing) => {
  const tour = { id: 1, title: "Synthetic inquiry tour", ...pricing };
  const { container } = render(<>
    <TourHero tour={tour} title={tour.title} />
    <TourBookingCard tour={tour} locale="en" selectedOptions={[]} onSelectedOptionsChange={() => {}} />
  </>);

  expect(container.querySelector(".tour-hero-inquiry")).toHaveTextContent("On request");
  expect(screen.getByRole("heading", { name: "Contact Us For Checking Availability" })).toBeInTheDocument();
  expect(screen.getByRole("textbox", { name: "Full Name" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /Book now/ })).not.toBeInTheDocument();
  expect(screen.queryByText("$0.00")).not.toBeInTheDocument();
  expect(screen.queryByText(/per adult/)).not.toBeInTheDocument();
});

// Regression: selecting a zero-priced season previously left a $0 checkout open.
it("switches a zero-priced season to inquiry and restores the booking when the date is cleared", () => {
  const tour: Tour = {
    id: 1, title: "Synthetic seasonal tour", adult_price: 100,
    options: [{ id: 5, name: "Synthetic transfer", adult_price: 45 }],
    seasons: [{
      calender_availability: {
        day_numbers: [1], day_names: ["tuesday"], month_names: ["january"], years_numbers: [2030],
      },
      pricing_groups: [{ from: 1, to: 10, price: "0", child_price: 0 }],
    }],
  };
  const { container } = render(<>
    <TourSeasonPrices seasons={tour.seasons!} />
    <TourBookingCard tour={tour} locale="en" selectedOptions={[5]} onSelectedOptionsChange={() => {}} />
  </>);
  expect(screen.getByText("Rates are available upon request through our operator.")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Increase Adults (12+)" }));
  expect(container.querySelector(".tour-price-current")).toHaveTextContent("$200.00");
  fireEvent.click(container.querySelector<HTMLButtonElement>(".tour-mobile-booking-bar button")!);
  fireEvent.click(screen.getByPlaceholderText("Select date"));
  const day = [...container.querySelectorAll<HTMLButtonElement>(
    ".flowbite-datepicker-cell:not(.is-other-month)",
  )].find((button) => button.textContent === "1")!;
  fireEvent.click(day);

  expect(screen.getByRole("heading", { name: "Contact Us For Checking Availability" })).toBeInTheDocument();
  expect(screen.getByText("2030-01-01")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /Book now/ })).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Check availability/ })).toBeInTheDocument();
  expect(screen.getByRole("dialog", { name: "Check tour availability" })).toBeInTheDocument();
  expect(document.body.style.overflow).toBe("hidden");

  fireEvent.click(screen.getByRole("button", { name: "Change inquiry date" }));
  expect(screen.queryByRole("heading", { name: "Contact Us For Checking Availability" })).not.toBeInTheDocument();
  expect(screen.getByPlaceholderText("Select date")).toHaveValue("");
  expect(container.querySelector(".tour-price-current")).toHaveTextContent("$200.00");
  expect(container.querySelector(".tour-mobile-booking-bar strong")).toHaveTextContent("$290.00");
  expect(screen.getByRole("dialog", { name: "Book this tour" })).toBeInTheDocument();
  fireEvent.keyDown(window, { key: "Escape" });
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(document.body.style.overflow).toBe("");
});
