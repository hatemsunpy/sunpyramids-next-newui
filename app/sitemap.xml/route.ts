import { catalogGroups, latestLastmod } from "@/lib/sitemap/builders";
import { xmlResponse } from "@/lib/sitemap/response";
import { getSitemapCatalog } from "@/lib/sitemap/service";
import {
  absolutePublicUrl,
  prefersBrowserSitemapView,
  sitemapIndexXml,
} from "@/lib/sitemap/xml";

// Route segment config must be a statically analyzable literal in Next.js.
export const revalidate = 86400;
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const browserView = prefersBrowserSitemapView(request);
  const catalog = await getSitemapCatalog();
  const children = catalogGroups(catalog).map(({ route, records }) => ({
    loc: absolutePublicUrl(route),
    lastmod: latestLastmod(records),
    count: records.reduce((sum, record) => sum + record.locales.length, 0),
  }));
  return xmlResponse(sitemapIndexXml(children, { browserView }), 200, { browserView });
}
