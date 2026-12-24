import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import manifest from "@/app/manifest";
import { PwaInstallPrompt } from "@/components/PwaInstallPrompt";

let mockedPathname = "/";

vi.mock("next/navigation", () => ({
  usePathname: () => mockedPathname,
}));

function setUserAgent(ua: string) {
  Object.defineProperty(window.navigator, "userAgent", {
    value: ua,
    configurable: true,
  });
  Object.defineProperty(window.navigator, "platform", {
    value: "Win32",
    configurable: true,
  });
  Object.defineProperty(window.navigator, "maxTouchPoints", {
    value: 0,
    configurable: true,
  });
}

function setStandalone(value: boolean) {
  Object.defineProperty(window, "matchMedia", {
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query === "(display-mode: standalone)" ? value : false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
    configurable: true,
  });
}

describe("manifest", () => {
  it("exposes valid standalone PWA manifest with brand colors and required icons", () => {
    const result = manifest();
    expect(result.start_url).toBe("/");
    expect(result.display).toBe("standalone");
    expect(result.theme_color).toBe("#163a96");
    expect(result.background_color).toBe("#ffffff");
    expect(result.icons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ src: "/icon-192x192.png", sizes: "192x192", purpose: "any" }),
        expect.objectContaining({ src: "/icon-512x512.png", sizes: "512x512", purpose: "any" }),
        expect.objectContaining({
          src: "/icon-maskable-512x512.png",
          sizes: "512x512",
          purpose: "maskable",
        }),
      ]),
    );
  });
});

describe("PwaInstallPrompt", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockedPathname = "/";
    window.localStorage.clear();
    window.__sptDeferredInstallPrompt = null;
    setStandalone(false);
    setUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0");
  });

  afterEach(() => {
    cleanup();
    window.__sptDeferredInstallPrompt = null;
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("recovers a pre-hydration beforeinstallprompt captured on window", async () => {
    const promptFn = vi.fn().mockResolvedValue(undefined);
    const event = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
      prompt: promptFn,
      userChoice: Promise.resolve({ outcome: "accepted" as const, platform: "web" }),
    });
    window.__sptDeferredInstallPrompt = event;

    render(<PwaInstallPrompt />);

    act(() => {
      vi.advanceTimersByTime(2600);
    });

    expect(screen.getByRole("button", { name: "Install" })).toBeInTheDocument();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Install" }));
    });
    expect(promptFn).toHaveBeenCalledTimes(1);
    expect(window.__sptDeferredInstallPrompt).toBeNull();
  });

  it("shows desktop Chromium fallback guide and upgrades to Install when beforeinstallprompt fires late", () => {
    render(<PwaInstallPrompt />);

    act(() => {
      vi.advanceTimersByTime(3600);
    });

    expect(screen.getByText(/Install icon in the address bar/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Install" })).not.toBeInTheDocument();

    act(() => {
      window.dispatchEvent(
        Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
          prompt: vi.fn().mockResolvedValue(undefined),
          userChoice: Promise.resolve({ outcome: "accepted" as const, platform: "web" }),
        }),
      );
    });

    expect(screen.getByRole("button", { name: "Install" })).toBeInTheDocument();
  });

  it("shows macOS Safari Add to Dock guide and stays hidden on desktop Firefox", () => {
    setUserAgent("Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 Version/17.5 Safari/605.1.15");
    const { unmount } = render(<PwaInstallPrompt />);
    act(() => {
      vi.advanceTimersByTime(2600);
    });
    expect(screen.getByText(/Add to Dock/i)).toBeInTheDocument();
    unmount();

    setUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:132.0) Gecko/20100101 Firefox/132.0");
    render(<PwaInstallPrompt />);
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.queryByText("Install Sun Pyramids Tours")).not.toBeInTheDocument();
  });

  it("shows native install prompt on beforeinstallprompt and calls prompt() on click", async () => {
    const promptFn = vi.fn().mockResolvedValue(undefined);
    const event = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
      prompt: promptFn,
      userChoice: Promise.resolve({ outcome: "accepted" as const, platform: "web" }),
    });

    render(<PwaInstallPrompt />);

    act(() => {
      window.dispatchEvent(event);
      vi.advanceTimersByTime(2600);
    });

    expect(event.defaultPrevented).toBe(true);
    expect(screen.getByText("Install Sun Pyramids Tours")).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Install" }));
    });

    expect(promptFn).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Install Sun Pyramids Tours")).not.toBeInTheDocument();
  });

  it("persists dismissal in localStorage and stays hidden during cooldown", () => {
    render(<PwaInstallPrompt />);
    const event = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
      prompt: vi.fn().mockResolvedValue(undefined),
      userChoice: Promise.resolve({ outcome: "dismissed" as const, platform: "web" }),
    });

    act(() => {
      window.dispatchEvent(event);
      vi.advanceTimersByTime(2600);
    });

    fireEvent.click(screen.getByRole("button", { name: "Dismiss install prompt" }));
    expect(window.localStorage.getItem("spt-pwa-install-dismissed-at")).toBeTruthy();
    expect(screen.queryByText("Install Sun Pyramids Tours")).not.toBeInTheDocument();
  });

  it("does not render in standalone mode or on checkout/payment routes", () => {
    setStandalone(true);
    const { unmount } = render(<PwaInstallPrompt />);
    act(() => {
      window.dispatchEvent(new Event("beforeinstallprompt", { cancelable: true }));
      vi.advanceTimersByTime(2600);
    });
    expect(screen.queryByText("Install Sun Pyramids Tours")).not.toBeInTheDocument();
    unmount();

    setStandalone(false);
    mockedPathname = "/cart/checkout";
    render(<PwaInstallPrompt />);
    act(() => {
      window.dispatchEvent(
        Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
          prompt: vi.fn(),
          userChoice: Promise.resolve({ outcome: "accepted" as const, platform: "web" }),
        }),
      );
      vi.advanceTimersByTime(2600);
    });
    expect(screen.queryByText("Install Sun Pyramids Tours")).not.toBeInTheDocument();
  });

  it("shows localized iOS instructions on iPhone Safari", () => {
    setUserAgent("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1");
    mockedPathname = "/fr";
    render(<PwaInstallPrompt />);

    act(() => {
      vi.advanceTimersByTime(2600);
    });

    expect(screen.getByText("Installer Sun Pyramids Tours")).toBeInTheDocument();
    expect(screen.getByText(/Partager/i)).toBeInTheDocument();
  });
});
