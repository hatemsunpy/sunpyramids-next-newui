// Presentation-only classifier for the user-approved Multi Country journey
// routes. These are route identifiers used to scope visual presentation —
// never a source of category records, titles, images, or IDs.
export const MULTI_COUNTRY_PARENT_SLUG = "middle-east-tours";

const MULTI_COUNTRY_SUBCATEGORY_SLUGS = new Set([
  "egypt-and-jordan-tour-packages",
  "egypt-and-turkey-tour-packages",
  "egypt-and-morocco-tour-packages",
  "egypt-and-tunisia-tour-packages",
  "egypt-jordan-turkey-tours",
]);

export function isMultiCountryParent(slug: string[]): boolean {
  return slug.length === 1 && slug[0] === MULTI_COUNTRY_PARENT_SLUG;
}

export function isMultiCountrySubcategory(slug: string[]): boolean {
  return (
    slug.length === 2
    && slug[0] === MULTI_COUNTRY_PARENT_SLUG
    && MULTI_COUNTRY_SUBCATEGORY_SLUGS.has(slug[1])
  );
}

export const multiCountryParentPath = `/${MULTI_COUNTRY_PARENT_SLUG}`;

const MULTI_COUNTRY_TRIPLE_SLUG = "egypt-jordan-turkey-tours";

export function isTripleCountryJourney(slug: string): boolean {
  return slug === MULTI_COUNTRY_TRIPLE_SLUG;
}

/**
 * Presentation-only ordering for the Multi-Country collection: live records
 * keep their backend order and the canonical triple-country combination is
 * moved last. Never reorders anything outside this collection.
 */
export function orderTripleCountryJourneyLast<T extends { slug: string }>(items: T[]): T[] {
  const triple = items.filter((item) => isTripleCountryJourney(item.slug));
  if (triple.length === 0 || triple.length === items.length) return items;
  return [...items.filter((item) => !isTripleCountryJourney(item.slug)), ...triple];
}

/**
 * Canonical nested path for a Multi-Country journey under `middle-east-tours`,
 * never flat and never a `?sub` filter.
 */
export function multiCountryChildPath(slug: string): string {
  return `${multiCountryParentPath}/${encodeURIComponent(slug)}`;
}

/**
 * Order-switch URL for the subcategory toolbar: reuses the existing `order`
 * query contract, preserves every other current param, and resets pagination.
 */
export function subcategoryOrderHref(basePath: string, currentSearch: string, order?: string) {
  const params = new URLSearchParams(currentSearch);
  params.delete("page");
  if (order && order !== "display_order,asc") {
    params.set("order", order);
  } else {
    params.delete("order");
  }
  const str = params.toString();
  return str ? `${basePath}?${str}` : basePath;
}
