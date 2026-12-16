import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { Header } from "@/components/Header";
import { AccountPage } from "@/components/ClonedNuxtPages";
import { AuthFlow } from "@/components/CustomerFlows";
import { notifyAuthChanged } from "@/lib/auth-session";
import { getCookie, setCookie } from "@/lib/client-api";

const push = vi.hoisted(() => vi.fn());
const replace = vi.hoisted(() => vi.fn());
let currentPathname = "/";

vi.mock("next/navigation", () => ({
  usePathname: () => currentPathname,
  useRouter: () => ({ push, replace, back: vi.fn() }),
  useSearchParams: () => new URLSearchParams(window.location.search),
}));

vi.mock("@/lib/recaptcha", () => ({ generateRecaptchaToken: vi.fn().mockResolvedValue(null) }));

beforeEach(() => {
  currentPathname = "/";
  push.mockClear();
  replace.mockClear();
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  setCookie("sunpyramids-token", null);
  setCookie("sunpyramids-user", null);
  setCookie("sunpyramids-email", null);
  notifyAuthChanged();
});

afterEach(() => {
  cleanup();
  setCookie("sunpyramids-token", null);
  setCookie("sunpyramids-user", null);
  setCookie("sunpyramids-email", null);
  notifyAuthChanged();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("header auth session", () => {
  it("renders Log in in desktop header and mobile drawer for guests without calling profile/me", async () => {
    const endpoints: string[] = [];
    vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => {
      const path = new URL(String(input), window.location.href).pathname;
      endpoints.push(path);
      if (path.endsWith("/cart/list")) return Response.json({ status: true, data: [] });
      return Response.json({});
    }));

    render(<Header />);
    const desktopSignIn = screen.getByRole("link", { name: "Log in" });
    expect(desktopSignIn).toHaveAttribute("href", "/auth/sign-in");

    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const drawer = within(screen.getByRole("dialog", { name: "Site navigation" }));
    expect(drawer.getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/auth/sign-in");

    await waitFor(() => {
      expect(endpoints.some((path) => path.endsWith("/cart/list"))).toBe(true);
    });
    expect(endpoints.some((path) => path.endsWith("/profile/me"))).toBe(false);
  });

  it("updates mounted Header immediately when AuthFlow sign-in succeeds and redirects to /", async () => {
    vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => {
      const path = new URL(String(input), window.location.href).pathname;
      if (path.endsWith("/cart/list")) return Response.json({ status: true, data: [] });
      if (path.endsWith("/auth/login")) {
        return Response.json({
          status: true,
          message: "You have logged in successfully",
          data: {
            accessToken: "token-after-login",
            name: "Hatem Sunpy",
            email: "hatem.sunpy@gmail.com",
          },
        });
      }
      if (path.endsWith("/profile/me")) {
        return Response.json({
          status: true,
          data: { name: "Hatem Sunpy", email: "hatem.sunpy@gmail.com" },
        });
      }
      return Response.json({});
    }));

    render(
      <>
        <Header />
        <AuthFlow mode="sign-in" />
      </>,
    );

    expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/auth/sign-in");

    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: "hatem.sunpy@gmail.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "Secret123!" } });
    await act(async () => {
      fireEvent.submit(document.querySelector("form.auth-form")!);
    });

    await waitFor(() => {
      expect(getCookie("sunpyramids-token")).toBe("token-after-login");
    });
    expect(getCookie("sunpyramids-user")).toBeNull();
    expect(push).toHaveBeenCalledWith("/");
    expect(screen.queryByRole("link", { name: "Log in" })).not.toBeInTheDocument();

    const accountTrigger = await screen.findByRole("button", { name: "Hatem" });
    expect(accountTrigger).toHaveTextContent("Hatem");
  });

  it("does not set session cookie or redirect when auth/login returns status:false or no accessToken", async () => {
    vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => {
      const path = new URL(String(input), window.location.href).pathname;
      if (path.endsWith("/cart/list")) return Response.json({ status: true, data: [] });
      if (path.endsWith("/auth/login")) {
        return Response.json({ status: false, message: "Invalid credentials", data: {} });
      }
      return Response.json({});
    }));

    render(
      <>
        <Header />
        <AuthFlow mode="sign-in" />
      </>,
    );

    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: "hatem.sunpy@gmail.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "Wrong123!" } });
    await act(async () => {
      fireEvent.submit(document.querySelector("form.auth-form")!);
    });

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Invalid credentials");
    expect(getCookie("sunpyramids-token")).toBeNull();
    expect(push).not.toHaveBeenCalled();
    expect(screen.getByRole("link", { name: "Log in" })).toBeInTheDocument();
  });

  it("hydrates pre-existing sunpyramids-token via profile/me and supports menu items and Escape", async () => {
    setCookie("sunpyramids-token", "existing-token");
    vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => {
      const path = new URL(String(input), window.location.href).pathname;
      if (path.endsWith("/cart/list")) return Response.json({ status: true, data: [] });
      if (path.endsWith("/profile/me")) {
        return Response.json({
          status: true,
          data: { name: "Nour El-Din", email: "nour@example.com" },
        });
      }
      return Response.json({});
    }));

    render(<Header />);

    const trigger = await screen.findByRole("button", { name: "Nour" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    const menu = screen.getByRole("menu", { name: "Account Settings" });
    expect(within(menu).getByText("Nour El-Din")).toBeInTheDocument();
    expect(within(menu).getByText("nour@example.com")).toBeInTheDocument();
    expect(within(menu).getByRole("menuitem", { name: "My Bookings" })).toHaveAttribute("href", "/profile/bookings");
    expect(within(menu).getByRole("menuitem", { name: "My Favorites" })).toHaveAttribute("href", "/profile/favourites");
    expect(within(menu).getByRole("menuitem", { name: "Account Settings" })).toHaveAttribute("href", "/profile/settings");
    expect(within(menu).getByRole("menuitem", { name: "Sign out" })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("clears sunpyramids-token and reverts Header to Log in when profile/me returns 401", async () => {
    setCookie("sunpyramids-token", "expired-token");
    vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => {
      const path = new URL(String(input), window.location.href).pathname;
      if (path.endsWith("/cart/list")) return Response.json({ status: true, data: [] });
      if (path.endsWith("/profile/me")) {
        return Response.json({ message: "Unauthenticated." }, { status: 401 });
      }
      return Response.json({});
    }));

    render(<Header />);

    await waitFor(() => {
      expect(getCookie("sunpyramids-token")).toBeNull();
    });
    expect(await screen.findByRole("link", { name: "Log in" })).toBeInTheDocument();
  });

  it("keeps sunpyramids-token and renders fallback account trigger on 500 from profile/me", async () => {
    setCookie("sunpyramids-token", "valid-token");
    vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => {
      const path = new URL(String(input), window.location.href).pathname;
      if (path.endsWith("/cart/list")) return Response.json({ status: true, data: [] });
      if (path.endsWith("/profile/me")) {
        return Response.json({ message: "Server error" }, { status: 500 });
      }
      return Response.json({});
    }));

    render(<Header />);

    const trigger = await screen.findByRole("button", { name: "Account Settings" });
    expect(trigger).toBeInTheDocument();
    expect(getCookie("sunpyramids-token")).toBe("valid-token");
    expect(screen.queryByRole("link", { name: "Log in" })).not.toBeInTheDocument();
  });

  it("signs out from desktop dropdown and mobile drawer, calling profile/logout and clearing token", async () => {
    let logoutCalls = 0;
    vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const path = new URL(String(input), window.location.href).pathname;
      if (path.endsWith("/cart/list")) return Response.json({ status: true, data: [] });
      if (path.endsWith("/profile/me")) {
        return Response.json({ status: true, data: { name: "Hatem Sunpy", email: "hatem@example.com" } });
      }
      if (path.endsWith("/profile/logout") && init?.method === "POST") {
        logoutCalls += 1;
        return Response.json({ status: true, message: "Logged out" });
      }
      return Response.json({});
    }));

    setCookie("sunpyramids-token", "desktop-token");
    notifyAuthChanged();
    const { unmount } = render(<Header />);

    const trigger = await screen.findByRole("button", { name: "Hatem" });
    fireEvent.click(trigger);
    await act(async () => {
      fireEvent.click(screen.getByRole("menuitem", { name: "Sign out" }));
    });

    await waitFor(() => {
      expect(logoutCalls).toBe(1);
    });
    expect(getCookie("sunpyramids-token")).toBeNull();
    expect(await screen.findByRole("link", { name: "Log in" })).toBeInTheDocument();
    expect(push).toHaveBeenCalledWith("/");

    unmount();
    push.mockClear();

    setCookie("sunpyramids-token", "mobile-token");
    notifyAuthChanged();
    render(<Header />);
    await screen.findByRole("button", { name: "Hatem" });

    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const drawer = within(screen.getByRole("dialog", { name: "Site navigation" }));
    expect(drawer.getByRole("link", { name: "Hatem" })).toHaveAttribute("href", "/profile/bookings");
    expect(drawer.getByRole("link", { name: "My Bookings" })).toHaveAttribute("href", "/profile/bookings");
    expect(drawer.getByRole("link", { name: "My Favorites" })).toHaveAttribute("href", "/profile/favourites");
    expect(drawer.getByRole("link", { name: "Account Settings" })).toHaveAttribute("href", "/profile/settings");

    await act(async () => {
      fireEvent.click(drawer.getByRole("button", { name: "Sign out" }));
    });

    await waitFor(() => {
      expect(logoutCalls).toBe(2);
    });
    expect(getCookie("sunpyramids-token")).toBeNull();
    expect(await screen.findByRole("link", { name: "Log in" })).toBeInTheDocument();
    expect(push).toHaveBeenCalledWith("/");
  });

  it("renders localized French account menu labels and /fr/profile/* links", async () => {
    currentPathname = "/fr";
    setCookie("sunpyramids-token", "fr-token");
    vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => {
      const path = new URL(String(input), window.location.href).pathname;
      if (path.endsWith("/cart/list")) return Response.json({ status: true, data: [] });
      if (path.endsWith("/profile/me")) {
        return Response.json({ status: true, data: { name: "Claire Martin", email: "claire@example.fr" } });
      }
      return Response.json({});
    }));

    render(<Header locale="fr" />);

    const trigger = await screen.findByRole("button", { name: "Claire" });
    fireEvent.click(trigger);

    const menu = screen.getByRole("menu", { name: "Paramètres du compte" });
    expect(within(menu).getByRole("menuitem", { name: "Mes réservations" })).toHaveAttribute("href", "/fr/profile/bookings");
    expect(within(menu).getByRole("menuitem", { name: "Mes favoris" })).toHaveAttribute("href", "/fr/profile/favourites");
    expect(within(menu).getByRole("menuitem", { name: "Paramètres du compte" })).toHaveAttribute("href", "/fr/profile/settings");
    expect(within(menu).getByRole("menuitem", { name: "Se déconnecter" })).toBeInTheDocument();
  });
});

describe("AccountPage sidebar navigation", () => {
  it("renders only the 3 distinct account sections and highlights Account Settings on /profile and /profile/settings", async () => {
    const profilePage = await AccountPage({ view: "profile", locale: "en" });
    const { unmount } = render(profilePage);

    const nav = screen.getByRole("navigation", { name: "Account navigation" });
    const links = within(nav).getAllByRole("link");
    expect(links).toHaveLength(3);
    expect(within(nav).queryByRole("link", { name: /Personal information/i })).not.toBeInTheDocument();

    const bookings = within(nav).getByRole("link", { name: /My Bookings/i });
    const favorites = within(nav).getByRole("link", { name: /My Favorites/i });
    const settings = within(nav).getByRole("link", { name: /Account Settings/i });

    expect(bookings).toHaveAttribute("href", "/profile/bookings");
    expect(favorites).toHaveAttribute("href", "/profile/favourites");
    expect(settings).toHaveAttribute("href", "/profile/settings");
    expect(settings).toHaveAttribute("aria-current", "page");
    expect(bookings).not.toHaveAttribute("aria-current");
    unmount();

    const settingsPage = await AccountPage({ view: "settings", locale: "en" });
    const settingsView = render(settingsPage);
    const settingsNav = within(settingsView.container).getByRole("navigation", { name: "Account navigation" });
    expect(within(settingsNav).getByRole("link", { name: /Account Settings/i })).toHaveAttribute("aria-current", "page");
    settingsView.unmount();

    const bookingsPage = await AccountPage({ view: "bookings", locale: "en" });
    const bookingsView = render(bookingsPage);
    const bookingsNav = within(bookingsView.container).getByRole("navigation", { name: "Account navigation" });
    expect(within(bookingsNav).getByRole("link", { name: /My Bookings/i })).toHaveAttribute("aria-current", "page");
    expect(within(bookingsNav).getByRole("link", { name: /Account Settings/i })).not.toHaveAttribute("aria-current");
  });
});
