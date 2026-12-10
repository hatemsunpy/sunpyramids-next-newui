import { describe, expect, it } from "vitest";
import { xmlResponse } from "@/lib/sitemap/response";
import type { SitemapRecord } from "@/lib/sitemap/types";
import {
  prefersBrowserSitemapView,
  sitemapIndexXml,
  sitemapUrlsetXml,
} from "@/lib/sitemap/xml";

const sampleRecords: SitemapRecord[] = [
  {
    loc: "https://sunpyramidstours.com/about-us",
    lastmod: "2026-11-01T14:26:42.000Z",
    locales: ["en", "fr"],
    images: [{ loc: "https://cdn.sunpyramidstours.com/banner.webp", title: "About Us" }],
  },
];

describe("prefersBrowserSitemapView", () => {
  it("enables browser viewer only for interactive browser requests accepting HTML", () => {
    expect(
      prefersBrowserSitemapView(
        new Request("https://sunpyramidstours.com/sitemap.xml", {
          headers: {
            accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "user-agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/135.0.0.0 Safari/537.36",
          },
        }),
      ),
    ).toBe(true);

    expect(
      prefersBrowserSitemapView(
        new Request("https://sunpyramidstours.com/sitemap.xml", {
          headers: {
            accept: "application/xml,text/xml;q=0.9",
            "user-agent": "Mozilla/5.0 Chrome/135.0.0.0",
          },
        }),
      ),
    ).toBe(false);

    expect(
      prefersBrowserSitemapView(
        new Request("https://sunpyramidstours.com/sitemap.xml", {
          headers: {
            accept: "text/html,application/xhtml+xml",
            "user-agent": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
          },
        }),
      ),
    ).toBe(false);

    expect(
      prefersBrowserSitemapView(
        new Request("https://sunpyramidstours.com/sitemap.xml", {
          headers: {
            accept: "text/html",
            "user-agent": "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
          },
        }),
      ),
    ).toBe(false);

    expect(
      prefersBrowserSitemapView(
        new Request("https://sunpyramidstours.com/sitemap.xml", {
          headers: {
            accept: "text/html",
            "user-agent": "curl/8.5.0",
          },
        }),
      ),
    ).toBe(false);

    for (const aiAgent of [
      "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.0; +https://openai.com/gptbot",
      "OAI-SearchBot/1.0; +https://openai.com/searchbot",
      "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot",
      "ClaudeBot/1.0; +claudebot@anthropic.com",
      "Claude-Web/1.0",
      "anthropic-ai",
      "PerplexityBot/1.0",
      "Perplexity-User/1.0",
      "Google-Extended",
      "meta-externalagent/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler)",
      "Bytespider",
      "CCBot/2.0",
      "",
    ]) {
      expect(
        prefersBrowserSitemapView(
          new Request("https://sunpyramidstours.com/sitemap.xml", {
            headers: {
              accept: "text/html,application/xhtml+xml,application/xml;q=0.9",
              ...(aiAgent ? { "user-agent": aiAgent } : {}),
            },
          }),
        ),
      ).toBe(false);
    }

    expect(prefersBrowserSitemapView()).toBe(false);
  });
});

describe("sitemap XML rendering and caching headers", () => {
  it("keeps crawler XML completely free of scripts", () => {
    const indexXml = sitemapIndexXml([
      { loc: "https://sunpyramidstours.com/sitemap-pages.xml", lastmod: "2026-11-16T11:30:39.000Z", count: 856 },
    ]);
    const urlsetXml = sitemapUrlsetXml(sampleRecords);

    expect(indexXml).not.toContain("<script");
    expect(urlsetXml).not.toContain("<script");
    expect(indexXml).toContain('href="/sitemap.css"');
  });

  it("embeds sitemap-view.js and data-counts only when browserView is true", () => {
    const indexXml = sitemapIndexXml(
      [
        { loc: "https://sunpyramidstours.com/sitemap-pages.xml", count: 856 },
        { loc: "https://sunpyramidstours.com/sitemap-posts.xml", count: 826 },
      ],
      { browserView: true },
    );
    const urlsetXml = sitemapUrlsetXml(sampleRecords, { browserView: true });

    expect(indexXml).toContain(
      '<script xmlns="http://www.w3.org/1999/xhtml" src="/sitemap-view.js" defer="defer" data-counts="856,826"></script>',
    );
    expect(urlsetXml).toContain(
      '<script xmlns="http://www.w3.org/1999/xhtml" src="/sitemap-view.js" defer="defer"></script>',
    );
  });

  it("sets private no-store for browser responses and shared CDN cache for crawler responses", () => {
    const crawlerRes = xmlResponse("<sitemapindex />", 200, { browserView: false });
    expect(crawlerRes.headers.get("cache-control")).toContain("public, s-maxage=86400");
    expect(crawlerRes.headers.get("vary")).toBe("Accept");

    const browserRes = xmlResponse("<sitemapindex />", 200, { browserView: true });
    expect(browserRes.headers.get("cache-control")).toBe("private, no-store");
    expect(browserRes.headers.get("vary")).toBe("Accept");
  });
});
