import { API_BASE } from "@/lib/config";
import { canonicalEgyptToursCategoryPath } from "@/lib/egypt-tours";
import { locales } from "@/lib/locales";
import { FRONTEND_ORIGIN } from "@/lib/seo";
import { siteContact } from "@/lib/site-contact";
import { catalogGroups } from "@/lib/sitemap/builders";
import type { SitemapCatalog } from "@/lib/sitemap/types";
import type { ApiPage, PublicSiteSettings, SiteSetting, TripTaxonomy } from "@/types/api";

const LLMS_REVALIDATE_SECONDS = 86400;
const LLMS_API_TIMEOUT_MS = 10_000;
const LLMS_API_MAX_ATTEMPTS = 2;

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
    key: "blog",
    path: "/egypt-travel-guide",
    title: "Egypt Travel Guide",
    description: "Destination handbooks, historical context, and trip planning guides.",
  },
  {
    key: "all-blogs",
    path: "/blogs/all-blogs",
    title: "Travel Blog",
    description: "Editorial articles covering Egyptian monuments, culture, and travel logistics.",
  },
  {
    key: "events",
    path: "/events",
    title: "Events & Seasonal Experiences",
    description: "Special cultural and seasonal events in Egypt.",
  },
  {
    key: "make-your-trip",
    path: "/make-your-trip",
    title: "Tailor-Made Trip Request",
    description: "Custom itinerary planning form for personalized multi-stop trips.",
  },
  {
    key: "car-rental",
    path: "/rent-car",
    title: "Private Car Rental & Transfers",
    description: "Private vehicle hire and intercity transfers in Egypt.",
  },
  {
    key: "about-us",
    path: "/about-us",
    title: "About Us",
    description: "Company background, operating standards, and licensed guiding team.",
  },
  {
    key: "faqs",
    path: "/faqs",
    title: "Frequently Asked Questions",
    description: "Practical answers on visas, safety, permits, bookings, and logistics.",
  },
  {
    key: "sustainability",
    path: "/sustainability",
    title: "Sustainability",
    description: "Responsible tourism commitments across local communities and heritage sites.",
  },
  {
    key: "contact-us",
    path: "/contact-us",
    title: "Contact Us",
    description: "Direct inquiry channels, office address, and support contacts.",
  },
] as const;

type LlmsApiPage = ApiPage & { key?: string; active?: boolean };

function cleanLabel(item: Pick<ApiPage, "title" | "name" | "slug">, fallback = ""): string {
  const raw = item.title || item.name || fallback || item.slug || "";
  return raw.replace(/\s+/g, " ").trim();
}

function isEnabledIndexable(item: LlmsApiPage): boolean {
  if (item.enabled === false || item.active === false) return false;
  return !item.seo?.robots?.toLowerCase().includes("noindex");
}

function extractList<T>(payload: unknown): T[] {
  if (!payload || typeof payload !== "object") return [];
  const data = (payload as { data?: unknown }).data;
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === "object" && Array.isArray((data as { data?: unknown }).data)) {
    return (data as { data: T[] }).data;
  }
  return [];
}

async function fetchLlmsJson(endpoint: string): Promise<unknown> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= LLMS_API_MAX_ATTEMPTS; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), LLMS_API_TIMEOUT_MS);
    try {
      const response = await fetch(new URL(endpoint, API_BASE), {
        headers: { Accept: "application/json", "X-Localize": "en" },
        next: { revalidate: LLMS_REVALIDATE_SECONDS },
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new Error(`llms.txt API endpoint returned HTTP ${response.status}: ${endpoint}`);
      }
      return await response.json();
    } catch (error) {
      lastError = error;
      if (attempt < LLMS_API_MAX_ATTEMPTS) {
        await new Promise((resolve) => setTimeout(resolve, 250 * attempt));
        continue;
      }
    } finally {
      clearTimeout(timeout);
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error(`llms.txt API request failed: ${endpoint}`);
}

export type LlmsSourceData = {
  catalog?: SitemapCatalog;
  taxonomy: TripTaxonomy;
  pages?: LlmsApiPage[];
  settings?: PublicSiteSettings | null;
};

/**
 * Loads only the lightweight Laravel endpoints needed for /llms.txt without
 * reading cookies() or enumerating multi-megabyte tours/blogs sitemap pages.
 * Keeps /llms.txt eligible for static prerendering + 24h ISR on Vercel.
 */
export async function loadLlmsData(): Promise<LlmsSourceData> {
  const [categoriesPayload, destinationsPayload, pagesPayload, emailPayload] =
    await Promise.all([
      fetchLlmsJson("categories?includes=seo&page=1&page_limit=200&order_by=display_order,asc"),
      fetchLlmsJson(
        "destinations?includes=seo&parent.slug=egypt&order_by=display_order,asc&page=1&page_limit=200",
      ),
      fetchLlmsJson("pages?includes=seo&page=1&page_limit=100"),
      fetchLlmsJson("settings?option_key=notification_emails").catch(() => null),
    ]);

  const allCategories = extractList<LlmsApiPage>(categoriesPayload);
  const destinations = extractList<LlmsApiPage>(destinationsPayload);
  const pages = extractList<LlmsApiPage>(pagesPayload);

  if (allCategories.length === 0 && destinations.length === 0 && pages.length === 0) {
    throw new Error("llms.txt source API returned no categories, destinations, or pages");
  }

  const emailSettings = extractList<SiteSetting>(emailPayload);
  const emailOption = emailSettings.find((item) => item.option_key === "notification_emails");
  const notificationEmails = Array.isArray(emailOption?.option_value)
    ? emailOption.option_value.filter(
        (item): item is string => typeof item === "string" && item.trim().length > 0,
      )
    : [];

  return {
    taxonomy: {
      allCategories,
      rootCategories: allCategories.filter((cat) => cat.parent_id == null),
      childCategories: allCategories.filter((cat) => cat.parent_id != null),
      destinations,
      counts: {},
      available: allCategories.length > 0 || destinations.length > 0,
    },
    pages,
    settings: {
      siteTitle: null,
      notificationEmails,
      socialLinks: [],
      locationUrl: null,
    },
  };
}

function urlFor(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${FRONTEND_ORIGIN.replace(/\/+$/, "")}${normalized === "/" ? "" : normalized}`;
}

export function buildLlmsTxt({
  catalog,
  taxonomy,
  pages,
  settings,
}: LlmsSourceData): string {
  const indexableTaxonomyPaths = new Set(
    catalog ? catalog.taxonomies.map((record) => new URL(record.loc).pathname) : [],
  );
  const indexablePagePaths = new Set(
    catalog ? catalog.pages.map((record) => new URL(record.loc).pathname) : [],
  );
  const pagesByKey = new Map<string, LlmsApiPage>();
  if (pages) {
    for (const page of pages) {
      if (typeof page.key === "string" && page.key.trim()) {
        pagesByKey.set(page.key.trim(), page);
      }
    }
  }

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
    if (catalog) {
      if (indexablePagePaths.size > 0 && !indexablePagePaths.has(spec.path)) return [];
    } else if (pagesByKey.size > 0) {
      const page = pagesByKey.get(spec.key);
      if (!page || !isEnabledIndexable(page)) return [];
    }
    return [`- [${spec.title}](${urlFor(spec.path)}): ${spec.description}`];
  });
  if (keyPageEntries.length > 0) {
    lines.push("", "## Guides, Services & Key Pages", ...keyPageEntries);
  }

  lines.push("", "## Sitemaps", `- [Sitemap Index](${urlFor("/sitemap.xml")}): Master XML sitemap index for all crawlable URLs.`);
  if (catalog) {
    for (const group of catalogGroups(catalog)) {
      const total = group.records.reduce((sum, r) => sum + r.locales.length, 0);
      lines.push(`- [${group.route}](${urlFor(group.route)}): XML sitemap containing ${total} localized URLs.`);
    }
  } else {
    lines.push(
      `- [/sitemap-pages.xml](${urlFor("/sitemap-pages.xml")}): Localized pages, events, travel guides, categories, and destinations.`,
      `- [/sitemap-posts.xml](${urlFor("/sitemap-posts.xml")}): Localized blog articles.`,
    );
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
