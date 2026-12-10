import "@/styles/interior.scss";
import type { Metadata } from "next";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { CategorySubcategoryFilter } from "@/components/CategorySubcategoryFilter";
import { DiscoveryHero } from "@/components/DiscoveryHero";
import { EmptyState } from "@/components/EmptyState";
import { JsonLd } from "@/components/JsonLd";
import { Pagination } from "@/components/Pagination";
import { ResultCount } from "@/components/ResultCount";
import { SiteShell } from "@/components/SiteShell";
import { TourCard } from "@/components/TourCard";
import { TravelMomentsGallery } from "@/components/TravelMomentsGallery";
import { TravellerReviews } from "@/components/TravellerReviews";
import { McScrollReveal } from "@/components/multi-country/McScrollReveal";
import { MultiCountryComparisonBoundary } from "@/components/multi-country/MultiCountryComparisonBoundary";
import { MultiCountryIntro, MultiCountryOverview } from "@/components/multi-country/MultiCountryIntro";
import { MultiCountryPlaces } from "@/components/multi-country/MultiCountryPlaces";
import { MultiCountryPlanningNote } from "@/components/multi-country/MultiCountryPlanningNote";
import { MultiCountrySiblingNav } from "@/components/multi-country/MultiCountrySiblingNav";
import { MultiCountrySubcategoryIntro } from "@/components/multi-country/MultiCountrySubcategoryIntro";
import { MultiCountrySubcategoryToolbar } from "@/components/multi-country/MultiCountrySubcategoryToolbar";
import { MultiCountryTailorMade } from "@/components/multi-country/MultiCountryTailorMade";
import { MultiCountryTourList } from "@/components/multi-country/MultiCountryTourList";
import { MultiCountryTripHelp } from "@/components/multi-country/MultiCountryTripHelp";
import { multiCountryCopy } from "@/components/multi-country/copy";
import {
  MULTI_COUNTRY_PARENT_SLUG,
  isMultiCountrySubcategory,
  multiCountryChildPath,
  multiCountryParentPath,
} from "@/components/multi-country/routes";
import { subcategoryCopy } from "@/components/multi-country/subcategory-copy";
import { formatApiError } from "@/lib/api";
import {
  getCategoryReliable,
  getPublicSiteSettings,
  getTours,
  getTripTaxonomy,
  tourListData,
  tourMeta,
} from "@/lib/data";
import { discoveryCopy } from "@/lib/discovery-copy";
import { canonicalEgyptToursCategoryPath } from "@/lib/egypt-tours";
import { buildEgyptToursMenu } from "@/lib/egypt-tours-menu";
import { decodePathSegment, withLocale } from "@/lib/locales";
import {
  loadMultiCountryTourCatalog,
  type MultiCountryTourCatalogResult,
} from "@/lib/multi-country-tour-catalog";
import { metadataFromPage } from "@/lib/seo";
import { uiCopy } from "@/lib/ui-copy";
import type { ApiList, ApiPage, Locale, Tour } from "@/types/api";

export type MultiCountrySearchParams = Record<string, string | string[] | undefined>;

function routePath(segments: string[]): string {
  return segments.length === 0 ? multiCountryParentPath : multiCountryChildPath(segments[0]);
}

function serializedSearchParams(query: MultiCountrySearchParams): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item !== undefined) params.append(key, item);
      }
    } else if (value !== undefined) {
      params.set(key, value);
    }
  }
  return params.toString();
}

export async function generateMultiCountryMetadata(
  rawSlug: string[] | undefined,
  locale: Locale,
): Promise<Metadata> {
  const segments = (rawSlug ?? []).map(decodePathSegment);
  if (segments.length > 1) notFound();

  const targetSlug = segments[0] ?? MULTI_COUNTRY_PARENT_SLUG;
  const [result, taxonomy] = await Promise.all([
    getCategoryReliable(targetSlug, locale),
    getTripTaxonomy(locale),
  ]);
  if (!result.ok) {
    if (result.reason === "not_found") notFound();
    throw new Error(
      `Failed to fetch Multi-Country page "${targetSlug}": ${formatApiError(result)}`,
    );
  }

  const canonicalPath =
    (taxonomy.allCategories.length > 0
      ? canonicalEgyptToursCategoryPath(
          result.value ?? { slug: targetSlug },
          taxonomy.allCategories,
        )
      : null) ?? routePath(segments);

  return metadataFromPage(result.value, withLocale(canonicalPath, locale), locale);
}

export async function MultiCountryRoutePage({
  rawSlug,
  locale,
  searchParams,
}: {
  rawSlug?: string[];
  locale: Locale;
  searchParams: MultiCountrySearchParams;
}) {
  const segments = (rawSlug ?? []).map(decodePathSegment);
  if (segments.length > 1) notFound();

  const targetSlug = segments[0] ?? MULTI_COUNTRY_PARENT_SLUG;
  const rawPage = searchParams.page;
  const currentPage = Math.max(
    1,
    parseInt(Array.isArray(rawPage) ? rawPage[0] : rawPage || "1", 10) || 1,
  );
  const rawSub = searchParams.sub;
  const activeSub =
    typeof rawSub === "string"
      ? rawSub
      : Array.isArray(rawSub)
        ? rawSub[0]
        : undefined;
  const rawOrder = searchParams.order;
  const currentOrder =
    typeof rawOrder === "string"
      ? rawOrder
      : Array.isArray(rawOrder)
        ? rawOrder[0]
        : "display_order,asc";

  const labels = discoveryCopy(locale);
  const ui = uiCopy(locale);
  const isMultiCountry = segments.length === 0;
  const isMcSubcategory =
    segments.length === 1 &&
    isMultiCountrySubcategory([MULTI_COUNTRY_PARENT_SLUG, targetSlug]);
  const limit = 12;

  const [pageResult, taxonomy] = await Promise.all([
    getCategoryReliable(targetSlug, locale),
    getTripTaxonomy(locale),
  ]);
  if (!pageResult.ok) {
    if (pageResult.reason === "not_found") notFound();
    throw new Error(
      `Failed to fetch Multi-Country page "${targetSlug}": ${formatApiError(pageResult)}`,
    );
  }
  const page = pageResult.value;
  if (!page) notFound();

  const currentRoutePath = routePath(segments);
  const canonicalPath =
    taxonomy.allCategories.length > 0
      ? canonicalEgyptToursCategoryPath(page, taxonomy.allCategories)
      : null;
  if (canonicalPath && canonicalPath !== currentRoutePath) {
    const target = withLocale(canonicalPath, locale);
    const qs = serializedSearchParams(searchParams);
    permanentRedirect(qs ? `${target}?${qs}` : target);
  }

  const children = (page.children as ApiPage[] | undefined) || [];
  const hasChildren = children.length > 0;

  let itemsResponse: ApiList<Tour> | null = null;
  let multiCountryCatalog: MultiCountryTourCatalogResult | null = null;

  let toursEndpoint = "tours";
  if (currentOrder === "price,asc") {
    toursEndpoint = `tours/asc/${currentPage}`;
  } else if (currentOrder === "price,desc") {
    toursEndpoint = `tours/desc/${currentPage}`;
  } else {
    toursEndpoint = `tours?order_by=${encodeURIComponent(currentOrder)}`;
  }

  const sep = toursEndpoint.includes("?") ? "&" : "?";
  let listingEndpoint: string;

  if (hasChildren) {
    let catFilter = "";
    if (activeSub && activeSub !== "all") {
      const matchedChild = children.find(
        (c) => String(c.id) === activeSub || c.slug === activeSub,
      );
      if (matchedChild && matchedChild.id != null) {
        catFilter = `categories.id[]=${matchedChild.id}`;
      } else {
        catFilter = `categories.slug=${encodeURIComponent(activeSub)}`;
      }
    } else {
      catFilter = children
        .filter((c) => c.id != null)
        .map((c) => `categories.id[]=${c.id}`)
        .join("&");
    }
    listingEndpoint = `${toursEndpoint}${sep}exists=wishlisted&${catFilter}`;
  } else {
    listingEndpoint = `${toursEndpoint}${sep}categories.slug=${encodeURIComponent(targetSlug)}`;
  }

  if (isMcSubcategory) {
    multiCountryCatalog = await loadMultiCountryTourCatalog(
      listingEndpoint,
      locale,
      limit,
      currentPage,
    );
  } else {
    itemsResponse = await getTours(listingEndpoint, locale, limit, currentPage);
  }

  const isCatalogUnavailable = multiCountryCatalog?.status === "unavailable";
  const multiCountryTours =
    multiCountryCatalog?.status === "ok" ? multiCountryCatalog.tours : null;
  const multiCountryMeta =
    multiCountryCatalog?.status === "ok" ? multiCountryCatalog.meta : null;

  const items = multiCountryTours ?? tourListData(itemsResponse);
  const meta = isCatalogUnavailable ? null : multiCountryMeta ?? tourMeta(itemsResponse);
  const localizedRoutePath = withLocale(currentRoutePath, locale);

  if (meta && currentPage > meta.lastPage) {
    const targetParams = new URLSearchParams();
    if (activeSub && activeSub !== "all") targetParams.set("sub", activeSub);
    if (currentOrder && currentOrder !== "display_order,asc") {
      targetParams.set("order", currentOrder);
    }
    if (meta.lastPage > 1) targetParams.set("page", String(meta.lastPage));
    const qs = targetParams.toString();
    redirect(qs ? `${localizedRoutePath}?${qs}` : localizedRoutePath);
  }

  const paginationQuery = new URLSearchParams();
  if (activeSub && activeSub !== "all") paginationQuery.set("sub", activeSub);
  if (currentOrder && currentOrder !== "display_order,asc") {
    paginationQuery.set("order", currentOrder);
  }

  const pageTitle = page.title || page.name || ui.egyptTours;
  const breadcrumbs = [
    { label: ui.home, href: withLocale("/", locale) },
    {
      label: ui.egyptTours,
      href: segments.length > 0 ? withLocale(multiCountryParentPath, locale) : undefined,
    },
    ...(segments.length > 0 ? [{ label: pageTitle }] : []),
  ];

  const settings =
    isMultiCountry || isMcSubcategory ? await getPublicSiteSettings(locale) : undefined;

  return (
    <SiteShell locale={locale} settings={settings} taxonomy={taxonomy}>
      <JsonLd schema={page.seo?.structure_schema} />
      <MultiCountryComparisonBoundary
        collectionSlug={isMcSubcategory ? targetSlug : undefined}
        locale={locale}
        currentTitles={Object.fromEntries(
          items.flatMap((tour) =>
            tour.slug ? [[tour.slug, tour.title || tour.name || tour.slug]] : [],
          ),
        )}
      >
        <main
          className={
            isMultiCountry
              ? "multi-country-page"
              : isMcSubcategory
                ? "multi-country-subcategory-page"
                : undefined
          }
        >
          {isMultiCountry ? (
            <MultiCountryIntro page={page} categoryCount={children.length} locale={locale} />
          ) : isMcSubcategory ? (
            <MultiCountrySubcategoryIntro
              page={page}
              locale={locale}
              tours={items as Tour[]}
              total={meta?.total ?? 0}
            />
          ) : (
            <DiscoveryHero
              title={pageTitle}
              breadcrumbs={breadcrumbs}
              eyebrow={labels.egyptPackages}
              locale={locale}
              description={page.short_description || page.description || page.content}
              totalCount={meta?.total}
              bgImage={page.banner || "/images/mainBanner.webp"}
              mobileBgImage={
                typeof page.phone_banner === "string" ? page.phone_banner : undefined
              }
            />
          )}
          <section className="discovery-section" id={isMultiCountry ? "multi-country-tours" : undefined}>
            <div className="container-shell">
              {hasChildren && (
                <CategorySubcategoryFilter
                  variant={isMultiCountry ? "journeys" : "pills"}
                  childrenCategories={children}
                  basePath={localizedRoutePath}
                  locale={locale}
                  activeSub={activeSub}
                  currentOrder={currentOrder}
                />
              )}
              {isMcSubcategory && (
                <MultiCountrySubcategoryToolbar
                  basePath={localizedRoutePath}
                  locale={locale}
                  currentOrder={currentOrder}
                  from={meta?.from ?? 0}
                  to={meta?.to ?? 0}
                  total={meta?.total ?? 0}
                />
              )}
              {items.length > 0 ? (
                <>
                  {isMcSubcategory ? (
                    <div className="mc-collection-layout">
                      <MultiCountryTourList tours={items as Tour[]} locale={locale} />
                      <MultiCountryPlanningNote locale={locale} />
                    </div>
                  ) : (
                    <div className="discovery-full-grid">
                      {items.map((tour) => (
                        <TourCard key={tour.id || tour.slug} tour={tour as Tour} locale={locale} />
                      ))}
                    </div>
                  )}
                  {meta && (
                    <div className="discovery-pagination-bar">
                      <ResultCount from={meta.from} to={meta.to} total={meta.total} locale={locale} />
                      {meta.lastPage > 1 && (
                        <Pagination
                          page={currentPage}
                          lastPage={meta.lastPage}
                          basePath={localizedRoutePath}
                          query={paginationQuery}
                          locale={locale}
                        />
                      )}
                    </div>
                  )}
                </>
              ) : isCatalogUnavailable ? (
                <EmptyState
                  regionLabel={subcategoryCopy(locale).unavailable}
                  title={subcategoryCopy(locale).unavailable}
                  description={subcategoryCopy(locale).unavailableHint}
                  actionLabel={multiCountryCopy(locale).all}
                  actionHref={withLocale(multiCountryParentPath, locale)}
                />
              ) : (
                <EmptyState
                  regionLabel={labels.noResults}
                  title={labels.noCategoryTours}
                  description={labels.noCategoryToursHint}
                  actionLabel={labels.browseEgyptTours}
                  actionHref={withLocale("/trips", locale)}
                />
              )}
            </div>
          </section>
          {isMultiCountry && <MultiCountryOverview page={page} locale={locale} />}
          {isMultiCountry && <MultiCountryTailorMade locale={locale} />}
          {isMultiCountry && (
            <>
              <TravelMomentsGallery
                socialLinks={settings?.socialLinks ?? []}
                locale={locale}
                className="mc-social-gallery mc-shell"
              />
              <TravellerReviews
                containerId="multi-country-reviews"
                locale={locale}
                className="mc-reviews mc-shell"
              />
              <MultiCountryTripHelp locale={locale} />
            </>
          )}
          {isMcSubcategory && <MultiCountryOverview page={page} locale={locale} fullFirst />}
          {isMcSubcategory && <MultiCountryPlaces tours={items as Tour[]} locale={locale} />}
          {isMcSubcategory && (
            <MultiCountrySiblingNav
              journeys={taxonomy ? buildEgyptToursMenu(taxonomy).multiCountry : []}
              currentSlug={targetSlug}
              locale={locale}
            />
          )}
          {isMcSubcategory && (
            <>
              <TravelMomentsGallery
                socialLinks={settings?.socialLinks ?? []}
                locale={locale}
                className="mc-social-gallery mc-shell"
              />
              <div id="mc-traveller-reviews">
                <TravellerReviews
                  containerId="multi-country-subcategory-reviews"
                  locale={locale}
                  className="mc-reviews mc-shell"
                />
              </div>
              <div id="mc-trip-help">
                <MultiCountryTripHelp locale={locale} />
              </div>
            </>
          )}
          {(isMultiCountry || isMcSubcategory) && (
            <McScrollReveal
              key={`${locale}:${targetSlug}:${currentOrder}:${currentPage}:${activeSub || ""}`}
              selector=".category-sub-pill.mc-journey-card, .discovery-full-grid > *, .mc-overview, .mc-itinerary, .mc-place, .mc-sub-siblings"
            />
          )}
        </main>
      </MultiCountryComparisonBoundary>
    </SiteShell>
  );
}
