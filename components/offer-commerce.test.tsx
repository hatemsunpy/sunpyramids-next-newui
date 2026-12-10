import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { TourBookingCard } from "@/components/tour/TourBookingCard";
import { CartFlow } from "@/components/CustomerFlows";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

beforeEach(() => {
  vi.spyOn(Date, "now").mockReturnValue(Date.parse("2030-01-01T12:00:00Z"));
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it.each([
  ["2030-01-01T00:00:00Z", "$100.00", "$80.00"],
  ["2030-01-02T00:00:00Z", "$80.00", null],
])("booking panel respects API expiry %s", (offer_end_date, current, absent) => {
  const { container } = render(<TourBookingCard
    tour={{ title: "Synthetic booking offer", adult_price: 100, offer: 20, offer_end_date }}
    locale="en" selectedOptions={[]} onSelectedOptionsChange={() => {}}
  />);
  expect(container.querySelector(".tour-price-current")).toHaveTextContent(current);
  expect(container.querySelector(".tour-mobile-booking-bar strong")).toHaveTextContent(current);
  if (absent) {
    expect(screen.queryByText(absent)).not.toBeInTheDocument();
    expect(container.querySelector(".tour-price-original")).toBeNull();
  } else {
    expect(container.querySelector(".tour-price-original")).toHaveTextContent("$100.00");
  }
});

it.each([
  ["2030-01-01T00:00:00Z", "$250.00", "$200.00"],
  ["2030-01-02T00:00:00Z", "$200.00", "$250.00"],
])("cart estimates respect API expiry %s while preserving passenger rates", async (offer_end_date, expected, absent) => {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ status: true, data: [{
    id: 1, type: "tour", adults: 2, children: 1,
    tour: { id: 2, title: "Synthetic cart offer", adult_price: 100, child_price: 50, offer: 20, offer_end_date },
  }] }), { status: 200 })));
  render(<CartFlow />);
  expect((await screen.findAllByText(expected)).length).toBeGreaterThan(0);
  expect(screen.queryByText(absent)).not.toBeInTheDocument();
});

// Parity fixture modelled on the Giza-like tour from QA #60: the pricing group
// is selected by adults only (2 adults -> 2..3 group: 74 * 2 + 30 = 178), and
// each add-on uses its own 2..2 group (Horse Ride 15 * 2 + 10 = 40, Sound &
// Light 55 * 2 + 20 = 130 -> 170 add-ons -> 348 total).
const gizaTour = {
  id: 7,
  title: "Giza-like tour",
  adult_price: 123,
  child_price: 30,
  pricing_groups: [{ from: 2, to: 3, price: 74, child_price: 30 }],
};

const gizaOptions = [
  {
    id: 1,
    name: "Horse Ride",
    adult_price: 20,
    child_price: 10,
    pricing_groups: [
      { from: 2, to: 2, price: 15, child_price: 10 },
      { from: 3, to: 100, price: 15, child_price: 10 },
    ],
  },
  {
    id: 2,
    name: "Sound & Light",
    adult_price: 70,
    child_price: 30,
    pricing_groups: [
      { from: 2, to: 2, price: 55, child_price: 20 },
      { from: 3, to: 100, price: 45, child_price: 20 },
    ],
  },
];

const gizaCartItem = (tour: any) => ({
  id: 1,
  type: "tour",
  adults: 2,
  children: 1,
  tour: { ...tour, options: gizaOptions },
  options: gizaOptions,
});

function renderGizaBookingCard(tour: any) {
  return render(
    <TourBookingCard
      tour={{ ...tour, options: gizaOptions }}
      locale="en"
      selectedOptions={[1, 2]}
      onSelectedOptionsChange={() => {}}
    />,
  );
}

function setTwoAdultsOneChild() {
  fireEvent.click(screen.getByRole("button", { name: "Increase Adults (12+)" }));
  fireEvent.click(screen.getByRole("button", { name: "Increase Children (3 - 11)" }));
}

// Endpoint-aware stub so CartFlow can resolve cart/list (and checkout can read
// currencies/countries) from the same fixture.
function stubGizaCart(tour: any) {
  vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => {
    const path = new URL(String(input)).pathname;
    const endpoint = path.replace(/^\/api\//, "");
    const data =
      endpoint === "cart/list" ? [gizaCartItem(tour)]
        : endpoint === "currencies" ? [{ id: 1, title: "US Dollar", name: "USD", symbol: "$", exchange_rate: 1 }]
        : endpoint === "countries" ? [{ id: 50, name: "Egypt", code: "EG", phone_code: "+20", length: 10 }]
        : [];
    return new Response(JSON.stringify({ status: true, data }), { status: 200 });
  }));
}

it.each([
  ["offer 0", 0, undefined],
  ["expired offer", 5, "2030-01-01T00:00:00Z"],
])("Giza-like tour without an active offer shows the same total on card, cart, and checkout (%s)", async (_label, offer, offer_end_date) => {
  const tour = { ...gizaTour, offer, offer_end_date };

  const booking = renderGizaBookingCard(tour);
  setTwoAdultsOneChild();
  expect(booking.container.querySelector(".tour-booking-total strong")).toHaveTextContent("$348.00");
  cleanup();

  stubGizaCart(tour);
  const cart = render(<CartFlow />);
  await waitFor(() => expect(cart.container.querySelector(".total-amount")).toHaveTextContent("$348.00"));
  cleanup();

  stubGizaCart(tour);
  const checkout = render(<CartFlow checkout />);
  await waitFor(() => expect(checkout.container.querySelector(".total-amount")).toHaveTextContent("$348.00"));
});

it("Giza-like tour with an active 5% offer discounts passengers only, matching card, cart, and checkout", async () => {
  const tour = { ...gizaTour, offer: 5, offer_end_date: "2030-01-02T00:00:00Z" };

  const booking = renderGizaBookingCard(tour);
  setTwoAdultsOneChild();
  // 178 * 0.95 = 169.10 passengers + 170.00 add-ons = 339.10
  expect(booking.container.querySelector(".tour-booking-total strong")).toHaveTextContent("$339.10");
  cleanup();

  stubGizaCart(tour);
  const cart = render(<CartFlow />);
  await waitFor(() => expect(cart.container.querySelector(".total-amount")).toHaveTextContent("$339.10"));
  cleanup();

  stubGizaCart(tour);
  const checkout = render(<CartFlow checkout />);
  await waitFor(() => expect(checkout.container.querySelector(".total-amount")).toHaveTextContent("$339.10"));
});
