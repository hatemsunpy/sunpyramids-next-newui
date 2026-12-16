import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { RentalEstimate } from "./RentalEstimate";

vi.mock("./CurrencyProvider", () => ({
  useCurrency: () => ({ selected: { name: "EUR" }, format: (value: number) => "€" + (value * 0.5).toFixed(2) }),
}));

afterEach(cleanup);
const band = { from: 1, to: 3, car_type: "Test car", oneway_price: 12, rounded_price: 23 };
const route = { pickup_location_id: 9, destination_id: 8, prices: [
  band, { ...band, from: 4, to: 12, car_type: "Test van", oneway_price: 20, rounded_price: 39 },
] };
const props = { pickup: "8", destination: "9", passengers: 3, roundTrip: false, locale: "en" as const, route };

it("uses the supplied tiers and return price in the selected currency for either direction", () => {
  const { rerender } = render(<RentalEstimate {...props} />);
  const status = screen.getByRole("status");
  expect(status).toHaveTextContent("Test car");
  expect(status).toHaveTextContent("€6.00 EUR");
  rerender(<RentalEstimate {...props} passengers={4} roundTrip />);
  expect(status).toHaveTextContent("Test van");
  expect(status).toHaveTextContent("€19.50 EUR");
  rerender(<RentalEstimate {...props} pickup="9" destination="8" passengers={12} />);
  expect(status).toHaveTextContent("€10.00 EUR");
  rerender(<RentalEstimate {...props} passengers={13} />);
  expect(status).toHaveTextContent("No vehicle listed");
  expect(status).not.toHaveTextContent("€");
  const contactLink = within(status).getByRole("link", { name: "Contact us" });
  expect(contactLink).toHaveAttribute("href", "/contact-us");
  rerender(<RentalEstimate {...props} passengers={13} locale="fr" />);
  expect(within(status).getByRole("link", { name: "Contactez-nous" })).toHaveAttribute("href", "/fr/contact-us");
});

it.each([undefined, { ...route, destination_id: 7 }, { ...route, prices: [] },
  { ...route, prices: [band, band] }, { ...route, prices: [{ ...band, oneway_price: 0 }] },
])("does not quote missing, unrelated, ambiguous or invalid data", candidate => {
  render(<RentalEstimate {...props} route={candidate} />);
  expect(screen.getByRole("status")).toHaveTextContent("Price unavailable");
});
