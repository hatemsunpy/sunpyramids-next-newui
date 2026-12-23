// Minimal, non-caching service worker for PWA installability.
// Intentionally does NOT intercept fetch requests or cache API/commerce/HTML
// responses so Laravel remains the authoritative live source of truth and
// checkout/auth/payment flows are never served stale data.

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});
