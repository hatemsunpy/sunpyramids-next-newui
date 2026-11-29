import { discoveryCopy } from "@/lib/discovery-copy";
import Link from "next/link";
import type { Locale } from "@/types/api";

export function Pagination({
  page,
  lastPage,
  basePath,
  query,
  anchor,
  locale = "en",
}: {
  page: number;
  lastPage: number;
  basePath: string;
  query: URLSearchParams;
  anchor?: string;
  locale?: Locale;
}) {
  const labels = discoveryCopy(locale);
  const maxShown = 5;
  const half = Math.floor(maxShown / 2);
  let start = Math.max(1, page - half);
  let end = Math.min(lastPage, start + maxShown - 1);
  if (end - start + 1 < maxShown && start > 1) {
    start = Math.max(1, end - maxShown + 1);
  }

  const pageUrl = (p: number) => {
    const next = new URLSearchParams(query);
    if (p === 1) {
      next.delete("page");
    } else {
      next.set("page", String(p));
    }
    const qs = next.toString();
    return `${basePath}${qs ? `?${qs}` : ""}${anchor ? `#${anchor}` : ""}`;
  };

  return (
    <nav className="pagination-bar" aria-label={labels.pagination}>
      {page > 1 && (
        <Link
          href={pageUrl(page - 1)}
          className="paginate-button paginate-nav"
          aria-label={labels.previousPage}
        >
          &larr; {labels.back}
        </Link>
      )}

      {Array.from({ length: end - start + 1 }, (_, i) => start + i).map((p) => {
        const isCurrent = p === page;
        return (
          <Link
            key={p}
            href={pageUrl(p)}
            aria-current={isCurrent ? "page" : undefined}
            aria-label={labels.pageNumber.replace("{number}", String(p))}
            className={`paginate-button${isCurrent ? " active-page" : ""}`}
          >
            {p}
          </Link>
        );
      })}

      {page < lastPage && (
        <Link
          href={pageUrl(page + 1)}
          className="paginate-button paginate-nav"
          aria-label={labels.nextPage}
        >
          {labels.next} &rarr;
        </Link>
      )}
    </nav>
  );
}
