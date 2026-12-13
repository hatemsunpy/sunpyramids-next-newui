import "@/styles/interior.scss";
import { SolarEclipseGlassesRoute } from "@/components/SolarEclipseGlassesRoute";
import { getPage } from "@/lib/data";
import { metadataFromPage } from "@/lib/seo";
import { resolvePrefixedLocale } from "@/lib/route-helpers";
import type { Metadata } from "next";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolvePrefixedLocale(params);
  const page = await getPage("solar-eclipse-2027-glasses", locale);
  return metadataFromPage(page, `/${locale}/solar-eclipse-2027-glasses`, locale);
}

export default async function Page({ params }: Props) {
  const locale = await resolvePrefixedLocale(params);
  return <SolarEclipseGlassesRoute locale={locale} />;
}
