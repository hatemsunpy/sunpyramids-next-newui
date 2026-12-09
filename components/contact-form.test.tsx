import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ContactForm } from "@/components/ContactForm";
import { HomeNeedHelpForm } from "@/components/HomeNeedHelpForm";
import { apiGet, apiPost } from "@/lib/client-api";
import { generateRecaptchaToken } from "@/lib/recaptcha";
import { RecaptchaTimeoutError } from "@/lib/recaptcha-timeout";

const push = vi.fn();

vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/lib/client-api", () => ({ apiGet: vi.fn(), apiPost: vi.fn() }));
vi.mock("@/lib/recaptcha", () => ({ generateRecaptchaToken: vi.fn().mockResolvedValue(null) }));

beforeEach(() => {
  vi.mocked(apiGet).mockResolvedValue({
    data: [{ id: 65, name: "Egypt", code: "EG", phone_code: "+20", length: 10 }],
  });
  vi.mocked(apiPost).mockResolvedValue({});
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Country lookup unavailable")));
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  window.sessionStorage.clear();
});

it.each([undefined, "2030-01-01"])("matches the published Nuxt inquiry contract for date %s", async (tourDate) => {
  const ui = render(
    <ContactForm tourId={19} tourTitle="Star Watching Adventure By Jeep Safari In Hurghada" tourDate={tourDate} />
  );
  await waitFor(() => expect(screen.getByRole("button", { name: "Submit" })).toBeEnabled());

  fireEvent.change(screen.getByRole("textbox", { name: "Full Name" }), {
    target: { value: "Test Guest" },
  });
  fireEvent.pointerDown(screen.getByRole("button", { name: "Nationality" }), {
    button: 0,
    ctrlKey: false,
  });
  fireEvent.click(await screen.findByRole("menuitem", { name: "Egypt" }));
  fireEvent.change(screen.getByRole("textbox", { name: "Phone number without country code" }), {
    target: { value: "1012345678" },
  });
  fireEvent.change(screen.getByRole("textbox", { name: "Email" }), {
    target: { value: "guest@example.com" },
  });
  fireEvent.change(screen.getByRole("textbox", { name: "Write Us...." }), {
    target: { value: "Please confirm availability." },
  });

  const form = ui.container.querySelector("form")!;
  expect(form.checkValidity()).toBe(true);
  fireEvent.submit(form);

  await waitFor(() =>
    expect(apiPost).toHaveBeenCalledWith(
      "contact-requests",
      {
        name: "Test Guest",
        email: "guest@example.com",
        phone: "+201012345678",
        country: "Egypt",
        subject: "contact us from Tour (Star Watching Adventure By Jeep Safari In Hurghada) " + (tourDate ? "to check availability in (1/1/2030)" : ""),
        message: "Please confirm availability.",
        type: "inquiry_contact",
        recaptcha_token: null,
      },
      "en",
      true,
    )
  );
  const stored = window.sessionStorage.getItem("sunpyramids-handoff:thankful-name");
  expect(stored).not.toBeNull();
  expect(JSON.parse(stored!)).toEqual({ value: { text: "Test Guest" }, expiresAt: expect.any(Number) });
  // The visitor's name travels through tab-scoped session state, never a URL.
  expect(push).toHaveBeenCalledWith("/thankful");
});

it.each([
  { title: "Contact Us", submitLabel: undefined, buttonName: "Send a Message" },
  { title: "Event inquiry", submitLabel: "Inquire About Event", buttonName: "Inquire About Event" },
])("$title can retry with its original entries after verification times out", async ({ submitLabel, buttonName }) => {
  vi.mocked(generateRecaptchaToken)
    .mockRejectedValueOnce(new RecaptchaTimeoutError())
    .mockResolvedValueOnce("retry-token");
  render(<ContactForm submitLabel={submitLabel} />);
  const button = await screen.findByRole("button", { name: buttonName });
  await waitFor(() => expect(button).toBeEnabled());
  fireEvent.change(screen.getByPlaceholderText("Full Name"), { target: { value: "Test Guest" } });
  fireEvent.change(screen.getByPlaceholderText("Email"), { target: { value: "guest@example.com" } });
  fireEvent.change(screen.getByRole("textbox", { name: "Phone number without country code" }), { target: { value: "1012345678" } });
  fireEvent.change(screen.getByPlaceholderText("Country / Region"), { target: { value: "Egypt" } });
  const message = screen.getByPlaceholderText("Write Us....");
  fireEvent.change(message, { target: { value: "Please send me more details." } });

  fireEvent.click(button);
  expect(await screen.findByText("Verification took too long. Please try again.")).toBeVisible();
  expect(button).toBeEnabled();
  expect(message).toHaveValue("Please send me more details.");
  expect(apiPost).not.toHaveBeenCalled();
  expect(push).not.toHaveBeenCalled();

  fireEvent.click(button);
  await waitFor(() => expect(apiPost).toHaveBeenCalledExactlyOnceWith("contact-requests", expect.objectContaining({
    message: "Please send me more details.", recaptcha_token: "retry-token",
  }), "en"));
});

it("restores the shared help form after verification times out", async () => {
  vi.mocked(generateRecaptchaToken).mockRejectedValueOnce(new RecaptchaTimeoutError());
  const { container } = render(<HomeNeedHelpForm />);
  const button = container.querySelector('button[type="submit"]')!;
  await waitFor(() => expect(button).toBeEnabled());
  fireEvent.change(container.querySelector('[name="name"]')!, { target: { value: "Test Guest" } });
  fireEvent.pointerDown(screen.getByRole("button", { name: "Nationality" }), { button: 0, ctrlKey: false });
  fireEvent.click(await screen.findByRole("menuitem", { name: "Egypt" }));
  fireEvent.change(screen.getByRole("textbox", { name: "Phone number without country code" }), { target: { value: "1012345678" } });

  fireEvent.click(button);
  expect(await screen.findByText("Verification took too long. Please try again.")).toBeVisible();
  expect(button).toBeEnabled();
  expect(apiPost).not.toHaveBeenCalled();
});
