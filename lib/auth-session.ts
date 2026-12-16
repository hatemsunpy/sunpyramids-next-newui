import { useEffect, useState } from "react";
import { notifyCartChanged } from "@/lib/cart-list";
import { ApiClientError, apiGet, apiPost, getCookie, setCookie } from "@/lib/client-api";
import type { Locale } from "@/types/api";

export type AuthSessionUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
};

type ProfileApiResponse = {
  status?: boolean;
  message?: string;
  data?: Record<string, unknown> | null;
};

const authChangedEvent = "sunpyramids:auth-changed";

let cachedSession: { token: string; user: AuthSessionUser | null; loaded: boolean } | null = null;
let pendingProfile: { token: string; request: Promise<AuthSessionUser | null> } | null = null;

function trimmedString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function extractAuthSessionUser(data: unknown): AuthSessionUser | null {
  if (!data || typeof data !== "object") return null;
  const record = data as Record<string, unknown>;
  const name = trimmedString(record.name);
  const email = trimmedString(record.email);
  const image = trimmedString(record.image);
  if (!name && !email && !image) return null;
  return { name, email, image };
}

export function notifyAuthChanged(prime?: { token: string; user?: AuthSessionUser | null }) {
  pendingProfile = null;
  if (prime?.token) {
    cachedSession = {
      token: prime.token,
      user: prime.user ?? null,
      loaded: Boolean(prime.user?.name),
    };
  } else if (!getCookie("sunpyramids-token")) {
    cachedSession = null;
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(authChangedEvent));
  }
}

export async function fetchAuthUser(locale: Locale = "en"): Promise<AuthSessionUser | null> {
  const token = getCookie("sunpyramids-token");
  if (!token) {
    cachedSession = null;
    pendingProfile = null;
    return null;
  }

  if (cachedSession && cachedSession.token === token && cachedSession.loaded) {
    return cachedSession.user;
  }

  if (pendingProfile && pendingProfile.token === token) {
    return pendingProfile.request;
  }

  const request = (async (): Promise<AuthSessionUser | null> => {
    try {
      const response = await apiGet<ProfileApiResponse>("profile/me", locale, true);
      const user = extractAuthSessionUser(response.data);
      if (getCookie("sunpyramids-token") === token) {
        cachedSession = { token, user, loaded: true };
      }
      return user;
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 401) {
        setCookie("sunpyramids-token", null);
        setCookie("sunpyramids-user", null);
        cachedSession = null;
        notifyAuthChanged();
        notifyCartChanged();
      }
      return null;
    }
  })();

  pendingProfile = { token, request };
  const clearPending = () => {
    if (pendingProfile?.request === request) pendingProfile = null;
  };
  void request.then(clearPending, clearPending);
  return request;
}

export async function logoutAuthSession(locale: Locale = "en"): Promise<void> {
  try {
    await apiPost<ProfileApiResponse>("profile/logout", {}, locale, true);
  } catch {
    // Local logout must still complete when a stale token cannot be revoked.
  } finally {
    setCookie("sunpyramids-token", null);
    setCookie("sunpyramids-user", null);
    cachedSession = null;
    pendingProfile = null;
    notifyAuthChanged();
    notifyCartChanged();
  }
}

export function useAuthSession(locale: Locale): { isAuthenticated: boolean; user: AuthSessionUser | null } {
  const [session, setSession] = useState<{ isAuthenticated: boolean; user: AuthSessionUser | null }>({
    isAuthenticated: false,
    user: null,
  });

  useEffect(() => {
    let active = true;
    let sequence = 0;

    async function syncSession() {
      const current = ++sequence;
      const token = getCookie("sunpyramids-token");
      if (!token) {
        cachedSession = null;
        if (active && current === sequence) {
          setSession({ isAuthenticated: false, user: null });
        }
        return;
      }

      if (cachedSession && cachedSession.token === token && cachedSession.loaded) {
        if (active && current === sequence) {
          setSession({ isAuthenticated: true, user: cachedSession.user });
        }
        return;
      }

      if (active && current === sequence) {
        setSession({
          isAuthenticated: true,
          user: cachedSession?.token === token ? cachedSession.user : null,
        });
      }

      const user = await fetchAuthUser(locale);
      if (!active || current !== sequence) return;
      const latestToken = getCookie("sunpyramids-token");
      if (!latestToken) {
        setSession({ isAuthenticated: false, user: null });
        return;
      }
      setSession({ isAuthenticated: true, user });
    }

    const handleVisibility = () => {
      if (!document.hidden) void syncSession();
    };
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) void syncSession();
    };
    const handleFocus = () => {
      void syncSession();
    };
    const handleAuthChanged = () => {
      void syncSession();
    };

    void syncSession();
    window.addEventListener(authChangedEvent, handleAuthChanged);
    window.addEventListener("pageshow", handlePageShow);
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      active = false;
      sequence += 1;
      window.removeEventListener(authChangedEvent, handleAuthChanged);
      window.removeEventListener("pageshow", handlePageShow);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [locale]);

  return session;
}
