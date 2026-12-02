import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { getDashboardRule } from "@/lib/dashboard-redirects";
import { localeFromPathname } from "@/lib/locales";
import { FRONTEND_ORIGIN } from "@/lib/seo";

const canonicalSite = new URL(FRONTEND_ORIGIN);
canonicalSite.hostname = canonicalSite.hostname.replace(/^www\./, "");
const wwwHostname = `www.${canonicalSite.hostname}`;

const servicePath = /^\/(?:_next|api|media|fonts|icons|images|lottie|\.well-known|sitemap-tours)(?:\/|$)/i;
const rootFilePath = /^\/[^/]+\.[^/]+\/?$/;
const protectedPath = /^\/(?:(?:fr|de|it|pt|es|zh)\/)?(?:_next|api|media|\.well-known|auth|cart|profile|order|social-login|sitemap-tours)(?:\/|$)|^\/en(?:\/|$)|^\/(?:robots\.txt|sitemap(?:-[^/]+)?\.xml)\/?$/i;

export async function proxy(request: NextRequest, event?: NextFetchEvent) {
  const { pathname } = request.nextUrl;

  if (request.method === "GET" || request.method === "HEAD") {
    // A NextURL clone keeps the original trailing-slash setting when serialized.
    const url = new URL(request.url);
    const requestHostname = request.headers.get("host")?.split(":", 1)[0]?.toLowerCase();

    if (url.hostname === wwwHostname || requestHostname === wwwHostname) {
      url.protocol = canonicalSite.protocol;
      url.hostname = canonicalSite.hostname;
      url.port = canonicalSite.port;
    }

    if (!protectedPath.test(pathname)) {
      const rule = await getDashboardRule(url, event?.waitUntil.bind(event));
      if (rule && "destination" in rule) {
        url.pathname = rule.destination.pathname;
        url.search = rule.destination.search;
        url.hash = rule.destination.hash;
        return NextResponse.redirect(url, {
          status: rule.status,
          headers: { "Cache-Control": "no-store" },
        });
      }
      if (rule) {
        return new NextResponse(null, {
          status: rule.status,
          headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
        });
      }
    }

    if (!servicePath.test(pathname) && !rootFilePath.test(pathname)) {
      // Keep escape sequences intact when lowercasing the path.
      url.pathname = pathname
        .replace(/%[\da-fA-F]{2}|[A-Z]/g, (part) =>
          part.startsWith("%") ? part : part.toLowerCase(),
        )
        .replace(/\/+$/, "") || "/";

      if (url.searchParams.has("srsltid")) {
        url.searchParams.delete("srsltid");
      }

      if (url.href !== request.url) {
        return NextResponse.redirect(url, 301);
      }
    }
  }

  const locale = localeFromPathname(pathname);
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-sunpyramids-route-locale", locale);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
