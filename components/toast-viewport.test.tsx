import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ToastViewport } from "@/components/ToastViewport";
import { clearToasts, dismissToast, getToastsSnapshot, toast } from "@/lib/toast";
import { toastCopy } from "@/lib/toast-copy";
import { locales } from "@/lib/locales";

const nav = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("next/navigation", () => ({
  usePathname: () => nav.pathname,
}));

beforeEach(() => {
  nav.pathname = "/";
  clearToasts();
});

afterEach(() => {
  cleanup();
  clearToasts();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function mockReducedMotion(matches: boolean) {
  const original = window.matchMedia;
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
  return () => {
    window.matchMedia = original;
  };
}

describe("toast store", () => {
  it("returns a stable snapshot reference until the store mutates", () => {
    const initial = getToastsSnapshot();
    expect(getToastsSnapshot()).toBe(initial);

    toast.success("Snapshot check");
    const afterAdd = getToastsSnapshot();
    expect(afterAdd).not.toBe(initial);
    expect(getToastsSnapshot()).toBe(afterAdd);
  });

  it("ignores empty messages and dedupes an identical variant within 400ms", () => {
    expect(toast.success("   ")).toBeNull();

    const first = toast.success("Saved");
    const second = toast.success("Saved");
    expect(first).toBeTruthy();
    expect(second).toBe(first);
    expect(getToastsSnapshot()).toHaveLength(1);

    // A different variant is not a duplicate.
    toast.error("Saved");
    expect(getToastsSnapshot()).toHaveLength(2);
  });

  it("keeps at most four toasts and evicts the oldest", () => {
    ["One", "Two", "Three", "Four", "Five"].forEach((message) => toast.info(message));
    const messages = getToastsSnapshot().map((item) => item.message);
    expect(messages).toEqual(["Two", "Three", "Four", "Five"]);
  });

  it("marks a toast as exiting, then removes it after the exit animation", () => {
    vi.useFakeTimers();
    const id = toast.info("Leaving") as string;
    dismissToast(id);
    expect(getToastsSnapshot()[0]?.exiting).toBe(true);

    act(() => {
      vi.advanceTimersByTime(180);
    });

    expect(getToastsSnapshot()).toHaveLength(0);
  });

  it("removes immediately when reduced motion is preferred", () => {
    const restore = mockReducedMotion(true);
    const id = toast.info("No motion") as string;
    dismissToast(id);
    expect(getToastsSnapshot()).toHaveLength(0);
    restore();
  });
});

describe("ToastViewport", () => {
  it("renders success as a polite status and error as an assertive alert", () => {
    render(<ToastViewport />);

    act(() => {
      toast.success("Tour added to cart");
      toast.error("Something went wrong.");
    });

    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Tour added to cart");
    expect(status).toHaveAttribute("aria-live", "polite");

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Something went wrong.");
    expect(alert).toHaveAttribute("aria-live", "assertive");
    expect(alert).toHaveAttribute("aria-atomic", "true");
  });

  it("exposes the localized notification region label", () => {
    nav.pathname = "/fr/contact";
    const { unmount } = render(<ToastViewport />);
    expect(screen.getByRole("region", { name: "Notifications" })).toBeInTheDocument();
    unmount();

    nav.pathname = "/zh";
    render(<ToastViewport />);
    expect(screen.getByRole("region", { name: "通知" })).toBeInTheDocument();
  });

  it("dismisses a toast through its close button", async () => {
    render(<ToastViewport />);
    act(() => {
      toast.success("Closable toast");
    });

    fireEvent.click(screen.getByRole("button", { name: "Dismiss notification" }));

    await waitFor(() => expect(screen.queryByText("Closable toast")).not.toBeInTheDocument());
  });

  it("dismisses a focused toast with the Escape key", async () => {
    render(<ToastViewport />);
    act(() => {
      toast.info("Keyboard dismiss");
    });

    const card = screen.getByRole("status");
    fireEvent.keyDown(card, { key: "Escape" });

    await waitFor(() => expect(screen.queryByText("Keyboard dismiss")).not.toBeInTheDocument());
  });

  it("pauses the countdown on hover and resumes the remaining time", () => {
    vi.useFakeTimers();
    render(<ToastViewport />);

    act(() => {
      toast.success("Hover me", { duration: 1000 });
    });

    const card = screen.getByRole("status");

    act(() => {
      vi.advanceTimersByTime(400);
    });

    fireEvent.mouseEnter(card);

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByText("Hover me")).toBeInTheDocument();

    fireEvent.mouseLeave(card);

    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.getByText("Hover me")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(150);
    });
    expect(getToastsSnapshot()[0]?.exiting).toBe(true);

    act(() => {
      vi.advanceTimersByTime(180);
    });
    expect(screen.queryByText("Hover me")).not.toBeInTheDocument();
  });
});

describe("toast copy", () => {
  it("provides a dismiss label for every locale", () => {
    for (const locale of locales) {
      const copy = toastCopy(locale);
      expect(copy.regionLabel.trim()).not.toBe("");
      expect(copy.dismiss.trim()).not.toBe("");
    }
  });

  it("keeps the English wishlist login prompt byte-exact", () => {
    expect(toastCopy("en").wishlistLoginRequired).toBe("Please login to like the tour");
  });
});
