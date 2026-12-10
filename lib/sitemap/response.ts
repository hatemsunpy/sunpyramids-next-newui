import { SITEMAP_HEADERS } from "@/lib/sitemap/config";

export function xmlResponse(
  xml: string,
  status = 200,
  options?: { browserView?: boolean },
) {
  const headers: Record<string, string> = options?.browserView
    ? {
        "Content-Type": SITEMAP_HEADERS["Content-Type"],
        "Cache-Control": "private, no-store",
        Vary: "Accept",
      }
    : {
        ...SITEMAP_HEADERS,
        Vary: "Accept",
      };

  return new Response(xml, { status, headers });
}
