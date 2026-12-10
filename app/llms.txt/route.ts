import { getPublicSiteSettings, getTripTaxonomy } from "@/lib/data";
import { buildLlmsTxt } from "@/lib/llms";
import { SITEMAP_REVALIDATE_SECONDS } from "@/lib/sitemap/config";
import { getSitemapCatalog } from "@/lib/sitemap/service";

// Route segment config must be a statically analyzable literal in Next.js.
export const revalidate = 86400;
export const dynamic = "force-dynamic";

export async function GET() {
  const [catalog, taxonomy, settings] = await Promise.all([
    getSitemapCatalog(),
    getTripTaxonomy("en"),
    getPublicSiteSettings("en"),
  ]);
  const body = buildLlmsTxt({ catalog, taxonomy, settings });
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": `public, s-maxage=${SITEMAP_REVALIDATE_SECONDS}, stale-while-revalidate=${SITEMAP_REVALIDATE_SECONDS}`,
    },
  });
}
