import type { TripTaxonomy } from "@/types/api";

export type TripsSearchParams = Record<string, string | string[] | undefined>;

export const TRIP_PRICE_MIN = 0;
export const TRIP_PRICE_MAX = 11000;

export const TRIP_SORT_VALUES = [
  "slug,asc",
  "slug,desc",
  "adult_price,asc",
  "adult_price,desc",
] as const;

export type TripSort = (typeof TRIP_SORT_VALUES)[number];

function parseTripSort(raw: string): TripSort | undefined {
  const normalized = raw.trim().toLowerCase();
  if (normalized === "price,asc") return "adult_price,asc";
  if (normalized === "price,desc") return "adult_price,desc";
  return (TRIP_SORT_VALUES as readonly string[]).includes(normalized)
    ? (normalized as TripSort)
    : undefined;
}

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] || "" : value || "";
}

function parsePriceBound(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return undefined;
  return Math.min(TRIP_PRICE_MAX, Math.max(TRIP_PRICE_MIN, Number(trimmed)));
}

export function tripsRequest(searchParams: TripsSearchParams, taxonomy: TripTaxonomy) {
  const query = new URLSearchParams({ exists: "wishlisted", order_by: "display_order,asc" });
  const main = first(searchParams.main);
  const category = first(searchParams.category);
  const destination = first(searchParams.destination);
  const title = first(searchParams.title).trim();
  const page = Math.max(1, Number(first(searchParams.page)) || 1);
  const rawDays = first(searchParams.days).trim();
  const days = /^\d+$/.test(rawDays) ? Number(rawDays) : 0;
  const rawMin = parsePriceBound(first(searchParams.min_price));
  const rawMax = parsePriceBound(first(searchParams.max_price));
  const shouldSwap = rawMin !== undefined && rawMax !== undefined && rawMin > rawMax;
  const minPrice = shouldSwap ? rawMax : rawMin;
  const maxPrice = shouldSwap ? rawMin : rawMax;
  const sort = parseTripSort(first(searchParams.sort));

  if (category && /^\d+$/.test(category)) {
    query.append("categories.id[]", category);
  } else if (main) {
    const root = taxonomy.allCategories.find((item) => item.slug === main && item.id);
    if (root?.id) {
      // Explicit main must match the Laravel facet count scope: the selected
      // root plus every descendant at any depth. Traverse allCategories by
      // parent_id (childCategories holds only direct children of roots).
      const seen = new Set<string>([String(root.id)]);
      const ids = [String(root.id)];
      const queue: Array<string | number> = [root.id];
      while (queue.length) {
        const current = queue.shift()!;
        for (const item of taxonomy.allCategories) {
          if (!item?.id) continue;
          if ((item as { parent_id?: unknown }).parent_id === current) {
            const id = String(item.id);
            if (!seen.has(id)) {
              seen.add(id);
              ids.push(id);
              queue.push(item.id);
            }
          }
        }
      }
      ids.forEach((id) => query.append("categories.id[]", id));
    }
  } else if (days === 1 && !category) {
    // Verified legacy behavior (Nuxt Trips page): an unqualified days=1
    // (no explicit main or category) resolves to the Day Tour root category,
    // and the duration filter was not sent for one-day tours. When a main or
    // category constraint is explicitly supplied, days stays a pure duration
    // constraint (see duration_in_days below).
    const root = taxonomy.allCategories.find((item) => item.slug === "day-tour" && item.id);
    if (root?.id) {
      const childIds = taxonomy.childCategories
        .filter((item) => item.parent_id === root.id && item.id)
        .map((item) => String(item.id));
      (childIds.length ? childIds : [String(root.id)]).forEach((id) => query.append("categories.id[]", id));
    }
  }

  if (destination) query.append("destinations.slug[]", destination);
  if (title) query.set("title", `*${title}*`);
  if (days > 1 || (days === 1 && (category || main))) query.append("duration_in_days", String(days));
  const hasPriceFilter = minPrice !== undefined || maxPrice !== undefined;
  if (hasPriceFilter) {
    // Exclude "On request" tours (is_inquiry=true or adult_price=0) whenever
    // the price filter is active so only priced tours match the selected range.
    query.append("adult_price", minPrice !== undefined && minPrice > 0 ? `gteq::${minPrice}` : "gt::0");
    if (maxPrice !== undefined) query.append("adult_price", `lteq::${maxPrice}`);
    query.set("is_inquiry", "0");
  }
  if (sort) query.set("order_by", sort);

  return {
    endpoint: `tours?${query.toString()}`,
    page,
    main,
    category,
    destination,
    title,
    days: days > 0 ? days : undefined,
    ...(minPrice !== undefined ? { minPrice } : {}),
    ...(maxPrice !== undefined ? { maxPrice } : {}),
    ...(sort ? { sort } : {}),
  };
}
