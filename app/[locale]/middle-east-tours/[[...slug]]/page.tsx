import type { Metadata } from "next";
import {
  MultiCountryRoutePage,
  type MultiCountrySearchParams,
  generateMultiCountryMetadata,
} from "@/components/multi-country/MultiCountryRoutePage";
import { resolvePrefixedLocale } from "@/lib/route-helpers";

type Props = {
  params: Promise<{ locale: string; slug?: string[] }>;
  searchParams: Promise<MultiCountrySearchParams>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolved = await params;
  const locale = await resolvePrefixedLocale(Promise.resolve({ locale: resolved.locale }));
  return generateMultiCountryMetadata(resolved.slug, locale);
}

export default async function Page({ params, searchParams }: Props) {
  const [resolved, query] = await Promise.all([params, searchParams]);
  const locale = await resolvePrefixedLocale(Promise.resolve({ locale: resolved.locale }));
  return <MultiCountryRoutePage rawSlug={resolved.slug} locale={locale} searchParams={query} />;
}
