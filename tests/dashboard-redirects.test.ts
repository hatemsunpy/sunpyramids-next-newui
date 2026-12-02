// @vitest-environment node
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const site = "https://preview.example.test";
const source = "/tour/previous-tour";
const githubFetch = vi.fn<typeof fetch>();

function exportedRules(rules: Record<string, { redirect: { to?: string; statusCode: number } }> | []) {
  return new Response(`const RedirectRules = ${JSON.stringify(rules)}\nexport default RedirectRules;`, {
    headers: { etag: '"rules-v1"' },
  });
}

function request(path: string, method = "HEAD") {
  return new NextRequest(site + path, { method });
}

beforeEach(() => {
  vi.resetModules();
  githubFetch.mockReset();
  vi.stubGlobal("fetch", githubFetch);
  vi.stubEnv("DASHBOARD_REDIRECTS_REPOSITORY", "example/dashboard-published-rules");
  vi.stubEnv("DASHBOARD_REDIRECTS_REF", "published");
  vi.stubEnv("DASHBOARD_REDIRECTS_PATH", "exports/redirect-rules.js");
  vi.stubEnv("DASHBOARD_REDIRECTS_TOKEN", "read-only-fixture");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Dashboard redirect publication", () => {
  it("applies the exported status and destination and skips HTTP caching", async () => {
    githubFetch.mockResolvedValueOnce(exportedRules({
      [source]: { redirect: { to: "/fr/tour/current-tour?source=dashboard", statusCode: 302 } },
    }));
    const { proxy } = await import("@/proxy");

    const response = await proxy(request(source));

    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe(site + "/fr/tour/current-tour?source=dashboard");
    expect(response.headers.get("cache-control")).toBe("no-store");
    const [url, options] = githubFetch.mock.calls[0];
    expect(String(url)).toBe(
      "https://api.github.com/repos/example/dashboard-published-rules/contents/exports/redirect-rules.js?ref=published",
    );
    expect(new Headers(options?.headers).get("accept")).toBe("application/vnd.github.raw+json");
    expect(new Headers(options?.headers).get("authorization")).toBe("Bearer read-only-fixture");
  });

  it("prefers a query-specific rule and returns 410 without a Location header", async () => {
    const path = "/_nuxt/Previous%2FPage.js";
    githubFetch.mockResolvedValueOnce(exportedRules({
      [path]: { redirect: { statusCode: 404 } },
      [path + "?utm_source=Google&filter=Two+Words"]: {
        redirect: { to: "/ignored-for-gone", statusCode: 410 },
      },
    }));
    const { proxy } = await import("@/proxy");

    const gone = await proxy(request("/_nuxt/Previous%2fPage.js?filter=Two%20Words&utm_source=Google"));

    expect(gone.status).toBe(410);
    expect(gone.headers.get("location")).toBeNull();
    expect(gone.headers.get("x-robots-tag")).toBe("noindex");
    expect((await proxy(request(path + "?utm_source=Other"))).status).toBe(404);
  });

  it("shares cold reads and applies changes and deletions after revalidation", async () => {
    const clock = vi.spyOn(Date, "now").mockReturnValue(100_000);
    githubFetch.mockResolvedValueOnce(exportedRules({
      [source]: { redirect: { to: "/new-tour", statusCode: 301 } },
    }));
    githubFetch.mockResolvedValueOnce(exportedRules({
      [source]: { redirect: { statusCode: 410 } },
    }));
    githubFetch.mockResolvedValueOnce(exportedRules([]));
    const { proxy } = await import("@/proxy");

    const first = await Promise.all([proxy(request(source)), proxy(request(source))]);
    expect(first.map((response) => response.status)).toEqual([301, 301]);
    expect(githubFetch).toHaveBeenCalledTimes(1);

    clock.mockReturnValue(161_000);
    expect((await proxy(request(source))).status).toBe(410);
    expect(new Headers(githubFetch.mock.calls[1][1]?.headers).get("if-none-match")).toBe('"rules-v1"');

    clock.mockReturnValue(222_000);
    expect((await proxy(request(source))).headers.get("x-middleware-next")).toBe("1");
  });

  it("keeps the last valid export for a bounded time on upstream failures", async () => {
    let now = 100_000;
    vi.spyOn(Date, "now").mockImplementation(() => now);
    vi.spyOn(console, "warn").mockImplementation(() => {});
    githubFetch.mockResolvedValueOnce(exportedRules({
      [source]: { redirect: { statusCode: 410 } },
    }));
    githubFetch.mockImplementation(async () => new Response("Unavailable", { status: 503 }));
    const { proxy } = await import("@/proxy");

    expect((await proxy(request(source))).status).toBe(410);
    now += 61_000;
    expect((await proxy(request(source))).status).toBe(410);
    now += 540_000;
    expect((await proxy(request(source))).headers.get("x-middleware-next")).toBe("1");
  });

  it("refreshes a warm cache in the background and handles a matching ETag", async () => {
    const clock = vi.spyOn(Date, "now").mockReturnValue(100_000);
    githubFetch.mockResolvedValueOnce(exportedRules({
      [source]: { redirect: { statusCode: 410 } },
    }));
    githubFetch.mockResolvedValueOnce(new Response(null, { status: 304 }));
    const { getDashboardRule } = await import("@/lib/dashboard-redirects");
    const url = new URL(site + source);
    const waitUntil = vi.fn<(refresh: Promise<void>) => void>();

    expect((await getDashboardRule(url))?.status).toBe(410);
    clock.mockReturnValue(161_000);
    expect((await getDashboardRule(url, waitUntil))?.status).toBe(410);
    expect(waitUntil).toHaveBeenCalledTimes(1);
    await waitUntil.mock.calls[0][0];
    clock.mockReturnValue(182_000);
    expect((await getDashboardRule(url))?.status).toBe(410);
    expect(githubFetch).toHaveBeenCalledTimes(2);
  });

  it.each([
    { [source]: { redirect: { to: "/example/..//other.example", statusCode: 301 } } },
    {
      [source]: { redirect: { to: "/loop", statusCode: 301 } },
      "/loop": { redirect: { to: source, statusCode: 301 } },
    },
  ])("rejects invalid redirect publications", async (rules) => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    githubFetch.mockResolvedValueOnce(exportedRules(rules));
    const { proxy } = await import("@/proxy");

    expect((await proxy(request(source))).headers.get("x-middleware-next")).toBe("1");
  });

  it("does not fetch for protected paths or mutation requests", async () => {
    const { proxy } = await import("@/proxy");
    for (const input of [
      request("/fr/cart/checkout"), request("/api/weather"), request("/en"), request(source, "POST"),
    ]) {
      expect((await proxy(input)).headers.get("x-middleware-next")).toBe("1");
    }
    expect(githubFetch).not.toHaveBeenCalled();
  });

  it("uses the standard routing path when publication is unconfigured", async () => {
    vi.stubEnv("DASHBOARD_REDIRECTS_REPOSITORY", "");
    const { proxy } = await import("@/proxy");

    expect((await proxy(request(source))).headers.get("x-middleware-next")).toBe("1");
    expect(githubFetch).not.toHaveBeenCalled();
  });
});
