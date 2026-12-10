import type { Metadata } from "next";
import {
  MultiCountryRoutePage,
  type MultiCountrySearchParams,
  generateMultiCountryMetadata,
} from "@/components/multi-country/MultiCountryRoutePage";

type Props = {
  params: Promise<{ slug?: string[] }>;
  searchParams: Promise<MultiCountrySearchParams>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return generateMultiCountryMetadata(slug, "en");
}

export default async function Page({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  return <MultiCountryRoutePage rawSlug={slug} locale="en" searchParams={query} />;
}
