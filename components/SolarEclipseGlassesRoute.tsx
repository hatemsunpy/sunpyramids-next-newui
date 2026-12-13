import { getCategory, getFaqs, getHomeTours, getPage } from "@/lib/data";
import { SiteShell } from "@/components/SiteShell";
import { JsonLd } from "@/components/JsonLd";
import { SolarEclipseGlassesPage } from "@/components/SolarEclipseGlassesPage";
import type { Locale, Tour } from "@/types/api";

const PAGE_FAQ_TAGS = new Set([
  "pages.solar-eclipse-2027-glasses",
  "solar-eclipse-2027-glasses",
]);

/** Deduplicate live eclipse tours across title and category queries while preserving order. */
export function mergeUniqueTours(primary: Tour[], secondary: Tour[], limit = 4): Tour[] {
  const seen = new Set<string>();
  const merged: Tour[] = [];

  for (const tour of [...primary, ...secondary]) {
    if (!tour.id && !tour.slug) continue;
    const key = tour.id ? `id:${tour.id}` : `slug:${tour.slug}`;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(tour);
    if (merged.length >= limit) break;
  }

  return merged;
}

export async function SolarEclipseGlassesRoute({ locale = "en" }: { locale?: Locale }) {
  const [page, event, titleTours, categoryTours, allFaqs] = await Promise.all([
    getPage("solar-eclipse-2027-glasses", locale),
    getCategory("solar-eclipse-event-in-egypt-august-2027", locale),
    getHomeTours("tours?exists=wishlisted&title=*eclipse*&order_by=display_order,asc&page_limit=4", locale),
    getHomeTours(
      "tours?exists=wishlisted&categories.slug=solar-eclipse-event-in-egypt-august-2027&order_by=display_order,asc&page_limit=4",
      locale,
    ),
    getFaqs(locale, 200),
  ]);

  const tours = mergeUniqueTours(titleTours, categoryTours, 4);
  const faqs = allFaqs.filter((item) => {
    const tag = typeof item.tag === "string" ? item.tag.trim().toLowerCase() : "";
    return PAGE_FAQ_TAGS.has(tag);
  });

  return (
    <SiteShell locale={locale}>
      <JsonLd schema={page?.seo?.structure_schema} />
      <SolarEclipseGlassesPage page={page} event={event} tours={tours} faqs={faqs} locale={locale} />
    </SiteShell>
  );
}
