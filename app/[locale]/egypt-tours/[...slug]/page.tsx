import { uiCopy } from "@/lib/ui-copy";
import { discoveryCopy } from "@/lib/discovery-copy";
import "@/styles/interior.scss";
import type { Metadata } from "next";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { CategoryChildrenIndex } from "@/components/CategoryChildrenIndex";
import { CategorySubcategoryFilter } from "@/components/CategorySubcategoryFilter";
import { DiscoveryHero } from "@/components/DiscoveryHero";
import { MultiCountryIntro, MultiCountryOverview } from "@/components/multi-country/MultiCountryIntro";
import { MultiCountryTailorMade } from "@/components/multi-country/MultiCountryTailorMade";
import { TravelMomentsGallery } from "@/components/TravelMomentsGallery";
import { TravellerReviews } from "@/components/TravellerReviews";
import { MultiCountrySubcategoryIntro } from "@/components/multi-country/MultiCountrySubcategoryIntro";
import { MultiCountrySubcategoryToolbar } from "@/components/multi-country/MultiCountrySubcategoryToolbar";
import { MultiCountrySiblingNav } from "@/components/multi-country/MultiCountrySiblingNav";
import { MultiCountryTourList } from "@/components/multi-country/MultiCountryTourList";
import { MultiCountryPlaces } from "@/components/multi-country/MultiCountryPlaces";
import { MultiCountryPlanningNote } from "@/components/multi-country/MultiCountryPlanningNote";
import { MultiCountryComparisonBoundary } from "@/components/multi-country/MultiCountryComparisonBoundary";
import { McScrollReveal } from "@/components/multi-country/McScrollReveal";
import { MultiCountryTripHelp } from "@/components/multi-country/MultiCountryTripHelp";
import { multiCountryCopy } from "@/components/multi-country/copy";
import { subcategoryCopy } from "@/components/multi-country/subcategory-copy";
import { isMultiCountryParent, isMultiCountrySubcategory, multiCountryParentPath } from "@/components/multi-country/routes";
import { EmptyState } from "@/components/EmptyState";
import { JsonLd } from "@/components/JsonLd";
import { Pagination } from "@/components/Pagination";
import { ResultCount } from "@/components/ResultCount";
import { SiteShell } from "@/components/SiteShell";
import { TourCard } from "@/components/TourCard";
import { DestinationCard } from "@/components/DestinationCard";
import { getDestinations, getPublicSiteSettings, getTours, getTripTaxonomy, tourListData, tourMeta } from "@/lib/data";
import { loadMultiCountryTourCatalog, type MultiCountryTourCatalogResult } from "@/lib/multi-country-tour-catalog";
import { buildEgyptToursMenu } from "@/lib/egypt-tours-menu";
import { canonicalEgyptToursRoutePath, resolveEgyptToursPage } from "@/lib/egypt-tours";
import { formatApiError } from "@/lib/api";
import { decodePathSegment, withLocale } from "@/lib/locales";
import { resolvePrefixedLocale } from "@/lib/route-helpers";
import { metadataFromPage } from "@/lib/seo";
import type { ApiList, ApiPage, Tour } from "@/types/api";

type Props = {
  params: Promise<{ locale: string; slug: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function routePath(slug: string[]) {
  return `/egypt-tours/${slug.map(encodeURIComponent).join("/")}`;
}

function serializedSearchParams(query: Record<string, string | string[] | undefined>) {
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

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolved = await params;
  const slug = resolved.slug.map(decodePathSegment);
  const locale = await resolvePrefixedLocale(Promise.resolve({ locale: resolved.locale }));
  const [result, taxonomy] = await Promise.all([
    resolveEgyptToursPage(slug, locale),
    getTripTaxonomy(locale),
  ]);
  if (!result.ok) {
    if (result.reason === "not_found") notFound();
    throw new Error(`Failed to fetch egypt-tours page "${slug.join("/")}": ${formatApiError(result)}`);
  }
  const canonicalPath = canonicalEgyptToursRoutePath(slug, result.value, taxonomy.allCategories) ?? routePath(slug);
  return metadataFromPage(result.value, `/${locale}${canonicalPath}`, locale);
}

export default async function Page({ params, searchParams }: Props) {
  const resolved = await params;
  const slug = resolved.slug.map(decodePathSegment);
  const query = await searchParams;
  const rawPage = query.page;
  const currentPage = Math.max(
    1,
    parseInt(Array.isArray(rawPage) ? rawPage[0] : rawPage || "1", 10) || 1,
  );
  const rawSub = query.sub;
  const activeSub = typeof rawSub === "string" ? rawSub : Array.isArray(rawSub) ? rawSub[0] : undefined;
  const rawOrder = query.order;
  const currentOrder = typeof rawOrder === "string" ? rawOrder : Array.isArray(rawOrder) ? rawOrder[0] : "display_order,asc";

  const locale = await resolvePrefixedLocale(Promise.resolve({ locale: resolved.locale }));
  const labels = discoveryCopy(locale);
  const ui = uiCopy(locale);
  const isMultiCountry = isMultiCountryParent(slug);
  const isMcSubcategory = isMultiCountrySubcategory(slug);
  const isOneDayRoute = slug?.[0] === "one-day-tours";
  const isOneDayIndex = isOneDayRoute && slug.length === 1;
  const isCategoryChildrenIndex = slug.length === 1 && (slug[0] === "multi-days-tours" || slug[0] === "nile-cruises");
  const filterSlug = slug.at(-1) || slug[0];
  const limit = isOneDayRoute ? 24 : 12;

  if (isCategoryChildrenIndex) {
    return <CategoryChildrenIndex slug={slug} locale={locale} />;
  }

  const [pageResult, taxonomy] = await Promise.all([
    resolveEgyptToursPage(slug, locale),
    getTripTaxonomy(locale),
  ]);
  if (!pageResult.ok) {
    if (pageResult.reason === "not_found") notFound();
    throw new Error(`Failed to fetch egypt-tours page "${slug.join("/")}": ${formatApiError(pageResult)}`);
  }
  const page = pageResult.value;
  if (!page) notFound();

  const canonicalPath = canonicalEgyptToursRoutePath(slug, page, taxonomy.allCategories);
  if (canonicalPath && canonicalPath !== routePath(slug)) {
    const target = withLocale(canonicalPath, locale);
    const qs = serializedSearchParams(query);
    permanentRedirect(qs ? `${target}?${qs}` : target);
  }

  const children = (page.children as ApiPage[] | undefined) || [];
  const hasChildren = children.length > 0;

  let itemsResponse: ApiList<Tour> | ApiPage[] | null = null;
  let multiCountryCatalog: MultiCountryTourCatalogResult | null = null;

  if (isOneDayIndex) {
    itemsResponse = await getDestinations("destinations?parent.slug=egypt&order_by=display_order,asc", locale);
  } else if (isOneDayRoute) {
    itemsResponse = await getTours(
      `tours?exists=wishlisted&destinations.slug=${encodeURIComponent(filterSlug)}&categories.slug[]=night-tours&categories.slug[]=one-day-tours&categories.slug[]=half-day-tour&categories.slug[]=layover&order_by=display_order,asc`,
      locale,
      limit,
      currentPage,
    );
  } else {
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
          (c) => String(c.id) === activeSub || c.slug === activeSub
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
      listingEndpoint = `${toursEndpoint}${sep}categories.slug=${encodeURIComponent(filterSlug)}`;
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
  }

  const isCatalogUnavailable = multiCountryCatalog?.status === "unavailable";
  const multiCountryTours =
    multiCountryCatalog?.status === "ok" ? multiCountryCatalog.tours : null;
  const multiCountryMeta =
    multiCountryCatalog?.status === "ok" ? multiCountryCatalog.meta : null;

  const items = isOneDayIndex
    ? (itemsResponse as ApiPage[])
    : multiCountryTours ?? tourListData(itemsResponse as ApiList<Tour> | null);
  const meta = isOneDayIndex
    ? null
    : isCatalogUnavailable
      ? null
      : multiCountryMeta ?? tourMeta(itemsResponse as ApiList<Tour> | null);

  // Validate the requested page against the API-provided last page and redirect
  // back to a valid page instead of rendering an empty out-of-range listing.
  if (!isOneDayIndex && meta && currentPage > meta.lastPage) {
    const targetParams = new URLSearchParams();
    if (activeSub && activeSub !== "all") targetParams.set("sub", activeSub);
    if (currentOrder && currentOrder !== "display_order,asc") targetParams.set("order", currentOrder);
    if (meta.lastPage > 1) targetParams.set("page", String(meta.lastPage));
    const qs = targetParams.toString();
    redirect(qs ? `/${locale}${routePath(slug)}?${qs}` : `/${locale}${routePath(slug)}`);
  }

  const paginationQuery = new URLSearchParams();
  if (activeSub && activeSub !== "all") paginationQuery.set("sub", activeSub);
  if (currentOrder && currentOrder !== "display_order,asc") paginationQuery.set("order", currentOrder);

  const pageTitle = page?.title || page?.name || ui.egyptTours;
  const breadcrumbs = [
    { label: ui.home, href: withLocale("/", locale) },
    { label: ui.egyptTours, href: slug.length > 1 ? withLocale(`/egypt-tours/${slug[0]}`, locale) : undefined },
    ...(slug.length > 1 ? [{ label: pageTitle }] : []),
  ];

  const settings = isMultiCountry || isMcSubcategory ? await getPublicSiteSettings(locale) : undefined;

  return (
    <SiteShell locale={locale} settings={settings} taxonomy={taxonomy}>
      <JsonLd schema={page.seo?.structure_schema} />
      <MultiCountryComparisonBoundary collectionSlug={isMcSubcategory ? filterSlug : undefined} locale={locale} currentTitles={Object.fromEntries(items.flatMap((tour) => tour.slug ? [[tour.slug, tour.title || tour.name || tour.slug]] : []))}>
      <main className={isMultiCountry ? "multi-country-page" : isMcSubcategory ? "multi-country-subcategory-page" : undefined}>
        {isMultiCountry ? <MultiCountryIntro page={page} categoryCount={children.length} locale={locale} /> : isMcSubcategory ? (
          <MultiCountrySubcategoryIntro page={page} locale={locale} tours={items as Tour[]} total={meta?.total ?? 0} />
        ) : <DiscoveryHero
          title={pageTitle}
          breadcrumbs={breadcrumbs}
          eyebrow={isOneDayIndex ? labels.egyptDestinations : labels.egyptPackages}
          locale={locale}
          description={page?.short_description || page?.description || page?.content}
          totalCount={isOneDayIndex ? items.length : meta?.total}
          countKind={isOneDayIndex ? "destinations" : "experiences"}
          bgImage={page?.banner || "/images/mainBanner.webp"}
          mobileBgImage={typeof page.phone_banner === "string" ? page.phone_banner : undefined}
        />}
        <section className="discovery-section" id={isMultiCountry ? "multi-country-tours" : undefined}>
          <div className="container-shell">
            {hasChildren && (
              <CategorySubcategoryFilter
                variant={isMultiCountry ? "journeys" : "pills"}
                childrenCategories={children}
                basePath={`/${locale}${routePath(slug)}`}
                locale={locale}
                activeSub={activeSub}
                currentOrder={currentOrder}
              />
            )}
            {isMcSubcategory && (
              <MultiCountrySubcategoryToolbar
                basePath={`/${locale}${routePath(slug)}`}
                locale={locale}
                currentOrder={currentOrder}
                from={meta?.from ?? 0}
                to={meta?.to ?? 0}
                total={meta?.total ?? 0}
              />
            )}
            {isOneDayIndex ? (
              items.length > 0 ? (
                <div className="destination-mosaic-grid">
                  {items.map((destination) => (
                    <DestinationCard
                      key={destination.id || destination.slug}
                      destination={destination}
                      basePath="/egypt-tours/one-day-tours"
                      locale={locale}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  regionLabel={labels.noResults}
                  title={labels.noDestinations}
                  description={labels.noDestinationsHint}
                  actionLabel={ui.exploreTours}
                  actionHref={withLocale("/trips", locale)}
                />
              )
            ) : items.length > 0 ? (
              <>
                {isMcSubcategory ? <div className="mc-collection-layout">
                  <MultiCountryTourList tours={items as Tour[]} locale={locale} />
                  <MultiCountryPlanningNote locale={locale} />
                </div> : <div className="discovery-full-grid">
                  {items.map((tour) => (
                    <TourCard key={tour.id || tour.slug} tour={tour as Tour} locale={locale} />
                  ))}
                </div>}
                {meta && (
                  <div className="discovery-pagination-bar">
                    <ResultCount from={meta.from} to={meta.to} total={meta.total} locale={locale} />
                    {meta.lastPage > 1 && (
                      <Pagination
                        page={currentPage}
                        lastPage={meta.lastPage}
                        basePath={`/${locale}${routePath(slug)}`}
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
        {isMultiCountry && <>
          <TravelMomentsGallery socialLinks={settings?.socialLinks ?? []} locale={locale} className="mc-social-gallery mc-shell" />
          <TravellerReviews containerId="multi-country-reviews" locale={locale} className="mc-reviews mc-shell" />
          <MultiCountryTripHelp locale={locale} />
        </>}
        {isMcSubcategory && <MultiCountryOverview page={page} locale={locale} fullFirst />}
        {isMcSubcategory && <>
          <MultiCountryPlaces tours={items as Tour[]} locale={locale} />
        </>}
        {isMcSubcategory && (
          <MultiCountrySiblingNav
            journeys={taxonomy ? buildEgyptToursMenu(taxonomy).multiCountry : []}
            currentSlug={filterSlug}
            locale={locale}
          />
        )}
        {isMcSubcategory && <>
          <TravelMomentsGallery socialLinks={settings?.socialLinks ?? []} locale={locale} className="mc-social-gallery mc-shell" />
          <div id="mc-traveller-reviews"><TravellerReviews containerId="multi-country-subcategory-reviews" locale={locale} className="mc-reviews mc-shell" /></div>
          <div id="mc-trip-help"><MultiCountryTripHelp locale={locale} /></div>
        </>}
        {(isMultiCountry || isMcSubcategory) && (
          <McScrollReveal key={`${locale}:${slug.join("/")}:${currentOrder}:${currentPage}:${activeSub || ""}`} selector=".category-sub-pill.mc-journey-card, .discovery-full-grid > *, .mc-overview, .mc-itinerary, .mc-place, .mc-sub-siblings" />
        )}
      </main>
      </MultiCountryComparisonBoundary>
    </SiteShell>
  );
}
