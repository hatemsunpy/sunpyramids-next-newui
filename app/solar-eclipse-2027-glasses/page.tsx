import "@/styles/interior.scss";
import { SolarEclipseGlassesRoute } from "@/components/SolarEclipseGlassesRoute";
import { getPage } from "@/lib/data";
import { metadataFromPage } from "@/lib/seo";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("solar-eclipse-2027-glasses", "en");
  return metadataFromPage(page, "/solar-eclipse-2027-glasses", "en");
}

export default function Page() {
  return <SolarEclipseGlassesRoute locale="en" />;
}
