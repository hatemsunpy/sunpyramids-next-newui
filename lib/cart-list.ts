import { useEffect, useState } from "react";
import { apiGet, getCookie } from "@/lib/client-api";
import type { Locale } from "@/types/api";

type CartListResponse = { status?: boolean; message?: string; data?: unknown };
const cartChangedEvent = "cart:changed";
const pendingLists = new Map<Locale, { token: string | null; request: Promise<CartListResponse> }>();

export function fetchCartList(locale: Locale, withToken: boolean) {
  const token = withToken ? getCookie("sunpyramids-token") : null;
  const pending = pendingLists.get(locale);
  if (pending && pending.token === token) return pending.request;

  // Share only in-flight reads between the page and header.
  const request = apiGet<CartListResponse>("cart/list", locale, withToken);
  pendingLists.set(locale, { token, request });
  const clearPending = () => {
    if (pendingLists.get(locale)?.request === request) pendingLists.delete(locale);
  };
  void request.then(clearPending, clearPending);
  return request;
}

export function notifyCartChanged() {
  pendingLists.clear();
  window.dispatchEvent(new Event(cartChangedEvent));
}

export function useCartCount(locale: Locale) {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let sequence = 0;
    let sessionToken = getCookie("sunpyramids-token");

    async function refresh() {
      const current = ++sequence;
      const token = getCookie("sunpyramids-token");
      if (token !== sessionToken) {
        sessionToken = token;
        setCount(null);
      }

      let count: number | null = null;
      try {
        const response = await fetchCartList(locale, Boolean(token));
        if (response.status !== false && Array.isArray(response.data)) count = response.data.length;
      } catch {
        // Without a confirmed list, show the regular cart link.
      }
      if (current === sequence && token === getCookie("sunpyramids-token")) setCount(count);
    }

    const refreshWhenVisible = () => { if (!document.hidden) void refresh(); };
    const refreshRestoredPage = (event: PageTransitionEvent) => { if (event.persisted) void refresh(); };
    void refresh();
    window.addEventListener(cartChangedEvent, refresh);
    window.addEventListener("pageshow", refreshRestoredPage);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      sequence += 1;
      window.removeEventListener(cartChangedEvent, refresh);
      window.removeEventListener("pageshow", refreshRestoredPage);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [locale]);

  return count;
}
