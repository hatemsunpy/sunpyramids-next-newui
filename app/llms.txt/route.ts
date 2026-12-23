import { buildLlmsTxt, loadLlmsData } from "@/lib/llms";
import { SITEMAP_REVALIDATE_SECONDS } from "@/lib/sitemap/config";

// Prerender statically at build time and refresh via ISR (stale-while-revalidate)
// so /llms.txt always responds well within Lighthouse's ~2s Agentic Browsing timeout.
// Route segment config must be a statically analyzable literal in Next.js.
export const dynamic = "force-static";
export const revalidate = 86400;

export async function GET() {
  const data = await loadLlmsData();
  const body = buildLlmsTxt(data);
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": `public, s-maxage=${SITEMAP_REVALIDATE_SECONDS}, stale-while-revalidate=${SITEMAP_REVALIDATE_SECONDS}`,
    },
  });
}
