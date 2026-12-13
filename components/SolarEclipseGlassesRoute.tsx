import { getPage, getCategory, getTours, tourListData } from "@/lib/data";
import { SiteShell } from "@/components/SiteShell";
import { JsonLd } from "@/components/JsonLd";
import { SolarEclipseGlassesPage } from "@/components/SolarEclipseGlassesPage";
import type { Locale } from "@/types/api";

export async function SolarEclipseGlassesRoute({ locale = "en" }: { locale?: Locale }) {
  const [page, event, toursResponse] = await Promise.all([
    getPage("solar-eclipse-2027-glasses", locale),
    getCategory("solar-eclipse-event-in-egypt-august-2027", locale),
    getTours("tours?title=*eclipse*&order_by=display_order,asc", locale, 4),
  ]);

  const tours = tourListData(toursResponse);

  return (
    <SiteShell locale={locale}>
      <JsonLd schema={page?.seo?.structure_schema} />
      <SolarEclipseGlassesPage page={page} event={event} tours={tours} locale={locale} />
    </SiteShell>
  );
}
