import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { PaymentCallbackStatus } from "@/components/PaymentCallbackStatus";
import { locales } from "@/lib/locales";
import { uiCopy } from "@/lib/ui-copy";

const callback = vi.hoisted(() => ({ invoice: "", request: vi.fn() }));

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(callback.invoice ? { invoice_id: callback.invoice } : {}),
}));

vi.mock("@/lib/client-api", () => ({ apiGet: callback.request }));

afterEach(() => {
  cleanup();
  callback.request.mockReset();
  callback.invoice = "";
});

it.each(locales)("%s renders a translated failure after the callback completes", async (locale) => {
  callback.invoice = `test-failure-${locale}`;
  callback.request.mockResolvedValue({ status: false });

  render(<PaymentCallbackStatus provider="PayPal" status="verify" callback="paypal-verify" locale={locale} />);

  const label = uiCopy(locale).paymentFailed;
  expect(label).not.toBe("paymentFailed");
  expect(await screen.findByRole("heading", { name: label })).toBeInTheDocument();
  expect(callback.request).toHaveBeenCalledTimes(1);
});

it("renders the localized missing-invoice message without a payment request", async () => {
  render(<PaymentCallbackStatus provider="PayPal" status="verify" callback="paypal-verify" locale="fr" />);

  expect(await screen.findByRole("heading", { name: "Facture manquante" })).toBeInTheDocument();
  expect(callback.request).not.toHaveBeenCalled();
});
