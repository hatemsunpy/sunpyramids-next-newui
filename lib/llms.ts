import { canonicalEgyptToursCategoryPath } from "@/lib/egypt-tours";
import { locales } from "@/lib/locales";
import { FRONTEND_ORIGIN } from "@/lib/seo";
import { siteContact } from "@/lib/site-contact";
import { catalogGroups } from "@/lib/sitemap/builders";
import type { SitemapCatalog } from "@/lib/sitemap/types";
import type { ApiPage, PublicSiteSettings, TripTaxonomy } from "@/types/api";

const CORE_COLLECTION_SPECS = [
  {
    slug: "one-day-tours",
    fallbackTitle: "One Day Tours",
    description: "Single-day guided excursions across major Egyptian cities and monuments.",
  },
  {
    slug: "multi-days-tours",
    fallbackTitle: "Multi-Day Tours",
    description: "Extended multi-city Egypt itineraries, classic routes, and desert packages.",
  },
  {
    slug: "nile-cruises",
    fallbackTitle: "Nile Cruises",
    description: "Luxury, deluxe, superior, standard, and dahabiya Nile cruise itineraries.",
  },
  {
    slug: "shore-excursions",
    fallbackTitle: "Shore Excursions",
    description: "Port-to-monument excursions for cruise passengers arriving at Egyptian ports.",
  },
  {
    slug: "middle-east-tours",
    fallbackTitle: "Multi-Country Journeys",
    description: "Combined itineraries starting in Egypt and extending across neighboring destinations.",
  },
] as const;

const KEY_PAGE_SPECS = [
  {
    path: "/egypt-travel-guide",
    title: "Egypt Travel Guide",
    description: "Destination handbooks, historical context, and trip planning guides.",
  },
  {
    path: "/blogs/all-blogs",
    title: "Travel Blog",
    description: "Editorial articles covering Egyptian monuments, culture, and travel logistics.",
  },
  {
    path: "/events",
    title: "Events & Seasonal Experiences",
    description: "Special cultural and seasonal events in Egypt.",
  },
  {
    path: "/make-your-trip",
    title: "Tailor-Made Trip Request",
    description: "Custom itinerary planning form for personalized multi-stop trips.",
  },
  {
    path: "/rent-car",
    title: "Private Car Rental & Transfers",
    description: "Private vehicle hire and intercity transfers in Egypt.",
  },
  {
    path: "/about-us",
    title: "About Us",
    description: "Company background, operating standards, and licensed guiding team.",
  },
  {
    path: "/faqs",
    title: "Frequently Asked Questions",
    description: "Practical answers on visas, safety, permits, bookings, and logistics.",
  },
  {
    path: "/sustainability",
    title: "Sustainability",
    description: "Responsible tourism commitments across local communities and heritage sites.",
  },
  {
    path: "/contact-us",
    title: "Contact Us",
    description: "Direct inquiry channels, office address, and support contacts.",
  },
] as const;

function cleanLabel(item: Pick<ApiPage, "title" | "name" | "slug">, fallback = ""): string {
  const raw = item.title || item.name || fallback || item.slug || "";
  return raw.replace(/\s+/g, " ").trim();
}

function isEnabledIndexable(item: ApiPage): boolean {
  if (item.enabled === false) return false;
  return !item.seo?.robots?.toLowerCase().includes("noindex");
}

function urlFor(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${FRONTEND_ORIGIN.replace(/\/+$/, "")}${normalized === "/" ? "" : normalized}`;
}

export function buildLlmsTxt({
  catalog,
  taxonomy,
  settings,
}: {
  catalog: SitemapCatalog;
  taxonomy: TripTaxonomy;
  settings?: PublicSiteSettings | null;
}): string {
  const indexableTaxonomyPaths = new Set(
    catalog.taxonomies.map((record) => new URL(record.loc).pathname),
  );
  const indexablePagePaths = new Set(
    catalog.pages.map((record) => new URL(record.loc).pathname),
  );

  const byId = new Map<number, ApiPage>();
  const bySlug = new Map<string, ApiPage>();
  for (const cat of taxonomy.allCategories) {
    if (cat.id != null) byId.set(Number(cat.id), cat);
    if (typeof cat.slug === "string" && cat.slug.trim()) bySlug.set(cat.slug.trim(), cat);
  }

  const isVisibleCategoryPath = (path: string | null, item: ApiPage): path is string => {
    if (!path || !isEnabledIndexable(item)) return false;
    if (indexableTaxonomyPaths.size > 0 && !indexableTaxonomyPaths.has(path)) return false;
    return true;
  };

  const lines: string[] = [
    "# Sun Pyramids Tours",
    "",
    "> Sun Pyramids Tours is an Egypt and Middle East tour operator offering day tours, multi-day packages, Nile cruises, shore excursions, and multi-country itineraries.",
    "",
    "## Languages & Live Catalog",
    `- Primary English root: ${urlFor("/")}`,
    `- Supported localized editions: ${locales.filter((l) => l !== "en").map((l) => `/${l}`).join(", ")}`,
    "- Tour pricing, seasonal availability, and itinerary options are maintained live on each tour page via the backend catalog.",
    "",
    "## Core Tour Collections",
  ];

  for (const spec of CORE_COLLECTION_SPECS) {
    const cat = bySlug.get(spec.slug);
    const resolvedPath =
      (cat
        ? canonicalEgyptToursCategoryPath(cat, taxonomy.allCategories)
        : spec.slug === "middle-east-tours"
          ? "/middle-east-tours"
          : `/egypt-tours/${spec.slug}`) ?? `/egypt-tours/${spec.slug}`;
    const label = cat ? cleanLabel(cat, spec.fallbackTitle) : spec.fallbackTitle;
    lines.push(`- [${label}](${urlFor(resolvedPath)}): ${spec.description}`);
  }
  lines.push(
    `- [All Tours & Search](${urlFor("/trips")}): Filterable live tour catalog by destination, category, duration, and price.`,
  );

  const multiCountryParent = bySlug.get("middle-east-tours");
  const multiCountryChildren = taxonomy.allCategories.filter(
    (cat) => multiCountryParent?.id != null && Number(cat.parent_id) === Number(multiCountryParent.id),
  );
  const multiCountryEntries = multiCountryChildren.flatMap((cat) => {
    const path = canonicalEgyptToursCategoryPath(cat, taxonomy.allCategories);
    if (!isVisibleCategoryPath(path, cat)) return [];
    const label = cleanLabel(cat);
    return label ? [`- [${label}](${urlFor(path)}): Curated multi-country itineraries starting in Egypt.`] : [];
  });
  if (multiCountryEntries.length > 0) {
    lines.push("", "## Multi-Country Journeys", ...multiCountryEntries);
  }

  const nileParent = bySlug.get("nile-cruises");
  const multiDaysParent = bySlug.get("multi-days-tours");
  const nestedParentIds = new Set(
    [nileParent?.id, multiDaysParent?.id].filter((id): id is number => id != null).map(Number),
  );
  const nestedChildren = taxonomy.allCategories.filter(
    (cat) => cat.parent_id != null && nestedParentIds.has(Number(cat.parent_id)),
  );
  const nestedEntries = nestedChildren.flatMap((cat) => {
    const path = canonicalEgyptToursCategoryPath(cat, taxonomy.allCategories);
    if (!isVisibleCategoryPath(path, cat)) return [];
    const parent = byId.get(Number(cat.parent_id));
    const parentLabel = parent ? cleanLabel(parent) : "Egypt Tours";
    const label = cleanLabel(cat);
    return label ? [`- [${label}](${urlFor(path)}): Collection under ${parentLabel}.`] : [];
  });
  if (nestedEntries.length > 0) {
    lines.push("", "## Nile Cruises & Multi-Day Categories", ...nestedEntries);
  }

  const destinationEntries = taxonomy.destinations.flatMap((dest) => {
    const slug = typeof dest.slug === "string" ? dest.slug.trim() : "";
    if (!slug) return [];
    const path = `/egypt-tours/one-day-tours/${encodeURIComponent(slug)}`;
    if (!isVisibleCategoryPath(path, dest)) return [];
    const label = cleanLabel(dest);
    if (!label) return [];
    const title = /\btours$/i.test(label) ? label : `${label} Day Tours`;
    const place = label.replace(/\s+tours$/i, "").trim() || label;
    return [`- [${title}](${urlFor(path)}): Guided day excursions departing in and around ${place}.`];
  });
  if (destinationEntries.length > 0) {
    lines.push("", "## Egypt Day-Tour Destinations", ...destinationEntries);
  }

  const keyPageEntries = KEY_PAGE_SPECS.flatMap((spec) => {
    if (indexablePagePaths.size > 0 && !indexablePagePaths.has(spec.path)) return [];
    return [`- [${spec.title}](${urlFor(spec.path)}): ${spec.description}`];
  });
  if (keyPageEntries.length > 0) {
    lines.push("", "## Guides, Services & Key Pages", ...keyPageEntries);
  }

  lines.push("", "## Sitemaps", `- [Sitemap Index](${urlFor("/sitemap.xml")}): Master XML sitemap index for all crawlable URLs.`);
  for (const group of catalogGroups(catalog)) {
    const total = group.records.reduce((sum, r) => sum + r.locales.length, 0);
    lines.push(`- [${group.route}](${urlFor(group.route)}): XML sitemap containing ${total} localized URLs.`);
  }

  const contactEmail = settings?.notificationEmails?.[0] || siteContact.safeFallbackEmails[0];
  lines.push(
    "",
    "## Contact",
    `- Website: ${urlFor("/")}`,
    `- Email: ${contactEmail}`,
    `- Phone: ${siteContact.phones.map((p) => p.display).join(" / ")}`,
    `- WhatsApp: ${siteContact.whatsapp.display}`,
    `- Address: ${siteContact.address}`,
    "",
  );

  return lines.join("\n");
}
