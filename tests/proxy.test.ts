import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { FRONTEND_ORIGIN } from "@/lib/seo";
import { proxy } from "@/proxy";

const origin = "https://preview.example.test";

describe("public page URL redirects", () => {
  it.each([
    ["/FR/Blog/Caf%C3%A9", "/fr/blog/caf%C3%A9"],
    ["/fr/about-us/", "/fr/about-us"],
    ["/?srsltid=", "/"],
    ["/FR/About-Us/?srsltid=one&Token=AbC&Token=DeF&srsltid=two", "/fr/about-us?Token=AbC&Token=DeF"],
  ])("redirects %s to %s", async (source, destination) => {
    const response = await proxy(new NextRequest(origin + source, { method: "HEAD" }));

    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe(origin + destination);
  });

  it("uses the configured site origin for requests to its www hostname", async () => {
    const canonical = new URL(FRONTEND_ORIGIN);
    canonical.hostname = canonical.hostname.replace(/^www\./, "");

    const response = await proxy(new NextRequest(origin + "/FR/?srsltid=test", {
      headers: { host: `www.${canonical.hostname}` },
    }));

    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe(`${canonical.origin}/fr`);
  });

  it.each([
    ["GET", "/fr/about-us", "fr"],
    ["GET", "/Llms.txt?srsltid=test", "en"],
    ["GET", "/api/weather?srsltid=test", "en"],
    ["GET", "/images/CaseSensitive.webp", "en"],
    ["POST", "/FR/Cart/Checkout/?srsltid=test", "en"],
  ])("passes through %s %s and forwards the locale", async (method, path, locale) => {
    const response = await proxy(new NextRequest(origin + path, { method }));

    expect(response.headers.get("location")).toBeNull();
    expect(response.headers.get("x-middleware-request-x-sunpyramids-route-locale")).toBe(locale);
  });
});
