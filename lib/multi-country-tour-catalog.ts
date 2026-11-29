import { apiFetchReliable } from "@/lib/api";
import { tourListData, tourMeta } from "@/lib/data";
import type { ApiList, Locale, Tour } from "@/types/api";

// Cold catalog responses can take longer than the default API timeout.
const catalogRetry = { timeoutMs: 26000, maxAttempts: 2 };

export type MultiCountryTourCatalogResult =
  | { status: "ok"; tours: Tour[]; meta: ReturnType<typeof tourMeta> }
  | { status: "unavailable" };

/**
 * Laravel list endpoints accept either `{ data: [...] }` or a paginated
 * `{ data: { data: [...] } }` payload. A response that matches neither is a
 * malformed response, not a valid empty catalog.
 */
function isAcceptedTourList(value: unknown): value is ApiList<Tour> {
  if (!value || typeof value !== "object") return false;
  const data = (value as { data?: unknown }).data;
  if (Array.isArray(data)) return true;
  return Boolean(
    data &&
      typeof data === "object" &&
      Array.isArray((data as { data?: unknown }).data),
  );
}

function withPagination(endpoint: string, limit: number, page: number) {
  const sep = endpoint.includes("?") ? "&" : "?";
  return `${endpoint}${sep}page_limit=${limit}&page=${page}`;
}

export async function loadMultiCountryTourCatalog(
  endpoint: string,
  locale: Locale,
  limit: number,
  page: number,
): Promise<MultiCountryTourCatalogResult> {
  const result = await apiFetchReliable<ApiList<Tour>>(
    withPagination(endpoint, limit, page),
    { locale },
    catalogRetry,
  );

  if (!result.ok || !isAcceptedTourList(result.value)) {
    return { status: "unavailable" };
  }

  return {
    status: "ok",
    tours: tourListData(result.value),
    meta: tourMeta(result.value),
  };
}
