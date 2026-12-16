import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { AccountFlow, CartFlow, PlannerRequestFlow } from "@/components/CustomerFlows";
import { ContactForm } from "@/components/ContactForm";
import { CurrencyProvider } from "@/components/CurrencyProvider";
import { generateRecaptchaToken } from "@/lib/recaptcha";
import { RecaptchaTimeoutError } from "@/lib/recaptcha-timeout";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }), useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/lib/recaptcha", () => ({ generateRecaptchaToken: vi.fn().mockResolvedValue(null) }));

const requests: { endpoint: string; method: string; body: Record<string, unknown> }[] = [];
const countries = [{ id: 50, name: "Egypt", code: "EG", phone_code: "+20", length: 10 }];
const nextReplies = new Map<string, (Response | Promise<Response>)[]>();

beforeEach(() => {
  requests.length = 0;
  nextReplies.clear();
  document.cookie = "sunpyramids-token=test-token; path=/";
  vi.stubGlobal("fetch", vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
    const endpoint = new URL(String(url)).pathname.replace(/^\/api\//, "");
    const method = init?.method || "GET";
    if (method !== "GET") requests.push({ endpoint, method, body: JSON.parse(String(init?.body)) });
    const reply = nextReplies.get(endpoint)?.shift();
    if (reply) return reply;
    const data = endpoint === "countries" ? countries
      : endpoint === "currencies" ? [{ id: 1, title: "US Dollar", name: "USD", symbol: "$", exchange_rate: 1 }]
      : endpoint === "cart/list" ? [{ type: "tour", id: 1, adults: 1, tour: { id: 11, title: "Fixture tour", adult_price: 100 } }]
      : endpoint === "profile/me" ? { name: "Test Guest", email: "guest@example.com", phone: "+20 1012345678" }
      : endpoint === "bookings" && method === "GET" ? { data: [{ id: 59, title: "Fixture tour" }] }
      : endpoint.startsWith("locations") ? { data: [{ id: 1, name: "Pickup" }] }
      : endpoint === "car/rental/available/destinations" ? [{ id: 2, name: "Dropoff" }]
      : [];
    return new Response(JSON.stringify({ status: true, data }), { status: 200 });
  }));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  window.sessionStorage.clear();
  window.localStorage.clear();
  document.cookie = "sunpyramids-token=; path=/; max-age=0";
});

function fill(form: HTMLFormElement, name: string, value: string) {
  fireEvent.change(form.querySelector(`[name="${name}"]`)!, { target: { value } });
}

async function fillPhone() {
  await waitFor(() => expect(screen.getByRole("button", { name: "Country calling code: Egypt +20" })).toBeEnabled());
  fireEvent.change(screen.getByRole("textbox", { name: "Phone number without country code" }), { target: { value: "1012345678" } });
}

it("sends the full phone through the real contact API client and resets the field on success", async () => {
  const ui = render(<ContactForm />);
  const form = ui.container.querySelector("form")!;
  await fillPhone();
  fill(form, "name", "Test Guest");
  fill(form, "email", "guest@example.com");
  fill(form, "country", "Egypt");
  fill(form, "message", "Please contact me.");
  fireEvent.submit(form);
  await waitFor(() => expect(requests).toContainEqual(expect.objectContaining({
    endpoint: "contact-requests", method: "POST", body: expect.objectContaining({ phone: "+201012345678" }),
  })));
  await waitFor(() => expect(screen.getByRole("textbox", { name: "Phone number without country code" })).toHaveValue(""));
});

it("sends the full checkout phone with the existing booking fields", async () => {
  const ui = render(<CurrencyProvider><CartFlow checkout /></CurrencyProvider>);
  const form = ui.container.querySelector(".checkout-form-container") as HTMLFormElement;
  await fillPhone();
  fill(form, "fullName", "Test Guest");
  fill(form, "email", "guest@example.com");
  fill(form, "country", "Egypt");
  fill(form, "state", "Cairo");
  expect(form.checkValidity()).toBe(true);
  fireEvent.submit(form);
  await waitFor(() => expect(requests).toContainEqual(expect.objectContaining({
    endpoint: "bookings", method: "POST", body: expect.objectContaining({ phone: "+201012345678", currency_id: 1, payment_method_id: 9 }),
  })));
});

it("shows the Laravel booking reference in the signed-in booking list", async () => {
  render(<AccountFlow view="bookings" />);
  expect(await screen.findByText("#59")).toBeVisible();
});

it("keeps the profile API phone unchanged when saving other details, and sends a full edited number", async () => {
  const ui = render(<AccountFlow />);
  await waitFor(() => expect(screen.getByRole("button", { name: "Country calling code: Egypt +20" })).toBeEnabled());
  const form = ui.container.querySelector(".account-form") as HTMLFormElement;
  fireEvent.submit(form);
  await waitFor(() => expect(requests).toContainEqual(expect.objectContaining({
    endpoint: "profile", method: "PATCH", body: expect.objectContaining({ phone: "+20 1012345678" }),
  })));
  fireEvent.change(screen.getByRole("textbox", { name: "Phone number without country code" }), { target: { value: "1098765432" } });
  fireEvent.submit(form);
  await waitFor(() => expect(requests).toContainEqual(expect.objectContaining({
    endpoint: "profile", method: "PATCH", body: expect.objectContaining({ phone: "+201098765432" }),
  })));
});

it("can retry a custom-trip request after verification times out and send the full phone number", async () => {
  vi.mocked(generateRecaptchaToken)
    .mockRejectedValueOnce(new RecaptchaTimeoutError())
    .mockResolvedValueOnce("retry-token");
  const ui = render(<CurrencyProvider><PlannerRequestFlow route="make-your-trip" /></CurrencyProvider>);
  await fillPhone();
  const form = ui.container.querySelector("form")!;
  fill(form, "fullName", "Test Guest");
  fill(form, "email", "guest@example.com");
  fireEvent.click(form.querySelector('input[value="not_sure"]')!);
  fill(form, "days", "5");
  fireEvent.pointerDown(screen.getByRole("button", { name: "Nationality" }), { button: 0, ctrlKey: false });
  fireEvent.click(await screen.findByRole("menuitem", { name: "Egypt" }));
  expect(form.checkValidity()).toBe(true);
  fireEvent.submit(form);
  expect(await screen.findByText("Verification took too long. Please try again.")).toBeVisible();
  expect(form.querySelector('button[type="submit"]')).toBeEnabled();
  expect(requests).toHaveLength(0);
  expect(push).not.toHaveBeenCalled();

  fireEvent.submit(form);
  await waitFor(() => expect(requests).toContainEqual(expect.objectContaining({
    endpoint: "custom/trips", method: "POST", body: expect.objectContaining({ phone_number: "+201012345678", recaptcha_token: "retry-token" }),
  })));
});

it("opens the departure calendar at arrival, disables earlier days, and clears an invalidated departure", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 8, 12));
  const { container } = render(<PlannerRequestFlow route="make-your-trip" />);
  await waitFor(() => expect(screen.getByRole("button", { name: "Country calling code: Egypt +20" })).toBeEnabled());
  const start = screen.getByPlaceholderText("Start / Arrival Date");
  const end = screen.getByPlaceholderText("End / Departure Date");
  const calendar = () => within(screen.getByRole("dialog", { name: "Calendar picker" }));

  fireEvent.click(start);
  fireEvent.click(calendar().getByRole("button", { name: "Next" }));
  fireEvent.click(calendar().getByRole("button", { name: "16", exact: true }));
  fireEvent.click(end);
  expect(calendar().getByRole("button", { name: "January 2027" })).toBeVisible();
  expect(calendar().getByRole("button", { name: "15", exact: true })).toBeDisabled();
  expect(calendar().getByRole("button", { name: "16", exact: true })).toBeEnabled();
  fireEvent.click(calendar().getByRole("button", { name: "17", exact: true }));

  fireEvent.click(start);
  fireEvent.click(calendar().getByRole("button", { name: "18", exact: true }));
  expect(end).toHaveValue("");
  expect(new FormData(container.querySelector("form")!).get("endDate")).toBe("");
  fireEvent.click(end);
  expect(calendar().getByRole("button", { name: "17", exact: true })).toBeDisabled();
  fireEvent.click(calendar().getByRole("button", { name: "18", exact: true }));

  fireEvent.click(start);
  fireEvent.click(calendar().getByRole("button", { name: "16", exact: true }));
  expect(end).toHaveValue("Jan 18, 2027");
});

it("rejects a reversed custom-trip range before verification and submits a valid same-day range", async () => {
  const { container } = render(<PlannerRequestFlow route="make-your-trip" />);
  await fillPhone();
  const form = container.querySelector("form")!;
  fill(form, "fullName", "Test Guest");
  fill(form, "email", "guest@example.test");
  fireEvent.pointerDown(screen.getByRole("button", { name: "Nationality" }), { button: 0, ctrlKey: false });
  fireEvent.click(await screen.findByRole("menuitem", { name: "Egypt" }));
  const start = form.querySelector<HTMLInputElement>('input[name="startDate"]')!;
  const end = form.querySelector<HTMLInputElement>('input[name="endDate"]')!;
  start.value = "2030-01-16";
  end.value = "2030-01-09";

  fireEvent.submit(form);
  expect(await screen.findByText("The departure date must be on or after the arrival date.")).toBeVisible();
  expect(generateRecaptchaToken).not.toHaveBeenCalled();
  expect(requests).toHaveLength(0);

  start.value = "2030-01-16";
  end.value = "2030-01-16";
  fireEvent.submit(form);
  await waitFor(() => expect(requests).toContainEqual(expect.objectContaining({
    endpoint: "custom/trips", method: "POST", body: expect.objectContaining({ start_date: "2030-01-16", end_date: "2030-01-16" }),
  })));
});

async function fillRentalForm() {
  const ui = render(<CurrencyProvider><PlannerRequestFlow route="rent-car" /></CurrencyProvider>);
  await fillPhone();
  const form = ui.container.querySelector("form")!;
  fill(form, "fullName", "Test Guest");
  fill(form, "email", "guest@example.com");
  fill(form, "pickupLocationId", "1");
  await waitFor(() => expect(form.querySelector('select[name="destinationId"]')).toBeEnabled());
  fill(form, "destinationId", "2");
  fill(form, "pickupTime", "10:00");
  fill(form, "nationality", "Egypt");
  fireEvent.click(form.querySelector("#planner-pickup-date")!);
  fireEvent.click(screen.getByRole("button", { name: "Today" }));
  await screen.findByText("Rental route is available.");
  expect(form.checkValidity()).toBe(true);
  return form;
}

it("sends the full rental phone and keeps the route check before adding to the cart", async () => {
  const form = await fillRentalForm();
  fireEvent.submit(form);
  await waitFor(() => expect(requests).toContainEqual(expect.objectContaining({
    endpoint: "cart/rentals/append", method: "POST", body: expect.objectContaining({ phone: "+201012345678", currency_id: 1 }),
  })));
  expect(requests.findIndex((request) => request.endpoint === "car/rental/search/for/route"))
    .toBeLessThan(requests.findIndex((request) => request.endpoint === "cart/rentals/append"));
});

it("uses rental route response status and ignores a stale response after changing the route", async () => {
  nextReplies.set("locations", [Response.json({ data: { data: [{ id: 1, name: "Pickup A" }, { id: 3, name: "Pickup B" }] } })]);
  let finishFirstRoute!: (response: Response) => void;
  const firstRoute = new Promise<Response>((resolve) => { finishFirstRoute = resolve; });
  nextReplies.set("car/rental/search/for/route", [
    firstRoute,
    Response.json({ status: true, message: "Matching route found" }),
    Response.json({ status: false, message: "Route not available" }),
  ]);

  const { container } = render(<PlannerRequestFlow route="rent-car" />);
  const form = container.querySelector("form")!;
  await waitFor(() => expect(form.querySelector('option[value="3"]')).toBeInTheDocument());
  fill(form, "pickupLocationId", "1");
  await waitFor(() => expect(form.querySelector('select[name="destinationId"]')).toBeEnabled());
  fill(form, "destinationId", "2");
  fill(form, "pickupLocationId", "3");
  expect(form.querySelector('select[name="destinationId"]')).toHaveValue("");
  await waitFor(() => expect(form.querySelector('select[name="destinationId"]')).toBeEnabled());
  fill(form, "destinationId", "2");
  expect(await screen.findByText("Rental route is available.")).toHaveClass("is-available");

  await act(async () => { finishFirstRoute(Response.json({ status: false, message: "Old route not available" })); });
  expect(screen.queryByText("Old route not available")).not.toBeInTheDocument();
  expect(screen.getByText("Rental route is available.")).toHaveClass("is-available");

  fill(form, "pickupLocationId", "1");
  expect(screen.queryByText("Rental route is available.")).not.toBeInTheDocument();
  await waitFor(() => expect(form.querySelector('select[name="destinationId"]')).toBeEnabled());
  fill(form, "destinationId", "2");
  expect(await screen.findByText("Route not available")).toHaveClass("is-unavailable");
});

it("keeps countries usable and shows a localized refresh hint when locations fail", async () => {
  nextReplies.set("locations", [Response.json({ message: "Unavailable" }, { status: 503 })]);
  const ui = render(<CurrencyProvider><PlannerRequestFlow route="rent-car" /></CurrencyProvider>);
  await fillPhone();
  expect(await screen.findByText("Locations are temporarily unavailable. Refresh the page to try again.")).toBeInTheDocument();
  // Countries still loaded independently: the phone field remains interactive.
  expect(screen.getByRole("textbox", { name: "Phone number without country code" })).toBeEnabled();
});

it("does not discard successful countries when locations fail during submit validation", async () => {
  nextReplies.set("locations", [Response.json({ message: "Unavailable" }, { status: 503 })]);
  const { container } = render(<CurrencyProvider><PlannerRequestFlow route="rent-car" /></CurrencyProvider>);
  await fillPhone();
  const form = container.querySelector("form")!;
  const requestCount = requests.length;
  fireEvent.submit(form);
  expect(form.querySelector("#planner-locations-error")).toBeInTheDocument();
  // No route check / cart append is attempted while locations are down.
  expect(requests).toHaveLength(requestCount);
  expect(requests.some((request) => request.endpoint === "car/rental/search/for/route")).toBe(false);
  expect(requests.some((request) => request.endpoint === "cart/rentals/append")).toBe(false);
});

it("retries a declined rental and sends a single append while the next attempt is pending", async () => {
  let completeAppend!: (response: Response) => void;
  const pendingAppend = new Promise<Response>((resolve) => { completeAppend = resolve; });
  nextReplies.set("cart/rentals/append", [
    Response.json({ status: false, message: "The rental could not be added" }),
    pendingAppend,
  ]);
  const form = await fillRentalForm();
  const appendRequests = () => requests.filter((request) => request.endpoint === "cart/rentals/append");
  fireEvent.submit(form);
  expect(await screen.findByText("The rental could not be added")).toBeVisible();
  expect(appendRequests()).toHaveLength(1);
  expect(push).not.toHaveBeenCalled();
  fill(form, "pickupTime", "11:00");
  expect(screen.queryByText("The rental could not be added")).not.toBeInTheDocument();

  fireEvent.submit(form);
  await waitFor(() => expect(appendRequests()).toHaveLength(2));
  const requestCount = requests.length;
  fireEvent.submit(form);
  expect(requests).toHaveLength(requestCount);
  await act(async () => { completeAppend(Response.json({ status: true })); });
  await waitFor(() => expect(push).toHaveBeenCalledOnce());
  expect(push).toHaveBeenCalledWith("/cart");
  fireEvent.submit(form);
  expect(requests).toHaveLength(requestCount);
  expect(appendRequests()).toHaveLength(2);
});

it("renders the rental vehicle, route, and pickup schedule from the cart response", async () => {
  nextReplies.set("cart/list", [Response.json({ data: [{
    type: "rental", id: 7, car_type: "Fixture minivan", car_image: "/images/test-car.png",
    pickup: { name: "Pickup terminal" }, destination: { name: "Dropoff hotel" },
    pickup_date: "2030-01-16", pickup_time: "10:15", adults: 2, car_route_price: 85,
  }] })]);
  const { container } = render(<CartFlow />);
  expect(await screen.findByRole("heading", { name: "Fixture minivan" })).toBeVisible();
  const rental = within(container.querySelector(".cart-item-card")!);
  expect(rental.getByText("Pickup terminal → Dropoff hotel")).toBeVisible();
  expect(rental.getByText(/2030-01-16 · 10:15/)).toBeVisible();
  expect(rental.getByRole("img", { name: "Fixture minivan" })).toHaveAttribute("src", "/images/test-car.png");
  expect(container.querySelector(".summary-item-row .item-sub")).toHaveTextContent("Pickup terminal → Dropoff hotel · 2030-01-16 · 10:15");
});

it("dates the round-trip return from pickup and limits the time when both are on the same day", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 8, 12));
  render(<PlannerRequestFlow route="rent-car" />);
  await waitFor(() => expect(screen.getByRole("button", { name: "Country calling code: Egypt +20" })).toBeEnabled());
  fireEvent.click(screen.getByRole("radio", { name: /round trip/i }));
  const pickup = screen.getByPlaceholderText("Pickup Date");
  const departure = screen.getByPlaceholderText("Return Date");
  const calendar = () => within(screen.getByRole("dialog", { name: "Calendar picker" }));

  fireEvent.click(pickup);
  fireEvent.click(calendar().getByRole("button", { name: "Next" }));
  fireEvent.click(calendar().getByRole("button", { name: "16", exact: true }));
  fireEvent.change(screen.getByLabelText(/pickup time/i), { target: { value: "10:00" } });
  fireEvent.click(departure);
  expect(calendar().getByRole("button", { name: "January 2027" })).toBeVisible();
  expect(calendar().getByRole("button", { name: "15", exact: true })).toBeDisabled();
  fireEvent.click(calendar().getByRole("button", { name: "16", exact: true }));
  const returnTime = screen.getByLabelText<HTMLInputElement>(/return time/i);
  expect(returnTime).toHaveAttribute("min", "10:00");
  fireEvent.change(returnTime, { target: { value: "09:00" } });
  expect(returnTime.validity.rangeUnderflow).toBe(true);

  fireEvent.click(pickup);
  fireEvent.click(calendar().getByRole("button", { name: "17", exact: true }));
  expect(departure).toHaveValue("");
  fireEvent.click(departure);
  expect(calendar().getByRole("button", { name: "16", exact: true })).toBeDisabled();
  fireEvent.click(calendar().getByRole("button", { name: "18", exact: true }));
  expect(returnTime).not.toHaveAttribute("min");
  expect(returnTime).toBeValid();
});

it("rejects reversed round-trip schedules before route checks and submits a valid same-day return", async () => {
  const { container } = render(<CurrencyProvider><PlannerRequestFlow route="rent-car" /></CurrencyProvider>);
  await fillPhone();
  const form = container.querySelector("form")!;
  fill(form, "fullName", "Test Guest");
  fill(form, "email", "guest@example.test");
  fill(form, "pickupLocationId", "1");
  await waitFor(() => expect(form.querySelector('select[name="destinationId"]')).toBeEnabled());
  fill(form, "destinationId", "2");
  fill(form, "nationality", "Egypt");
  fireEvent.click(screen.getByRole("radio", { name: /round trip/i }));
  fill(form, "pickupTime", "10:00");
  fill(form, "returnTime", "12:00");
  const pickup = form.querySelector<HTMLInputElement>('input[name="pickupDate"]')!;
  const departure = form.querySelector<HTMLInputElement>('input[name="returnDate"]')!;
  const validationMessage = "The return must be on or after the pickup date and time.";
  const requestCount = requests.length;

  pickup.value = "2030-01-16";
  departure.value = "2030-01-15";
  fireEvent.submit(form);
  expect(await screen.findByText(validationMessage)).toBeVisible();
  expect(requests).toHaveLength(requestCount);

  fill(form, "returnTime", "09:00");
  pickup.value = "2030-01-16";
  departure.value = "2030-01-16";
  fireEvent.submit(form);
  expect(await screen.findByText(validationMessage)).toBeVisible();
  expect(requests).toHaveLength(requestCount);

  fill(form, "returnTime", "12:00");
  pickup.value = "2030-01-16";
  departure.value = "2030-01-16";
  fireEvent.submit(form);
  await waitFor(() => expect(requests.slice(requestCount)).toEqual([
    expect.objectContaining({ endpoint: "car/rental/search/for/route" }),
    expect.objectContaining({
      endpoint: "cart/rentals/append", method: "POST", body: expect.objectContaining({
        oneway: false, pickup_date: "2030-01-16", pickup_time: "10:00", return_date: "2030-01-16", return_time: "12:00",
      }),
    }),
  ]));
});

it("does not send a contact request when country loading fails", async () => {
  vi.mocked(fetch).mockResolvedValue(new Response(JSON.stringify({ message: "Unavailable" }), { status: 503 }));
  const ui = render(<ContactForm />);
  await screen.findByRole("alert");
  const form = ui.container.querySelector("form")!;
  expect(form.checkValidity()).toBe(false);
  fireEvent.submit(form);
  expect(requests).toHaveLength(0);
});

it("shows inline rental errors, focuses the first missing field, and skips route checks", async () => {
  const { container } = render(<CurrencyProvider><PlannerRequestFlow route="rent-car" /></CurrencyProvider>);
  const form = container.querySelector("form")!;
  await waitFor(() => expect(screen.getByRole("button", { name: "Country calling code: Egypt +20" })).toBeEnabled());
  const requestCount = requests.length;

  fireEvent.submit(form);

  const pickup = form.querySelector<HTMLSelectElement>("#planner-pickup-loc")!;
  expect(pickup).toHaveAttribute("aria-invalid", "true");
  expect(container.querySelector("#planner-pickup-loc-error")).toHaveTextContent(/Please select/i);
  expect(container.querySelector("#planner-fullname-error")).toHaveTextContent("Please enter Full Name.");
  expect(container.querySelector("#planner-email-error")).toHaveTextContent("Please enter Email.");
  expect(container.querySelector("#planner-phone-error")).toHaveTextContent("Please enter Phone.");
  expect(container.querySelector("#planner-nationality-error")).toHaveTextContent("Please select Nationality.");
  expect(requests).toHaveLength(requestCount);
  expect(requests.some((request) => request.endpoint === "car/rental/search/for/route")).toBe(false);
  expect(document.activeElement).toBe(
    pickup.closest(".search-select-dropdown-container")?.querySelector(".search-select-trigger"),
  );

  fill(form, "pickupLocationId", "1");
  expect(pickup).not.toHaveAttribute("aria-invalid");
  expect(container.querySelector("#planner-pickup-loc-error")).toBeNull();
});

it("shows inline errors for missing custom-trip dates before verification", async () => {
  const { container } = render(<CurrencyProvider><PlannerRequestFlow route="make-your-trip" /></CurrencyProvider>);
  const form = container.querySelector("form")!;
  await waitFor(() => expect(screen.getByRole("button", { name: "Country calling code: Egypt +20" })).toBeEnabled());

  fireEvent.submit(form);

  const start = form.querySelector<HTMLInputElement>("#planner-start-date")!;
  expect(start).toHaveAttribute("aria-invalid", "true");
  expect(container.querySelector("#planner-start-date-error")).toHaveTextContent("Please select Start / Arrival Date.");
  expect(container.querySelector("#planner-end-date-error")).toHaveTextContent("Please select End / Departure Date.");
  expect(container.querySelector("#planner-fullname-error")).not.toBeNull();
  expect(document.activeElement).toBe(start);
  expect(generateRecaptchaToken).not.toHaveBeenCalled();
  expect(requests).toHaveLength(0);
});

it("shows inline tour-inquiry errors and focuses the first missing field", async () => {
  const ui = render(<ContactForm tourId={19} tourTitle="Fixture tour" />);
  const form = ui.container.querySelector("form")!;
  await waitFor(() => expect(screen.getByRole("button", { name: "Country calling code: Egypt +20" })).toBeEnabled());

  fireEvent.submit(form);

  const name = form.querySelector<HTMLInputElement>("#tour-inquiry-name")!;
  expect(name).toHaveAttribute("aria-invalid", "true");
  expect(ui.container.querySelector("#tour-inquiry-name-error")).toHaveTextContent("Please enter Full Name.");
  expect(ui.container.querySelector("#tour-inquiry-country-error")).toHaveTextContent("Please select Nationality.");
  expect(ui.container.querySelector("#tour-inquiry-phone-error")).toHaveTextContent("Please enter Phone.");
  expect(ui.container.querySelector("#tour-inquiry-email-error")).toHaveTextContent("Please enter Email.");
  expect(ui.container.querySelector("#tour-inquiry-message-error")).toHaveTextContent("Please enter Write Us.");
  expect(document.activeElement).toBe(name);
  expect(requests).toHaveLength(0);

  fill(form, "name", "Test Guest");
  expect(name).not.toHaveAttribute("aria-invalid");
  expect(ui.container.querySelector("#tour-inquiry-name-error")).toBeNull();
});

it("updates the rental estimate for children and return service using the same currency as the cart", async () => {
  const currency = { id: 9, title: "Euro", name: "EUR", symbol: "€", exchange_rate: 0.8 };
  nextReplies.set("currencies", [Response.json({ data: [currency] }), Response.json({ data: [currency] })]);
  nextReplies.set("car/rental/search/for/route", [Response.json({ status: true, data: {
    pickup_location_id: 2, destination_id: 1, prices: [
      { from: 1, to: 1, car_type: "Small", oneway_price: 10, rounded_price: 18 },
      { from: 2, to: 3, car_type: "Large", oneway_price: 20, rounded_price: 33 },
    ],
  } })]);
  const ui = render(<CurrencyProvider><PlannerRequestFlow route="rent-car" /></CurrencyProvider>);
  const form = ui.container.querySelector("form")!;
  await fillPhone();
  fill(form, "pickupLocationId", "1");
  await waitFor(() => expect(form.querySelector('select[name="destinationId"]')).toBeEnabled());
  fill(form, "destinationId", "2");
  expect(await screen.findByText("€8.00 EUR")).toBeVisible();
  fireEvent.click(within(form.querySelectorAll(".traveler-counter-item")[1] as HTMLElement).getByText("+"));
  expect(screen.getByText("Large")).toBeVisible();
  expect(screen.getByText("€16.00 EUR")).toBeVisible();
  fireEvent.click(screen.getByRole("radio", { name: /round trip/i }));
  expect(screen.getByText("€26.40 EUR")).toBeVisible();
  expect(requests.filter(r => r.endpoint === "car/rental/search/for/route")).toHaveLength(1);
  fill(form, "pickupLocationId", "");
  expect(screen.queryByText("€26.40 EUR")).not.toBeInTheDocument();
  ui.unmount();
  nextReplies.set("cart/list", [Response.json({ data: [{
    type: "rental", id: 8, car_type: "Large", adults: 1, children: 1, car_route_price: 33,
  }] })]);
  const cart = render(<CurrencyProvider><CartFlow /></CurrencyProvider>);
  await waitFor(() => expect(cart.container.querySelector(".cart-item-card")).toHaveTextContent("€26.40"));
});

it("blocks over-capacity rental submission and links to contact us until group size fits", async () => {
  nextReplies.set("car/rental/search/for/route", [Response.json({ status: true, data: {
    pickup_location_id: 1, destination_id: 2, prices: [
      { from: 1, to: 3, car_type: "Sedan", oneway_price: 35, rounded_price: 70 },
    ],
  } })]);
  const form = await fillRentalForm();
  const submitButton = form.querySelector('button[type="submit"]') as HTMLButtonElement;
  expect(submitButton).toBeEnabled();

  const increaseAdults = within(form.querySelectorAll(".traveler-counter-item")[0] as HTMLElement).getByText("+");
  const decreaseAdults = within(form.querySelectorAll(".traveler-counter-item")[0] as HTMLElement).getByText("−");
  fireEvent.click(increaseAdults);
  fireEvent.click(increaseAdults);
  fireEvent.click(increaseAdults);

  expect(screen.getByRole("link", { name: "Contact us" })).toHaveAttribute("href", "/contact-us");
  expect(submitButton).toBeDisabled();

  const requestCount = requests.length;
  fireEvent.submit(form);
  expect(requests).toHaveLength(requestCount);
  expect(requests.some((r) => r.endpoint === "cart/rentals/append")).toBe(false);

  fireEvent.click(decreaseAdults);
  expect(submitButton).toBeEnabled();
});

it("shows a localized error instead of staying stuck loading when rental destinations fail", async () => {
  nextReplies.set("car/rental/available/destinations", [Response.json({ message: "Unavailable" }, { status: 503 })]);
  const { container } = render(<CurrencyProvider><PlannerRequestFlow route="rent-car" /></CurrencyProvider>);
  const form = container.querySelector("form")!;
  await waitFor(() => expect(form.querySelector('option[value="1"]')).toBeInTheDocument());

  fill(form, "pickupLocationId", "1");

  await waitFor(() =>
    expect(container.querySelector("#planner-destinations-error")).toHaveTextContent(
      "Destinations are temporarily unavailable. Select the pickup location again to retry.",
    ),
  );
  expect(screen.queryByText("Loading destinations...")).not.toBeInTheDocument();
});
