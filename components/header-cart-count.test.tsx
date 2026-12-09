import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { Header } from "@/components/Header";
import { CartFlow } from "@/components/CustomerFlows";
import { notifyCartChanged } from "@/lib/cart-list";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

const tourRow = { id: 11, type: "tour", adults: 3, tour: { id: 101, title: "Fixture tour" } };
const rentalRow = { id: 22, type: "rental", car_type: "Fixture rental" };

beforeEach(() => {
  document.cookie = "sunpyramids-token=; path=/; max-age=0";
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("uses the same cart rows for the header, mobile menu, removal, and a fresh mount", async () => {
  let rows = [tourRow, rentalRow];
  const endpoints: string[] = [];
  vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => {
    const path = new URL(String(input), window.location.href).pathname;
    if (path.endsWith("/cart/list")) {
      endpoints.push("list");
      return Response.json({ status: true, data: rows });
    }
    if (path.endsWith("/cart/remove/101")) {
      endpoints.push("remove");
      rows = [rentalRow];
      return Response.json({ status: true });
    }
    if (path.endsWith("/cart/clear")) {
      endpoints.push("clear");
      return Response.json({ status: false, message: "Cart could not be cleared" });
    }
    return Response.json({});
  }));

  const view = render(<><Header /><CartFlow /></>);
  const headerCart = await screen.findByRole("link", { name: "Cart (2)" });
  expect(headerCart).toHaveTextContent("2");
  expect(endpoints).toEqual(["list"]);

  fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
  const drawer = within(screen.getByRole("dialog", { name: "Site navigation" }));
  expect(drawer.getByRole("link", { name: "Cart (2)" })).toHaveTextContent("2");
  fireEvent.click(drawer.getByRole("button", { name: "Close menu" }));

  fireEvent.click(screen.getByRole("button", { name: /clear all/i }));
  await screen.findByText("Cart could not be cleared");
  expect(headerCart).toHaveTextContent("2");

  fireEvent.click(await screen.findByRole("button", { name: /delete fixture tour/i }));
  await screen.findByRole("link", { name: "Cart (1)" });
  expect(endpoints).toEqual(["list", "clear", "remove", "list"]);

  view.unmount();
  rows = [];
  await act(async () => { render(<Header />); });
  expect(screen.getByRole("link", { name: "Cart", exact: true })).toBeInTheDocument();
  expect(endpoints).toEqual(["list", "clear", "remove", "list", "list"]);
});

it("ignores a list response started before a cart mutation", async () => {
  let resolveOldList: (response: Response) => void = () => undefined;
  const oldList = new Promise<Response>((resolve) => { resolveOldList = resolve; });
  let reads = 0;
  vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => {
    if (!String(input).endsWith("/cart/list")) return Response.json({});
    return ++reads === 1 ? oldList : Response.json({ status: true, data: [tourRow] });
  }));

  render(<Header />);
  expect(reads).toBe(1);
  act(() => notifyCartChanged());
  await screen.findByRole("link", { name: "Cart (1)" });
  await act(async () => { resolveOldList(Response.json({ status: true, data: [] })); });
  expect(screen.getByRole("link", { name: "Cart (1)" })).toBeInTheDocument();
});
