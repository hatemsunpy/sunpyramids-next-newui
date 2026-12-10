import {
  getCategoryReliable,
  getDestinationReliable,
  getPageReliable,
} from "@/lib/data";
import type { ApiResult } from "@/lib/api";
import type { ApiPage, Locale } from "@/types/api";

export const pageSlugMap: Record<string, string> = {
  "one-day-tours": "one-day-tours",
  "multi-days-tours": "multi-days-tours",
  "nile-cruises": "nile-cruises",
  "shore-excursions": "shore-excursions",
};

export const marketingPageKeyMap: Record<string, string> = {
  "egypt-sightseeing-tours": "egypt-sightseeing-tours",
  "egypt-travel-packages": "egypt-travel-packages",
  "egypt-vacation-packages": "egypt-vacation-packages",
  "pyramids-tours": "pyramids-tours",
};

export const NUXT_NESTED_CATEGORY_PARENTS = new Set([
  "nile-cruises",
  "multi-days-tours",
]);

type CategoryLike = {
  id?: number | null;
  slug?: string | null;
  parent_id?: number | string | null;
};

function numericParentId(value: CategoryLike["parent_id"]): number | null {
  if (value == null || value === "") return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

/**
 * Resolve the canonical path for a category from live taxonomy:
 * - `middle-east-tours` lives at `/middle-east-tours` and its direct children live at `/middle-east-tours/{child}`.
 * - Direct children of `nile-cruises` and `multi-days-tours` use nested `/egypt-tours/{parent}/{child}`.
 * - All other categories (roots, grandchildren) use flat `/egypt-tours/{slug}`.
 */
export function canonicalEgyptToursCategoryPath(
  category: CategoryLike | null | undefined,
  allCategories: readonly CategoryLike[],
): string | null {
  const slug = typeof category?.slug === "string" ? category.slug.trim() : "";
  if (!slug) return null;

  const byId = new Map<number, CategoryLike>();
  const bySlug = new Map<string, CategoryLike>();
  for (const item of allCategories) {
    if (item.id != null) byId.set(Number(item.id), item);
    if (typeof item.slug === "string" && item.slug.trim()) bySlug.set(item.slug.trim(), item);
  }

  const resolved = bySlug.get(slug);
  const parentId = numericParentId(category?.parent_id ?? resolved?.parent_id);
  const parent = parentId != null ? byId.get(parentId) : undefined;
  const parentSlug = typeof parent?.slug === "string" ? parent.slug.trim() : "";

  if (slug === "middle-east-tours") {
    return "/middle-east-tours";
  }

  if (parentSlug === "middle-east-tours") {
    return `/middle-east-tours/${encodeURIComponent(slug)}`;
  }

  if (parentSlug && NUXT_NESTED_CATEGORY_PARENTS.has(parentSlug)) {
    return `/egypt-tours/${encodeURIComponent(parentSlug)}/${encodeURIComponent(slug)}`;
  }

  return `/egypt-tours/${encodeURIComponent(slug)}`;
}

/**
 * Resolve the canonical path for an `/egypt-tours/[...slug]` route.
 * Returns `null` when taxonomy is empty so transient API failures never trigger redirects.
 */
export function canonicalEgyptToursRoutePath(
  slug: string[],
  page: ApiPage | null | undefined,
  allCategories: readonly CategoryLike[],
): string | null {
  if (!slug.length) return null;
  if (slug[0] === "one-day-tours") {
    return `/egypt-tours/${slug.map(encodeURIComponent).join("/")}`;
  }
  if (slug.length === 1 && (slug[0] in pageSlugMap || slug[0] in marketingPageKeyMap)) {
    return `/egypt-tours/${encodeURIComponent(slug[0])}`;
  }
  if (allCategories.length === 0) return null;

  return canonicalEgyptToursCategoryPath(page ?? { slug: slug.at(-1) }, allCategories);
}

export async function resolveEgyptToursPage(
  slug: string[],
  locale: Locale,
): Promise<ApiResult<ApiPage | null>> {
  const root = slug[0];
  const childSlug = slug.length > 1 ? slug[slug.length - 1] : null;
  if (childSlug) {
    if (root === "one-day-tours") {
      return getDestinationReliable(childSlug, locale);
    }
    return getCategoryReliable(childSlug, locale);
  }
  if (root === "multi-days-tours" || root === "shore-excursions") {
    return getCategoryReliable(root, locale);
  }
  const pageSlug = pageSlugMap[root] || marketingPageKeyMap[root];
  if (pageSlug) return getPageReliable(pageSlug, locale);
  return getCategoryReliable(root, locale);
}
