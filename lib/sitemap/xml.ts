import { FRONTEND_ORIGIN } from "@/lib/seo";
import { withLocale } from "@/lib/locales";
import type { SitemapRecord } from "@/lib/sitemap/types";
import type { Locale } from "@/types/api";

const XML_DECLARATION = '<?xml version="1.0" encoding="UTF-8"?>';
const STYLESHEET_INSTRUCTION = '<?xml-stylesheet type="text/css" href="/sitemap.css"?>';

const NON_BROWSER_UA =
  /bot|crawl|spider|slurp|chatgpt|openai|claude|anthropic|perplexity|google-extended|googleother|meta-external|facebookexternalhit|bytespider|screaming frog|sitebulb|semrush|ahrefs|curl|wget|python|node|go-http-client|axios|undici|postman|insomnia/;

export function prefersBrowserSitemapView(request?: Request): boolean {
  if (!request) return false;
  const accept = request.headers.get("accept")?.toLowerCase() ?? "";
  if (!accept.includes("text/html")) return false;
  const ua = request.headers.get("user-agent")?.toLowerCase().trim() ?? "";
  if (!ua || NON_BROWSER_UA.test(ua)) {
    return false;
  }
  return true;
}

export function escapeXml(xmlText: string) {
  return xmlText
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function absolutePublicUrl(path: string) {
  const normalizedPath = path === "/" ? "/" : `/${path.replace(/^\/+|\/+$/g, "")}`;
  const origin = `${FRONTEND_ORIGIN.replace(/\/+$/, "")}/`;
  return new URL(normalizedPath, origin)
    .toString()
    .replace(/\/$/, normalizedPath === "/" ? "" : "/");
}

function localizedUrl(record: SitemapRecord, locale: Locale) {
  const path = new URL(record.loc).pathname;
  return absolutePublicUrl(withLocale(path, locale));
}

export function sitemapRecordXml(record: SitemapRecord, documentLocale: Locale) {
  const englishUrl = localizedUrl(record, "en");
  const alternates = [
    `<xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(englishUrl)}" />`,
    ...record.locales.map((locale) =>
      `<xhtml:link rel="alternate" hreflang="${locale}" href="${escapeXml(localizedUrl(record, locale))}" />`,
    ),
  ];
  const images = record.images.map((image) => [
    "<image:image>",
    `<image:loc>${escapeXml(image.loc)}</image:loc>`,
    image.title ? `<image:title>${escapeXml(image.title)}</image:title>` : "",
    "</image:image>",
  ].filter(Boolean).join(""));

  return [
    "<url>",
    `<loc>${escapeXml(localizedUrl(record, documentLocale))}</loc>`,
    record.lastmod ? `<lastmod>${escapeXml(record.lastmod)}</lastmod>` : "",
    ...alternates,
    ...images,
    "</url>",
  ].filter(Boolean).join("");
}

export function sitemapRecordXmlEntries(record: SitemapRecord) {
  return record.locales.map((locale) => sitemapRecordXml(record, locale));
}

export function sitemapUrlsetXml(
  records: SitemapRecord[],
  options?: { browserView?: boolean },
) {
  return [
    XML_DECLARATION,
    STYLESHEET_INSTRUCTION,
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...records.flatMap(sitemapRecordXmlEntries),
    ...(options?.browserView
      ? ['<script xmlns="http://www.w3.org/1999/xhtml" src="/sitemap-view.js" defer="defer"></script>']
      : []),
    "</urlset>",
  ].join("\n");
}

export function sitemapIndexXml(
  children: { loc: string; lastmod?: string; count?: number }[],
  options?: { browserView?: boolean },
) {
  const countsCsv = children
    .map((child) => (child.count != null ? String(child.count) : ""))
    .join(",");

  return [
    XML_DECLARATION,
    STYLESHEET_INSTRUCTION,
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...children.map((child) => [
      "<sitemap>",
      `<loc>${escapeXml(child.loc)}</loc>`,
      child.lastmod ? `<lastmod>${escapeXml(child.lastmod)}</lastmod>` : "",
      "</sitemap>",
    ].filter(Boolean).join("")),
    ...(options?.browserView
      ? [
          `<script xmlns="http://www.w3.org/1999/xhtml" src="/sitemap-view.js" defer="defer" data-counts="${escapeXml(countsCsv)}"></script>`,
        ]
      : []),
    "</sitemapindex>",
  ].join("\n");
}
