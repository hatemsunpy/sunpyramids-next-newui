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
import { decodePathSegment } from "@/lib/locales";
import { metadataFromPage } from "@/lib/seo";
import type { ApiList, ApiPage, Tour } from "@/types/api";

type Props = {
  params: Promise<{ slug: string[] }>;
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
  const slug = (await params).slug.map(decodePathSegment);
  const [result, taxonomy] = await Promise.all([
    resolveEgyptToursPage(slug, "en"),
    getTripTaxonomy("en"),
  ]);
  if (!result.ok) {
    if (result.reason === "not_found") notFound();
    throw new Error(`Failed to fetch egypt-tours page "${slug.join("/")}": ${formatApiError(result)}`);
  }
  const canonicalPath = canonicalEgyptToursRoutePath(slug, result.value, taxonomy.allCategories) ?? routePath(slug);
  return metadataFromPage(result.value, canonicalPath, "en");
}

export default async function Page({ params, searchParams }: Props) {
  const slug = (await params).slug.map(decodePathSegment);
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

  const isMultiCountry = isMultiCountryParent(slug);
  const isMcSubcategory = isMultiCountrySubcategory(slug);
  const isOneDayRoute = slug[0] === "one-day-tours";
  const isOneDayIndex = isOneDayRoute && slug.length === 1;
  const isCategoryChildrenIndex = slug.length === 1 && (slug[0] === "multi-days-tours" || slug[0] === "nile-cruises");
  const filterSlug = slug.at(-1) || slug[0];
  const limit = isOneDayRoute ? 24 : 12;

  if (isCategoryChildrenIndex) {
    return <CategoryChildrenIndex slug={slug} locale="en" />;
  }

  const [pageResult, taxonomy] = await Promise.all([
    resolveEgyptToursPage(slug, "en"),
    getTripTaxonomy("en"),
  ]);
  if (!pageResult.ok) {
    if (pageResult.reason === "not_found") notFound();
    throw new Error(`Failed to fetch egypt-tours page "${slug.join("/")}": ${formatApiError(pageResult)}`);
  }
  const page = pageResult.value;
  if (!page) notFound();

  const canonicalPath = canonicalEgyptToursRoutePath(slug, page, taxonomy.allCategories);
  if (canonicalPath && canonicalPath !== routePath(slug)) {
    const qs = serializedSearchParams(query);
    permanentRedirect(qs ? `${canonicalPath}?${qs}` : canonicalPath);
  }

  const children = (page.children as ApiPage[] | undefined) || [];
  const hasChildren = children.length > 0;

  let itemsResponse: ApiList<Tour> | ApiPage[] | null = null;
  let multiCountryCatalog: MultiCountryTourCatalogResult | null = null;

  if (isOneDayIndex) {
    itemsResponse = await getDestinations("destinations?parent.slug=egypt&order_by=display_order,asc", "en");
  } else if (isOneDayRoute) {
    itemsResponse = await getTours(
      `tours?exists=wishlisted&destinations.slug=${encodeURIComponent(filterSlug)}&categories.slug[]=night-tours&categories.slug[]=one-day-tours&categories.slug[]=half-day-tour&categories.slug[]=layover&order_by=display_order,asc`,
      "en",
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
        "en",
        limit,
        currentPage,
      );
    } else {
      itemsResponse = await getTours(listingEndpoint, "en", limit, currentPage);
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
    redirect(qs ? `${routePath(slug)}?${qs}` : routePath(slug));
  }

  const paginationQuery = new URLSearchParams();
  if (activeSub && activeSub !== "all") paginationQuery.set("sub", activeSub);
  if (currentOrder && currentOrder !== "display_order,asc") paginationQuery.set("order", currentOrder);

  const pageTitle = page?.title || page?.name || "Egypt Tours";
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Egypt Tours", href: slug.length > 1 ? `/egypt-tours/${slug[0]}` : undefined },
    ...(slug.length > 1 ? [{ label: pageTitle }] : []),
  ];

  const settings = isMultiCountry || isMcSubcategory ? await getPublicSiteSettings("en") : undefined;

  return (
    <SiteShell locale="en" settings={settings} taxonomy={taxonomy}>
      <JsonLd schema={page.seo?.structure_schema} />
      <MultiCountryComparisonBoundary collectionSlug={isMcSubcategory ? filterSlug : undefined} locale="en" currentTitles={Object.fromEntries(items.flatMap((tour) => tour.slug ? [[tour.slug, tour.title || tour.name || tour.slug]] : []))}>
      <main className={isMultiCountry ? "multi-country-page" : isMcSubcategory ? "multi-country-subcategory-page" : undefined}>
        {isMultiCountry ? <MultiCountryIntro page={page} categoryCount={children.length} locale="en" /> : isMcSubcategory ? (
          <MultiCountrySubcategoryIntro page={page} locale="en" tours={items as Tour[]} total={meta?.total ?? 0} />
        ) : <DiscoveryHero
          title={pageTitle}
          breadcrumbs={breadcrumbs}
          eyebrow={isOneDayIndex ? "Egypt Destinations" : "Curated Egypt Packages"}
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
                basePath={routePath(slug)}
                locale="en"
                activeSub={activeSub}
                currentOrder={currentOrder}
              />
            )}
            {isMcSubcategory && (
              <MultiCountrySubcategoryToolbar
                basePath={routePath(slug)}
                locale="en"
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
                      locale="en"
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No destinations currently listed"
                  description="We are updating our destinations catalog. Please check back shortly."
                  actionLabel="Explore all tours"
                  actionHref="/trips"
                />
              )
            ) : items.length > 0 ? (
              <>
                {isMcSubcategory ? <div className="mc-collection-layout">
                  <MultiCountryTourList tours={items as Tour[]} locale="en" />
                  <MultiCountryPlanningNote locale="en" />
                </div> : <div className="discovery-full-grid">
                  {items.map((tour) => (
                    <TourCard key={tour.id || tour.slug} tour={tour as Tour} locale="en" />
                  ))}
                </div>}
                {meta && (
                  <div className="discovery-pagination-bar">
                    <ResultCount from={meta.from} to={meta.to} total={meta.total} />
                    {meta.lastPage > 1 && (
                      <Pagination
                        page={currentPage}
                        lastPage={meta.lastPage}
                        basePath={routePath(slug)}
                        query={paginationQuery}
                      />
                    )}
                  </div>
                )}
              </>
            ) : isCatalogUnavailable ? (
              <EmptyState
                regionLabel={subcategoryCopy("en").unavailable}
                title={subcategoryCopy("en").unavailable}
                description={subcategoryCopy("en").unavailableHint}
                actionLabel={multiCountryCopy("en").all}
                actionHref={multiCountryParentPath}
              />
            ) : (
              <EmptyState
                title="No tours available in this category"
                description="We are currently updating our itinerary departures for this selection. Please browse all our Egypt tours."
                actionLabel="Browse all Egypt tours"
                actionHref="/trips"
              />
            )}
          </div>
        </section>
        {isMultiCountry && <MultiCountryOverview page={page} locale="en" />}
        {isMultiCountry && <MultiCountryTailorMade locale="en" />}
        {isMultiCountry && <>
          <TravelMomentsGallery socialLinks={settings?.socialLinks ?? []} locale="en" className="mc-social-gallery mc-shell" />
          <TravellerReviews containerId="multi-country-reviews" locale="en" className="mc-reviews mc-shell" />
          <MultiCountryTripHelp locale="en" />
        </>}
        {isMcSubcategory && <MultiCountryOverview page={page} locale="en" fullFirst />}
        {isMcSubcategory && <>
          <MultiCountryPlaces tours={items as Tour[]} locale="en" />
        </>}
        {isMcSubcategory && (
          <MultiCountrySiblingNav
            journeys={taxonomy ? buildEgyptToursMenu(taxonomy).multiCountry : []}
            currentSlug={filterSlug}
            locale="en"
          />
        )}
        {isMcSubcategory && <>
          <TravelMomentsGallery socialLinks={settings?.socialLinks ?? []} locale="en" className="mc-social-gallery mc-shell" />
          <div id="mc-traveller-reviews"><TravellerReviews containerId="multi-country-subcategory-reviews" locale="en" className="mc-reviews mc-shell" /></div>
          <div id="mc-trip-help"><MultiCountryTripHelp locale="en" /></div>
        </>}
        {(isMultiCountry || isMcSubcategory) && (
          <McScrollReveal key={`${slug.join("/")}:${currentOrder}:${currentPage}:${activeSub || ""}`} selector=".category-sub-pill.mc-journey-card, .discovery-full-grid > *, .mc-overview, .mc-itinerary, .mc-place, .mc-sub-siblings" />
        )}
      </main>
      </MultiCountryComparisonBoundary>
    </SiteShell>
  );
}
