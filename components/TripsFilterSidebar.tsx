"use client";

import { discoveryCopy } from "@/lib/discovery-copy";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { ApiPage, Locale, TripTaxonomy } from "@/types/api";
import { MULTI_COUNTRY_PARENT_SLUG, orderTripleCountryJourneyLast } from "@/components/multi-country/routes";
import { COUNTRY_DESTINATION_LINKS } from "@/lib/destination-links";
import { withLocale } from "@/lib/locales";
import { TRIP_TYPE_SLUGS } from "@/lib/trip-types";
import { uiCopy } from "@/lib/ui-copy";

type ActiveFilters = {
  main?: string;
  category?: string;
  destination?: string;
  title?: string;
  page?: number;
  days?: number;
};

const tourTypeSlugs = [...TRIP_TYPE_SLUGS, MULTI_COUNTRY_PARENT_SLUG];

export function TripsFilterSidebar({
  taxonomy,
  active = {},
  locale = "en",
  totalResults = 0,
}: {
  taxonomy: TripTaxonomy;
  active?: ActiveFilters;
  locale?: Locale;
  totalResults?: number;
}) {
  const copy = uiCopy(locale);
  const labels = discoveryCopy(locale);
  const countTemplate = totalResults === 1 ? labels.singleTourCount : labels.multipleTourCount;
  const [beforeCount, afterCount] = countTemplate.split("{count}");
  const tripsPath = withLocale("/trips", locale);
  const multiCountry = taxonomy.allCategories.find((item) => item.slug === MULTI_COUNTRY_PARENT_SLUG);
  // allCategories contains the children even when the API omits the parent from facet counts.
  const countryCombinations = multiCountry?.id
    ? orderTripleCountryJourneyLast(taxonomy.allCategories.filter(
        (item): item is ApiPage & { id: number; slug: string } =>
          item.parent_id === multiCountry.id && Boolean(item.id && item.slug),
      ))
    : [];
  const countryCombinationIds = new Set(countryCombinations.map((item) => String(item.id)));
  const activeCountry = COUNTRY_DESTINATION_LINKS.find(([, slug]) => slug === active.destination?.toLowerCase());
  const selectedDestination = activeCountry?.[1] ?? active.destination;

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    types: true,
    destinations: true,
    categories: true,
  });
  const drawerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Body scroll lock and Escape key listener for accessible mobile sheet
  useEffect(() => {
    if (!isDrawerOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const triggerElement = triggerRef.current;
    const focusableSelector = [
      "a[href]",
      "button:not([disabled])",
      "select:not([disabled])",
      "input:not([disabled])",
      "[tabindex]:not([tabindex=\"-1\"])",
    ].join(",");
    const focusFirstControl = () => {
      const firstControl = drawerRef.current?.querySelector<HTMLElement>(focusableSelector);
      (firstControl || drawerRef.current)?.focus();
    };
    const frame = window.requestAnimationFrame(focusFirstControl);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setIsDrawerOpen(false);
        return;
      }
      if (e.key !== "Tab" || !drawerRef.current) return;
      const controls = Array.from(drawerRef.current.querySelectorAll<HTMLElement>(focusableSelector));
      if (controls.length === 0) {
        e.preventDefault();
        drawerRef.current.focus();
        return;
      }
      const firstControl = controls[0];
      const lastControl = controls[controls.length - 1];
      if (e.shiftKey && document.activeElement === firstControl) {
        e.preventDefault();
        lastControl.focus();
      } else if (!e.shiftKey && document.activeElement === lastControl) {
        e.preventDefault();
        firstControl.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      window.cancelAnimationFrame(frame);
      previouslyFocused?.focus?.();
      triggerElement?.focus();
    };
  }, [isDrawerOpen]);

  const toggleGroup = (group: string) => {
    setOpenGroups((prev) => ({ ...prev, [group]: !prev[group] }));
  };

  // Helper to build URL query with preserved parameters
  const buildFilterHref = (key: "main" | "destination" | "category", value: string) => {
    const next = {
      main: active.main || "",
      category: active.category || "",
      destination: active.destination || "",
      title: active.title || "",
    };

    if (key === "main") {
      next.main = next.main === value ? "" : value || "";
      // A root category determines the available child categories; never carry
      // a child ID across a root-category change.
      next.category = "";
    } else if (key === "destination") {
      next.destination = selectedDestination === value ? "" : value;
      if (COUNTRY_DESTINATION_LINKS.some(([, slug]) => slug === next.destination)) {
        if (countryCombinationIds.has(next.category)) next.category = "";
        // The old country shortcuts used title. Avoid applying that same
        // keyword as a second filter when the user selects the destination.
        if (next.title.toLowerCase() === next.destination) next.title = "";
      }
    } else if (key === "category") {
      next.category = next.category === value ? "" : value || "";
      // The category query takes precedence over main, so clear an incompatible type.
      const isCountryCombination = countryCombinationIds.has(next.category);
      const isMultiCountryType = next.main === MULTI_COUNTRY_PARENT_SLUG;
      if (next.category && next.main && isCountryCombination !== isMultiCountryType) {
        next.main = "";
      }
      if (isCountryCombination && activeCountry) next.destination = "";
    }

    const params = new URLSearchParams();
    if (next.title) params.set("title", next.title);
    if (next.main) params.set("main", next.main);
    if (next.destination) params.set("destination", next.destination);
    if (next.category) params.set("category", next.category);
    // days is an independent AND constraint: filter interactions preserve it.
    if (active.days) params.set("days", String(active.days));

    const qs = params.toString();
    return `${tripsPath}${qs ? `?${qs}` : ""}`;
  };

  const clearFilterHref = (keyToRemove: keyof ActiveFilters) => {
    const params = new URLSearchParams();
    if (keyToRemove !== "title" && active.title) params.set("title", active.title);
    if (keyToRemove !== "main" && active.main) params.set("main", active.main);
    if (keyToRemove !== "destination" && active.destination) params.set("destination", active.destination);
    if (keyToRemove !== "category" && active.category) params.set("category", active.category);
    // Removing a single pill preserves every other active constraint —
    // including days, unless days itself is the pill being removed.
    if (keyToRemove !== "days" && active.days) params.set("days", String(active.days));
    const qs = params.toString();
    return `${tripsPath}${qs ? `?${qs}` : ""}`;
  };

  const activeMainCategory = taxonomy.allCategories.find(
    (item) => item.slug === active.main,
  );
  const activeDestination = taxonomy.destinations.find(
    (item) => item.slug === active.destination,
  );
  const activeDestinationLabel = activeCountry ? copy[activeCountry[0]] : activeDestination?.title || activeDestination?.name;
  const activeChildCategory = taxonomy.allCategories.find(
    (item) => String(item.id) === active.category,
  );
  const tourTypeCategories = tourTypeSlugs.flatMap((slug) => {
    const category = taxonomy.allCategories.find((item) => item.slug === slug);
    return category ? [category] : [];
  });
  const experienceCategories = taxonomy.childCategories.filter(
    (item) => !countryCombinationIds.has(String(item.id)) && !tourTypeSlugs.some((slug) => slug === item.slug),
  );
  const destinationOptions = [
    ...taxonomy.destinations.map((item) => ({
      key: "destination" as const,
      value: item.slug || "",
      id: item.id || item.slug,
      label: item.title || item.name,
    })),
    ...countryCombinations.map((item) => ({
      key: "category" as const,
      value: String(item.id),
      id: item.id,
      label: item.title || item.name,
    })),
    ...COUNTRY_DESTINATION_LINKS.map(([labelKey, slug]) => ({
      key: "destination" as const,
      value: slug,
      id: `country:${slug}`,
      label: copy[labelKey],
    })),
  ];
  const tourTypeLabel = (item: ApiPage) => item.slug === MULTI_COUNTRY_PARENT_SLUG
    ? copy.multiCountry
    : item.title || item.name;

  // The pill reflects what the user requested (e.g. "1 Day"); the unqualified
  // days=1 Day Tour fallback remains internal API behavior, never a pill.
  const durationLabel = active.days
    ? (active.days === 1
        ? copy.durationDay || "1 Day"
        : (copy.durationDays || "{days} Days").replace("{days}", String(active.days)))
    : "";

  const hasActiveFilters = Boolean(
    active.main || active.destination || active.category || active.title || active.days,
  );
  const activeFilterCount = [
    active.main,
    active.destination,
    active.category,
    active.title,
    active.days,
  ].filter(Boolean).length;

  // Filter sections markup shared between desktop sidebar and mobile sheet
  const renderFilterSections = (isMobile = false) => (
    <>
      {/* Tour Types / Main categories */}
      {tourTypeCategories.length > 0 && (
        <div className="discovery-filter-group">
          <button
            type="button"
            className="group-header"
            aria-expanded={openGroups.types}
            onClick={() => toggleGroup("types")}
          >
            <span>{copy.tourTypes || "Tours Type"}</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
          {openGroups.types && (
            <div className="group-items">
              {tourTypeCategories.map((item) => {
                const isSelected = active.main === item.slug;
                const count = item.slug ? taxonomy.counts[item.slug] : undefined;
                return (
                  <Link
                    key={item.id || item.slug}
                    href={buildFilterHref("main", item.slug || "")}
                    onClick={() => isMobile && setIsDrawerOpen(false)}
                    className={`filter-item-link${isSelected ? " is-active" : ""}`}
                    aria-current={isSelected ? "true" : undefined}
                  >
                    <span className="item-text">
                      <span className="item-checkbox" aria-hidden="true">
                        <svg viewBox="0 0 24 24">
                          <polyline points="20 6 9 17 4 12" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                      <span>{tourTypeLabel(item)}</span>
                    </span>
                    {count !== undefined && <span className="item-count">{count}</span>}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div className="discovery-filter-group">
        <button
          type="button"
          className="group-header"
          aria-expanded={openGroups.destinations}
          onClick={() => toggleGroup("destinations")}
        >
          <span>{copy.destinations}</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
        {openGroups.destinations && (
          <div className="group-items">
            {destinationOptions.map(({ id, key, value, label }) => {
              const isSelected = Boolean(value && (key === "destination" ? selectedDestination : active.category) === value);
              return (
                <Link
                  key={`${key}:${id}`}
                  href={buildFilterHref(key, value)}
                  onClick={() => isMobile && setIsDrawerOpen(false)}
                  className={`filter-item-link${isSelected ? " is-active" : ""}`}
                  aria-current={isSelected ? "true" : undefined}
                >
                  <span className="item-text">
                    <span className="item-checkbox" aria-hidden="true">
                      <svg viewBox="0 0 24 24">
                        <polyline points="20 6 9 17 4 12" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    <span>{label}</span>
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Child Categories */}
      {experienceCategories.length > 0 && (
        <div className="discovery-filter-group">
          <button
            type="button"
            className="group-header"
            aria-expanded={openGroups.categories}
            onClick={() => toggleGroup("categories")}
          >
            <span>{labels.experienceCategories}</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
          {openGroups.categories && (
            <div className="group-items">
              {experienceCategories.map((item) => {
                const isSelected = active.category === String(item.id);
                return (
                  <Link
                    key={item.id || item.slug}
                    href={buildFilterHref("category", String(item.id || ""))}
                    onClick={() => isMobile && setIsDrawerOpen(false)}
                    className={`filter-item-link${isSelected ? " is-active" : ""}`}
                    aria-current={isSelected ? "true" : undefined}
                  >
                    <span className="item-text">
                      <span className="item-checkbox" aria-hidden="true">
                        <svg viewBox="0 0 24 24">
                          <polyline points="20 6 9 17 4 12" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                      <span>{item.title || item.name}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}
    </>
  );

  return (
    <div className="discovery-filter-shell">
      {/* Top Controls Bar with active count & Mobile Filter button */}
      <div className="discovery-controls-bar">
        <p className="results-headline">
          {beforeCount}<strong>{totalResults}</strong>{afterCount}
          {active.title ? labels.searchQualifier.replace("{query}", () => active.title ?? "") : ""}
        </p>

        <div className="controls-actions">
          {/* Mobile Filter Trigger */}
          <button
            type="button"
            className="mobile-filter-trigger"
            ref={triggerRef}
            onClick={() => setIsDrawerOpen(true)}
            aria-expanded={isDrawerOpen}
            aria-controls="discovery-mobile-filter"
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="4" y1="21" x2="4" y2="14" />
              <line x1="4" y1="10" x2="4" y2="3" />
              <line x1="12" y1="21" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12" y2="3" />
              <line x1="20" y1="21" x2="20" y2="16" />
              <line x1="20" y1="12" x2="20" y2="3" />
              <line x1="1" y1="14" x2="7" y2="14" />
              <line x1="9" y1="8" x2="15" y2="8" />
              <line x1="17" y1="16" x2="23" y2="16" />
            </svg>
            <span>{labels.filters}</span>
            {activeFilterCount > 0 && <span className="badge">{activeFilterCount}</span>}
          </button>
        </div>
      </div>

      {/* Active Filter Pills Strip */}
      {hasActiveFilters && (
        <div className="discovery-active-strip" aria-label={labels.activeFilters}>
          <span className="active-label">{labels.active}</span>

          {active.title && (
            <Link
              href={clearFilterHref("title")}
              className="active-tag"
              title={labels.removeSearch.replace("{label}", active.title)}
            >
              <span>{copy.search}: &ldquo;{active.title}&rdquo;</span>
              <span className="remove-x" aria-hidden="true">&times;</span>
            </Link>
          )}

          {activeMainCategory && (
            <Link
              href={clearFilterHref("main")}
              className="active-tag"
              title={labels.removeFilter.replace("{label}", () => tourTypeLabel(activeMainCategory) ?? "")}
            >
              <span>{tourTypeLabel(activeMainCategory)}</span>
              <span className="remove-x" aria-hidden="true">&times;</span>
            </Link>
          )}

          {activeDestinationLabel && (
            <Link
              href={clearFilterHref("destination")}
              className="active-tag"
              title={labels.removeFilter.replace("{label}", () => activeDestinationLabel)}
            >
              <span>{activeDestinationLabel}</span>
              <span className="remove-x" aria-hidden="true">&times;</span>
            </Link>
          )}

          {activeChildCategory && (
            <Link
              href={clearFilterHref("category")}
              className="active-tag"
              title={labels.removeFilter.replace("{label}", () => activeChildCategory.title || activeChildCategory.name || "")}
            >
              <span>{activeChildCategory.title || activeChildCategory.name}</span>
              <span className="remove-x" aria-hidden="true">&times;</span>
            </Link>
          )}

          {active.days ? (
            <Link
              href={clearFilterHref("days")}
              className="active-tag"
              title={labels.removeFilter.replace("{label}", () => durationLabel ?? "")}
            >
              <span>{durationLabel}</span>
              <span className="remove-x" aria-hidden="true">&times;</span>
            </Link>
          ) : null}

          <Link href={tripsPath} className="clear-all-link">
            {copy.clearAll || "Clear all"}
          </Link>
        </div>
      )}

      {/* Desktop Sticky Sidebar */}
      <aside className="discovery-sidebar" aria-label={labels.filterTours}>
        <div className="sidebar-header">
          <h2>{labels.filters}</h2>
          {hasActiveFilters && (
            <Link href={tripsPath} className="reset-btn">
              {copy.clearAll || "Reset"}
            </Link>
          )}
        </div>
        {renderFilterSections(false)}
      </aside>

      {/* Mobile Accessible Sheet / Drawer */}
      <div
        className={`discovery-mobile-backdrop${isDrawerOpen ? " is-open" : ""}`}
        onClick={() => setIsDrawerOpen(false)}
        aria-hidden="true"
      />
      <div
        id="discovery-mobile-filter"
        className={`discovery-mobile-drawer${isDrawerOpen ? " is-open" : ""}`}
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label={labels.filterTours}
        aria-hidden={!isDrawerOpen}
        inert={!isDrawerOpen ? true : undefined}
        tabIndex={-1}
      >
        <div className="drawer-header">
          <h3>{labels.filters} {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}</h3>
          <button
            type="button"
            className="drawer-close-btn"
            onClick={() => setIsDrawerOpen(false)}
            aria-label={labels.closeFilters}
          >
            &times;
          </button>
        </div>
        <div className="drawer-body">{renderFilterSections(true)}</div>
        <div className="drawer-footer">
          {hasActiveFilters && (
            <Link
              href={tripsPath}
              className="drawer-clear-btn"
              onClick={() => setIsDrawerOpen(false)}
            >
              {copy.clearAll || "Reset"}
            </Link>
          )}
          <button
            type="button"
            className="drawer-apply-btn"
            onClick={() => setIsDrawerOpen(false)}
          >
            {copy.apply || "Apply Filters"}
          </button>
        </div>
      </div>
    </div>
  );
}
