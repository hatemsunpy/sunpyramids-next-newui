"use client";

import { navigationCopy } from "@/lib/navigation-copy";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useProgressRouter as useRouter } from "@/components/useProgressRouter";
import type { ApiList, ApiPage, Locale } from "@/types/api";
import type { EgyptToursMenuChild } from "@/lib/egypt-tours-menu";
import { apiGet } from "@/lib/client-api";
import { logoutAuthSession, useAuthSession } from "@/lib/auth-session";
import { useCartCount } from "@/lib/cart-list";
import { HeaderAccountMenu, accountDisplayName, type HeaderAccountLabels } from "@/components/HeaderAccountMenu";
import { toast } from "@/lib/toast";
import { toastCopy } from "@/lib/toast-copy";
import { DESTINATION_DIRECTORY_LINKS, countryDestinationHref, countryDestinationPreviewPhoto, destinationsPath, egyptDestinationPath, jordanDestinationSlug } from "@/lib/destination-links";
import { multiCountryChildPath, multiCountryParentPath } from "@/components/multi-country/routes";
import { stripLocale, withLocale } from "@/lib/locales";
import { LanguageCurrencyModal, LanguageCurrencyTrigger } from "@/components/LanguageCurrencyModal";
import { ThemeToggle } from "@/components/ThemeToggle";
import { HeaderWeather } from "@/components/HeaderWeather";
import { VoiceSearchButton } from "@/components/voice/VoiceSearchButton";
import type { VoiceLabels } from "@/lib/voice-client-labels";
import type { EgyptWeatherSnapshot } from "@/lib/weather";
import { APPROVED_BRAND_LOGO, siteContact } from "@/lib/site-contact";

const tourLinks = [
  ["oneDay", "/egypt-tours/one-day-tours"],
  ["multiDays", "/egypt-tours/multi-days-tours"],
  ["nileCruises", "/egypt-tours/nile-cruises"],
  ["shoreExcursions", "/egypt-tours/shore-excursions"],
  ["multiCountry", multiCountryParentPath],
] as const;

type TourLinkKey = (typeof tourLinks)[number][0];

const primaryNavLinks = [
  ["home", "/"],
  ["egyptTours", null],
  ["destinations", null],
  ["rentCar", "/rent-car"],
  ["about", "/about-us"],
  ["contact", "/contact-us"],
  ["blogs", "/blogs/all-blogs"],
  ["events", "/events"],
] as const;

const themeLabels: Record<Locale, { toggle: string; light: string; dark: string }> = {
  en: { toggle: "Toggle color theme", light: "Light mode", dark: "Dark mode" },
  fr: { toggle: "Basculer le thème de couleur", light: "Mode clair", dark: "Mode sombre" },
  de: { toggle: "Farbmodus wechseln", light: "Heller Modus", dark: "Dunkler Modus" },
  it: { toggle: "Cambia tema colore", light: "Modalità chiara", dark: "Modalità scura" },
  pt: { toggle: "Alternar tema de cor", light: "Modo claro", dark: "Modo escuro" },
  es: { toggle: "Cambiar tema de color", light: "Modo claro", dark: "Modo oscuro" },
  zh: { toggle: "切换颜色主题", light: "浅色模式", dark: "深色模式" },
};

function ArrowIcon() {
  return <svg aria-hidden="true" viewBox="0 0 20 20" fill="none"><path d="M4 10h11M11 6l4 4-4 4" /></svg>;
}

function SearchIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 4.5 4.5" /></svg>;
}

function CartIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M3 4h2l1.8 10h10.8l2-7H6" /><circle cx="9" cy="19" r="1.25" /><circle cx="17" cy="19" r="1.25" /></svg>;
}

function MenuIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h16M4 17h16" /></svg>;
}

function CloseIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="m6 6 12 12M18 6 6 18" /></svg>;
}

function isActivePath(pathname: string, href: string) {
  const currentPath = stripLocale(pathname).replace(/\/$/, "") || "/";
  const targetPath = href.replace(/\/$/, "") || "/";
  if (targetPath === "/blogs/all-blogs" && currentPath.startsWith("/blog/")) return true;
  if (targetPath === "/events" && currentPath.startsWith("/event/")) return true;
  return targetPath === "/" ? currentPath === "/" : currentPath === targetPath || currentPath.startsWith(`${targetPath}/`);
}

function tourChildHref(key: TourLinkKey, sectionHref: string, slug: string) {
  return key === "multiCountry" ? multiCountryChildPath(slug) : `${sectionHref}/${slug}`;
}

function activeTourLink(pathname: string, multiCountryChildren: EgyptToursMenuChild[]) {
  const match = tourLinks.find(([, href]) => isActivePath(pathname, href));
  if (match) return match;
  if (multiCountryChildren.some((child) => isActivePath(pathname, multiCountryChildPath(child.slug)))) {
    return tourLinks.find(([key]) => key === "multiCountry");
  }
  return undefined;
}

export type HeaderTourCategory = Pick<ApiPage, "slug" | "title" | "featured_image">;

export type HeaderLabels = {
  promoTitle: string;
  promoButton: string;
};

export type HeaderUiLabels = {
  home: string;
  egyptTours: string;
  destinations: string;
  oneDay: string;
  multiDays: string;
  nileCruises: string;
  multiCountry: string;
  shoreExcursions: string;
  rentCar: string;
  about: string;
  contact: string;
  blogs: string;
  events: string;
  search: string;
  cart: string;
  signIn: string;
  personalInfo: string;
  myBookings: string;
  myFavorites: string;
  myProfile: string;
  signOut: string;
  specialOffer: string;
  makeTrip: string;
} & Record<(typeof DESTINATION_DIRECTORY_LINKS)[number][0], string>;

function NavigationPreview({ href, title, image, onClick }: {
  href: string;
  title?: string;
  image?: string;
  onClick: () => void;
}) {
  return (
    <div className="dropdown-panel__preview" aria-hidden="true">
      <Link href={href} className="dropdown-preview-card" tabIndex={-1} onClick={onClick}>
        <div className="dropdown-preview-media">
          {image && (
            <Image
              key={image}
              src={image}
              alt=""
              fill
              sizes="260px"
              loading="eager"
              className="dropdown-preview-img dropdown-preview-img--visible"
            />
          )}
          <div className="dropdown-preview-gradient" />
        </div>
        <div className="dropdown-preview-content">
          {title && <span className="dropdown-preview-title">{title}</span>}
        </div>
      </Link>
    </div>
  );
}

const destinationPreviewQuery = new URLSearchParams({ page_limit: "20" });
for (const [, slug] of DESTINATION_DIRECTORY_LINKS) destinationPreviewQuery.append("slug[]", slug);
destinationPreviewQuery.append("slug[]", jordanDestinationSlug);

// A mobile row keeps the section label navigable while the adjacent
// disclosure only expands the panel, so no control nests inside another.
function MobileNavGroup({ label, href, current, active, onNavigate, children }: {
  label: string;
  href: string;
  current: boolean;
  active: boolean;
  onNavigate: () => void;
  children: ReactNode;
}) {
  return (
    <div className={`mobile-nav-group${active ? " nav-item-active" : ""}`}>
      <Link
        className="mobile-nav-group__link"
        href={href}
        aria-current={current ? "page" : undefined}
        onClick={onNavigate}
      >
        <span>{label}</span>
      </Link>
      <details className="mobile-nav-group__details">
        <summary aria-label={label}>
          <svg aria-hidden="true" viewBox="0 0 16 16" fill="none"><path d="M8 3v10M3 8h10" /></svg>
        </summary>
        <div className="mobile-nav-group__panel">{children}</div>
      </details>
    </div>
  );
}

function DestinationsNavigation({ locale, pathname, uiLabels, closeMenu }: {
  locale: Locale;
  pathname: string;
  uiLabels: HeaderUiLabels;
  closeMenu?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const items = DESTINATION_DIRECTORY_LINKS.map(([key, slug]) => {
    const href = countryDestinationHref(slug);
    return { slug, href: withLocale(href, locale), label: uiLabels[key], active: isActivePath(pathname, href) };
  });
  const activeItem = items.find((item) => item.active);
  const directoryCurrent = stripLocale(pathname).replace(/\/$/, "") === destinationsPath;
  const destinationsActive = Boolean(activeItem) || directoryCurrent;
  const [previewSlug, setPreviewSlug] = useState((activeItem ?? items[0]).slug);
  const [cmsPhotos, setCmsPhotos] = useState<Record<string, string> | null>(null);
  const panelId = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const focusOnOpen = useRef<"first" | "last" | null>(null);
  const openedByHover = useRef(false);
  const clearCloseTimer = () => clearTimeout(closeTimer.current);

  const openMenu = (byHover = false) => {
    openedByHover.current = byHover;
    setPreviewSlug((activeItem ?? items[0]).slug);
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    if (focusOnOpen.current) {
      const links = menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]');
      const link = focusOnOpen.current === "first" ? links?.[0] : links?.[links.length - 1];
      focusOnOpen.current = null;
      link?.focus();
    }
    const closeOutside = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  useEffect(() => {
    if (!open || cmsPhotos) return;
    let stale = false;
    apiGet<ApiList<ApiPage>>(`destinations?${destinationPreviewQuery}`, locale, false)
      .then(({ data }) => {
        if (stale) return;
        const places = Array.isArray(data) ? data : data?.data ?? [];
        const photos: Record<string, string> = {};
        for (const place of places) {
          const photo = place.featured_image || place.banner || place.gallery?.[0];
          if (place.slug && photo) photos[place.slug.toLowerCase()] = photo;
        }
        setCmsPhotos(photos);
      })
      .catch(() => { /* The menu can use its editorial photographs during an API outage. */ });
    return () => { stale = true; };
  }, [open, locale, cmsPhotos]);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  if (closeMenu) {
    return (
      <MobileNavGroup
        label={uiLabels.destinations}
        href={withLocale(destinationsPath, locale)}
        current={directoryCurrent}
        active={destinationsActive}
        onNavigate={closeMenu}
      >
        {items.map(({ href, label, active }) => (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} onClick={closeMenu}>
            {label}<ArrowIcon />
          </Link>
        ))}
      </MobileNavGroup>
    );
  }

  const preview = items.find(({ slug }) => slug === previewSlug) ?? items[0];
  const cmsPhoto = (previewSlug === "jordan" ? cmsPhotos?.[jordanDestinationSlug] : undefined) ?? cmsPhotos?.[previewSlug];

  return (
    <div
      className={`dropdown${open ? " dropdown-open" : ""}${destinationsActive ? " nav-item-active" : ""}`}
      ref={menuRef}
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse") return;
        clearCloseTimer();
        if (!open) openMenu(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        clearCloseTimer();
        closeTimer.current = setTimeout(() => {
          if (!menuRef.current?.querySelector(":focus-visible")) setOpen(false);
        }, 180);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          clearCloseTimer();
          setOpen(false);
          triggerRef.current?.focus();
          return;
        }
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        event.preventDefault();
        if (!open) {
          focusOnOpen.current = event.key === "ArrowDown" ? "first" : "last";
          openMenu();
          return;
        }
        const links = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]'));
        const current = links.indexOf(document.activeElement as HTMLElement);
        const step = event.key === "ArrowDown" ? 1 : -1;
        const next = current < 0 ? (step === 1 ? 0 : links.length - 1) : (current + step + links.length) % links.length;
        links[next]?.focus();
      }}
    >
      <div className="nav-dropdown-head">
        <Link
          className="nav-dropdown-head__label"
          href={withLocale(destinationsPath, locale)}
          aria-current={directoryCurrent ? "page" : undefined}
          onClick={() => {
            clearCloseTimer();
            setOpen(false);
          }}
        >
          {uiLabels.destinations}
        </Link>
        <button
          ref={triggerRef}
          type="button"
          className="nav-dropdown-head__toggle"
          aria-label={uiLabels.destinations}
          aria-expanded={open}
          aria-controls={panelId}
          aria-haspopup="menu"
          onClick={(event) => {
            clearCloseTimer();
            if (open && openedByHover.current && event.detail > 0) {
              openedByHover.current = false;
            } else if (open) {
              setOpen(false);
            } else {
              openMenu();
            }
          }}
        >
          <svg className="dropdown-chevron" aria-hidden="true" viewBox="0 0 16 16" fill="none"><path d="m4 6 4 4 4-4" /></svg>
        </button>
      </div>
      <div
        className="dropdown-panel destination-dropdown-panel"
        id={panelId}
        role="menu"
        aria-label={uiLabels.destinations}
        hidden={!open}
      >
        <div className="dropdown-panel__links">
          {items.map(({ slug, href, label, active }) => (
            <Link
              key={href}
              href={href}
              className={`dropdown-link-item${slug === previewSlug ? " dropdown-link-item--active" : ""}`}
              role="menuitem"
              aria-current={active ? "page" : undefined}
              onPointerEnter={() => setPreviewSlug(slug)}
              onFocus={() => setPreviewSlug(slug)}
              onClick={() => setOpen(false)}
            >
              <span className="dropdown-link-indicator" aria-hidden="true" />
              <span className="dropdown-link-label">{label}</span>
              <ArrowIcon />
            </Link>
          ))}
        </div>
        {open && (
          <NavigationPreview
            href={preview.href}
            title={preview.label}
            image={cmsPhoto || countryDestinationPreviewPhoto(previewSlug)}
            onClick={() => setOpen(false)}
          />
        )}
      </div>
    </div>
  );
}

function NavDropdown({
  locale,
  pathname,
  categories = [],
  oneDayChildren = [],
  multiDaysChildren = [],
  nileCruisesChildren = [],
  multiCountryChildren = [],
  uiLabels,
}: {
  locale: Locale;
  pathname: string;
  categories?: HeaderTourCategory[];
  oneDayChildren?: EgyptToursMenuChild[];
  multiDaysChildren?: EgyptToursMenuChild[];
  nileCruisesChildren?: EgyptToursMenuChild[];
  multiCountryChildren?: EgyptToursMenuChild[];
  uiLabels: HeaderUiLabels;
}) {
  const copy: Record<string, string> = uiLabels;
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const currentActiveLink = activeTourLink(pathname, multiCountryChildren);
  const [hoveredKey, setHoveredKey] = useState<TourLinkKey>(
    currentActiveLink ? currentActiveLink[0] : "oneDay"
  );
  const [hoveredChild, setHoveredChild] = useState<EgyptToursMenuChild | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openedByHover = useRef(false);
  const active = activeTourLink(pathname, multiCountryChildren) !== undefined || stripLocale(pathname).startsWith("/tour/");
  const egyptToursCurrent = stripLocale(pathname).replace(/\/$/, "") === egyptDestinationPath;

  // When the menu opens, reflect the current Egypt Tours section
  // instead of a stale hover from a previous page.
  const syncHoveredToRoute = () => {
    const match = activeTourLink(pathname, multiCountryChildren);
    const nextKey = match ? match[0] : "oneDay";
    const nextHref = match ? match[1] : tourLinks[0][1];
    const routeChildren = nextKey === "oneDay"
      ? oneDayChildren
      : nextKey === "multiDays"
        ? multiDaysChildren
        : nextKey === "nileCruises"
          ? nileCruisesChildren
          : nextKey === "multiCountry"
            ? multiCountryChildren
            : [];
    const currentChild = routeChildren.find((child) =>
      isActivePath(pathname, tourChildHref(nextKey, nextHref, child.slug))
    ) ?? null;

    setHoveredKey(nextKey);
    setHoveredChild(currentChild);
  };

  const clearCloseTimeout = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const handlePointerEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    clearCloseTimeout();
    if (open) return;
    openedByHover.current = true;
    syncHoveredToRoute();
    setOpen(true);
  };

  const handlePointerLeave = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    clearCloseTimeout();
    timeoutRef.current = setTimeout(() => {
      if (!containerRef.current?.querySelector(":focus-visible")) setOpen(false);
    }, 180);
  };

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  useEffect(() => {
    return () => {
      clearCloseTimeout();
    };
  }, []);

  const handleFocusOut = (event: React.FocusEvent<HTMLDivElement>) => {
    if (!containerRef.current?.contains(event.relatedTarget as Node)) {
      setOpen(false);
    }
  };

  const activeLink = tourLinks.find(([key]) => key === hoveredKey) || tourLinks[0];
  const activeHref = activeLink[1];
  const categoryBySlug = new Map(categories.map((category) => [category.slug, category]));
  const hasMultiCountry = categoryBySlug.has("middle-east-tours");
  const activeCategorySlug = activeHref.split("/").filter(Boolean).pop();
  const activeCategory = categoryBySlug.get(activeCategorySlug);
  const previewImage = hoveredChild?.featured_image || activeCategory?.featured_image;
  const previewTitle = hoveredChild ? hoveredChild.title : activeCategory?.title;
  const previewHref = hoveredKey === "multiCountry" && hoveredChild
    ? multiCountryChildPath(hoveredChild.slug)
    : activeHref;
  const childrenByKey: Record<TourLinkKey, EgyptToursMenuChild[]> = {
    oneDay: oneDayChildren,
    multiDays: multiDaysChildren,
    nileCruises: nileCruisesChildren,
    multiCountry: multiCountryChildren,
    shoreExcursions: [],
  };
  const activeChildren = childrenByKey[hoveredKey] ?? [];
  // Keep the panel geometry stable while switching sections. Shrinking the
  // panel when a section has no children makes the pointer land on a
  // different item and causes the menu to flicker.
  const hasChildMenus =
    oneDayChildren.length > 0 ||
    multiDaysChildren.length > 0 ||
    nileCruisesChildren.length > 0 ||
    multiCountryChildren.length > 0;

  return (
    <div
      className={`dropdown ${open ? "dropdown-open" : ""} ${active ? "nav-item-active" : ""}`}
      ref={containerRef}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onBlur={handleFocusOut}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          clearCloseTimeout();
          setOpen(false);
          toggleRef.current?.focus();
        }
      }}
    >
      <div className="nav-dropdown-head">
        <Link
          className="nav-dropdown-head__label"
          href={withLocale(egyptDestinationPath, locale)}
          aria-current={egyptToursCurrent ? "page" : undefined}
          onClick={() => {
            clearCloseTimeout();
            setOpen(false);
          }}
        >
          {copy.egyptTours}
        </Link>
        <button
          ref={toggleRef}
          type="button"
          className="nav-dropdown-head__toggle"
          aria-label={copy.egyptTours}
          aria-expanded={open}
          aria-controls={panelId}
          aria-haspopup="menu"
          onClick={(event) => {
            clearCloseTimeout();
            if (open && openedByHover.current && event.detail > 0) {
              openedByHover.current = false;
              return;
            }
            openedByHover.current = false;
            if (!open) syncHoveredToRoute();
            setOpen((value) => !value);
          }}
        >
          <svg className="dropdown-chevron" aria-hidden="true" viewBox="0 0 16 16" fill="none"><path d="m4 6 4 4 4-4" /></svg>
        </button>
      </div>
      <div id={panelId} className={`dropdown-panel dropdown-panel--with-preview ${hasChildMenus ? "dropdown-panel--with-children" : ""}`} role="menu" aria-label={copy.egyptTours} hidden={!open}>
        <div className="dropdown-panel__links">
          {tourLinks.map(([key, href]) => {
            if (key === "multiCountry" && !hasMultiCountry) return null;
            const isHovered = hoveredKey === key;
            const isCurrentPage = isActivePath(pathname, href);
            return (
              <Link
                key={href}
                href={withLocale(href, locale)}
                role="menuitem"
                aria-current={isCurrentPage ? "page" : undefined}
                className={`dropdown-link-item ${isHovered ? "dropdown-link-item--active" : ""}`}
                onPointerEnter={() => {
                  setHoveredKey(key);
                  setHoveredChild(null);
                }}
                onFocus={() => {
                  setHoveredKey(key);
                  setHoveredChild(null);
                }}
                onClick={() => {
                  clearCloseTimeout();
                  setOpen(false);
                }}
              >
                <span className="dropdown-link-indicator" aria-hidden="true" />
                <span className="dropdown-link-label">{copy[key]}</span>
                <ArrowIcon />
              </Link>
            );
          })}
        </div>
        {hasChildMenus ? (
          <div className="dropdown-panel__children" aria-hidden={activeChildren.length === 0}>
            {activeChildren.length ? (
              <nav aria-label={copy[hoveredKey]}>
                <ul>
                  {activeChildren.map((child) => {
                    const childHref = tourChildHref(hoveredKey, activeHref, child.slug);
                    const isCurrentChild = isActivePath(pathname, childHref);
                    return (
                      <li key={child.slug}>
                        <Link
                          href={withLocale(childHref, locale)}
                          role="menuitem"
                          aria-current={isCurrentChild ? "page" : undefined}
                          className="dropdown-child-link"
                          onPointerEnter={() => setHoveredChild(child)}
                          onFocus={() => setHoveredChild(child)}
                          onClick={() => {
                            clearCloseTimeout();
                            setOpen(false);
                          }}
                        >
                          <span className="dropdown-child-label">{child.label}</span>
                          <ArrowIcon />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            ) : null}
          </div>
        ) : null}
        {open && (
          <NavigationPreview
            href={withLocale(previewHref, locale)}
            title={previewTitle}
            image={previewImage}
            onClick={() => {
              clearCloseTimeout();
              setOpen(false);
            }}
          />
        )}
      </div>
    </div>
  );
}

export function HeaderClient({
  locale = "en",
  siteTitle,
  categories = [],
  oneDayChildren = [],
  multiDaysChildren = [],
  nileCruisesChildren = [],
  multiCountryChildren = [],
  labels,
  uiLabels,
  voiceLabels,
  weather = null,
}: {
  locale?: Locale;
  siteTitle?: string | null;
  categories?: HeaderTourCategory[];
  oneDayChildren?: EgyptToursMenuChild[];
  multiDaysChildren?: EgyptToursMenuChild[];
  nileCruisesChildren?: EgyptToursMenuChild[];
  multiCountryChildren?: EgyptToursMenuChild[];
  labels: HeaderLabels;
  uiLabels: HeaderUiLabels;
  voiceLabels: VoiceLabels;
  weather?: EgyptWeatherSnapshot | null;
}) {
  const copy: Record<string, string> = uiLabels;
  const navigation = navigationCopy(locale);
  const currentThemeLabels = themeLabels[locale];
  const home: Record<string, string> = labels;
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated, user } = useAuthSession(locale);
  const accountLabels: HeaderAccountLabels = {
    myBookings: copy.myBookings,
    myFavorites: copy.myFavorites,
    myProfile: copy.myProfile,
    personalInfo: copy.personalInfo,
    signOut: copy.signOut,
  };
  const cartCount = useCartCount(locale);
  const cartCountText = cartCount ? cartCount.toLocaleString(locale) : null;
  const cartLabel = cartCountText ? `${copy.cart} (${cartCountText})` : copy.cart;
  const cartBadge = cartCountText ? <span className="header-cart-count" aria-hidden="true">{cartCountText}</span> : null;
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [isTop, setIsTop] = useState(true);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerTriggerRef = useRef<HTMLButtonElement | null>(null);
  const focusDrawerSearch = useRef(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  // Instance-local ownership for Header Voice: each search form owns
  // its refs, so a voice session can only ever touch its own input + form.
  const desktopFormRef = useRef<HTMLFormElement>(null);
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const mobileFormRef = useRef<HTMLFormElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);
  const isHome = pathname === "/" || pathname === `/${locale}`;
  const firstStyle = isHome && isTop;

  useEffect(() => {
    if (isHome) return;
    const header = headerRef.current;
    const shell = header?.closest<HTMLElement>(".site-shell-v2");
    if (!header || !shell) return;

    const updateHeight = () => {
      shell.style.setProperty("--spt-image-header-height", `${header.getBoundingClientRect().height}px`);
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(header, { box: "border-box" });
    return () => {
      observer.disconnect();
      shell.style.removeProperty("--spt-image-header-height");
    };
  }, [pathname, isHome]);

  const handleScroll = useCallback(() => {
    const mobile = window.innerWidth < 512;
    const topRegionHeight = mobile ? Math.max(1, window.innerHeight - 440) : window.innerHeight;
    setIsTop(window.scrollY < topRegionHeight);
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    const frame = window.requestAnimationFrame(handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.cancelAnimationFrame(frame);
    };
  }, [handleScroll]);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    const drawerTrigger = drawerTriggerRef.current ?? menuButtonRef.current;
    const getFocusable = () => Array.from(drawerRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), summary, input, [tabindex]:not([tabindex="-1"])',
    ) ?? []).filter((element) => element.getClientRects().length > 0);
    const shell = document.querySelector(".site-shell-v2");
    const background = Array.from(shell?.children ?? []).filter((element) => element.tagName !== "HEADER") as HTMLElement[];
    const previousInert = background.map((element) => element.inert);
    background.forEach((element) => { element.inert = true; });
    document.body.style.overflow = "hidden";
    if (focusDrawerSearch.current) mobileInputRef.current?.focus();
    else getFocusable()[0]?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        return;
      }
      const focusable = getFocusable();
      if (event.key !== "Tab" || !focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      background.forEach((element, index) => { element.inert = previousInert[index]; });
      document.removeEventListener("keydown", handleKeyDown);
      drawerTrigger?.focus();
    };
  }, [menuOpen]);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const openLangModal = useCallback(() => setLangOpen(true), []);
  const closeLangModal = useCallback(() => setLangOpen(false), []);
  const handleMobileSignOut = useCallback(async () => {
    await logoutAuthSession(locale);
    toast.info(toastCopy(locale).signedOut);
    closeMenu();
    router.push(withLocale("/", locale));
  }, [closeMenu, locale, router]);

  const renderPrimaryNavigation = (mobile = false) => primaryNavLinks.map(([key, href]) => {
    if (key === "destinations") {
      return (
        <DestinationsNavigation
          key={`${key}-${pathname}`}
          locale={locale}
          pathname={pathname}
          uiLabels={uiLabels}
          closeMenu={mobile ? closeMenu : undefined}
        />
      );
    }
    if (href === null) {
      if (!mobile)
        return (
          <NavDropdown
            key={`${key}-${pathname}`}
            locale={locale}
            pathname={pathname}
            categories={categories}
            oneDayChildren={oneDayChildren}
            multiDaysChildren={multiDaysChildren}
            nileCruisesChildren={nileCruisesChildren}
            multiCountryChildren={multiCountryChildren}
            uiLabels={uiLabels}
          />
        );
      const toursActive = activeTourLink(pathname, multiCountryChildren) !== undefined || stripLocale(pathname).startsWith("/tour/");
      const mobileChildrenByKey: Record<TourLinkKey, EgyptToursMenuChild[]> = {
        oneDay: oneDayChildren,
        multiDays: multiDaysChildren,
        nileCruises: nileCruisesChildren,
        multiCountry: multiCountryChildren,
        shoreExcursions: [],
      };
      return (
        <MobileNavGroup
          key={key}
          label={copy.egyptTours}
          href={withLocale(egyptDestinationPath, locale)}
          current={stripLocale(pathname).replace(/\/$/, "") === egyptDestinationPath}
          active={toursActive}
          onNavigate={closeMenu}
        >
          {tourLinks.map(([tourKey, tourHref]) => {
            const children = mobileChildrenByKey[tourKey] ?? [];
            if (tourKey === "multiCountry" && !categories.some((category) => category.slug === "middle-east-tours")) return null;
            if (children.length === 0) {
              return (
                <Link key={tourHref} href={withLocale(tourHref, locale)} aria-current={isActivePath(pathname, tourHref) ? "page" : undefined} onClick={closeMenu}>
                  {copy[tourKey]}<ArrowIcon />
                </Link>
              );
            }
            return (
              <div className="mobile-subgroup" key={tourHref}>
                <Link href={withLocale(tourHref, locale)} aria-current={isActivePath(pathname, tourHref) ? "page" : undefined} onClick={closeMenu}>
                  {copy[tourKey]}<ArrowIcon />
                </Link>
                <details className="mobile-sub" name="egypt-tours-sub">
                  <summary>
                    <span className="mobile-sub-label">{copy[tourKey]}</span>
                    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none"><path d="m4 6 4 4 4-4" /></svg>
                  </summary>
                  <ul className="mobile-sub-links">
                    {children.map((child) => {
                      const childHref = tourChildHref(tourKey, tourHref, child.slug);
                      return (
                        <li key={child.slug}>
                          <Link
                            href={withLocale(childHref, locale)}
                            aria-current={isActivePath(pathname, childHref) ? "page" : undefined}
                            onClick={closeMenu}
                          >
                            {child.label}<ArrowIcon />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </details>
              </div>
            );
          })}
        </MobileNavGroup>
      );
    }

    const active = isActivePath(pathname, href);
    return (
      <Link key={href} href={withLocale(href, locale)} aria-current={active ? "page" : undefined} onClick={mobile ? closeMenu : undefined}>
        <span>{copy[key]}</span>{mobile ? <ArrowIcon /> : null}
      </Link>
    );
  });

  return (
    <header ref={headerRef} className={`site-header ${isHome ? "site-header-home" : ""} ${firstStyle ? "site-header-at-top" : ""} ${menuOpen || langOpen ? "site-header-modal-open" : ""}`}>
      <div className="header-frame">
        <div className="header-main">
          <Link href={withLocale("/", locale)} aria-label={navigation.brandHome} className="header-logo">
            <Image src={APPROVED_BRAND_LOGO} alt={siteTitle || "Sun Pyramids Tours"} width={190} height={54} priority />
          </Link>
          <form className="header-search" action={withLocale("/trips", locale)} ref={desktopFormRef}>
            <SearchIcon /><input name="title" ref={desktopInputRef} placeholder={copy.search} aria-label={copy.search} />
            <VoiceSearchButton key={locale} locale={locale} voiceLabels={voiceLabels} inputRef={desktopInputRef} formRef={desktopFormRef} />
          </form>
          <div className="header-actions">
            <HeaderWeather locale={locale} initialWeather={weather} />
            <button className="circle-action mobile-search-action" type="button" aria-label={copy.search} aria-controls="mobile-navigation" aria-expanded={menuOpen} onClick={(event) => {
              drawerTriggerRef.current = event.currentTarget;
              focusDrawerSearch.current = true;
              setMenuOpen(true);
            }}><SearchIcon /></button>
            <LanguageCurrencyTrigger locale={locale} onClick={openLangModal} />
            <ThemeToggle className="header-theme-toggle" labels={currentThemeLabels} />
            <Link className="circle-action cart-action" href={withLocale("/cart", locale)} aria-label={cartLabel}><CartIcon />{cartBadge}</Link>
            {isAuthenticated ? (
              <HeaderAccountMenu locale={locale} pathname={pathname} user={user} labels={accountLabels} />
            ) : (
              <Link className="signin-action" href={withLocale("/auth/sign-in", locale)}>{copy.signIn}</Link>
            )}
            <button aria-controls="mobile-navigation" aria-expanded={menuOpen} aria-label={navigation.openMenu} className="circle-action menu-action" onClick={(event) => {
              drawerTriggerRef.current = event.currentTarget;
              focusDrawerSearch.current = false;
              setMenuOpen(true);
            }} ref={menuButtonRef} type="button"><MenuIcon /></button>
          </div>
        </div>
        <div className="header-nav-row">
          <nav className="desktop-nav" aria-label={navigation.primaryNavigation}>{renderPrimaryNavigation()}</nav>
          <div className="header-conversion-actions">
            <Link className="special-offer-link" href={withLocale("/trips?main=special-offers", locale)}>{copy.specialOffer}</Link>
            <Link className="make-trip-action" href={withLocale("/make-your-trip", locale)}>{copy.makeTrip}<ArrowIcon /></Link>
          </div>
        </div>
      </div>

      {firstStyle ? (
        <div className="promo-strip original-strip">
          <p>{home.promoTitle}</p>
          <div className="promo-strip-actions">
            <Link className="btn-primary promo-tours-action" href={withLocale("/egypt-tours/one-day-tours", locale)}>{home.promoButton}</Link>
            <a className="btn-primary promo-whatsapp-action" href={siteContact.whatsapp.contactUrl} target="_blank" rel="noreferrer">
              <span aria-hidden="true" className="promo-whatsapp-mark" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      ) : null}

      {menuOpen ? (
        <div className="mobile-drawer-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeMenu(); }}>
          <div aria-label={navigation.siteNavigation} aria-modal="true" className="mobile-drawer" id="mobile-navigation" ref={drawerRef} role="dialog">
            <div className="mobile-drawer-head">
              <Link href={withLocale("/", locale)} aria-label={navigation.brandHome} onClick={closeMenu}><Image src={APPROVED_BRAND_LOGO} alt={siteTitle || "Sun Pyramids Tours"} width={180} height={51} /></Link>
              <button className="circle-action" type="button" onClick={closeMenu} aria-label={navigation.closeMenu}><CloseIcon /></button>
            </div>
            <form className="mobile-drawer-search" action={withLocale("/trips", locale)} ref={mobileFormRef}><SearchIcon /><input name="title" ref={mobileInputRef} placeholder={copy.search} aria-label={copy.search} /><VoiceSearchButton key={locale} locale={locale} voiceLabels={voiceLabels} inputRef={mobileInputRef} formRef={mobileFormRef} onNavigate={closeMenu} /></form>
            <nav className="mobile-links" aria-label={navigation.primaryNavigation}>{renderPrimaryNavigation(true)}</nav>
            <div className="mobile-drawer-utilities">
              <ThemeToggle labels={currentThemeLabels} withLabel />
              <LanguageCurrencyTrigger locale={locale} onClick={() => { closeMenu(); openLangModal(); }} />
              <Link href={withLocale("/cart", locale)} onClick={closeMenu} aria-label={cartLabel}><CartIcon /><span>{copy.cart}</span>{cartBadge}</Link>
              {isAuthenticated ? (
                <Link href={withLocale("/profile/bookings", locale)} onClick={closeMenu}>
                  <span>{accountDisplayName(user, copy.myProfile)}</span>
                  <ArrowIcon />
                </Link>
              ) : (
                <Link href={withLocale("/auth/sign-in", locale)} onClick={closeMenu}><span>{copy.signIn}</span><ArrowIcon /></Link>
              )}
            </div>
            {isAuthenticated ? (
              <div className="mobile-drawer-account" aria-label={copy.myProfile}>
                <Link href={withLocale("/profile/bookings", locale)} onClick={closeMenu}><span>{copy.myBookings}</span><ArrowIcon /></Link>
                <Link href={withLocale("/profile/favourites", locale)} onClick={closeMenu}><span>{copy.myFavorites}</span><ArrowIcon /></Link>
                <Link href={withLocale("/profile/settings", locale)} onClick={closeMenu}><span>{copy.myProfile}</span><ArrowIcon /></Link>
                <button type="button" className="mobile-drawer-signout" onClick={() => void handleMobileSignOut()}>
                  <span>{copy.signOut}</span>
                  <ArrowIcon />
                </button>
              </div>
            ) : null}
            <div className="mobile-drawer-actions">
              <Link href={withLocale("/trips?main=special-offers", locale)} onClick={closeMenu}>{copy.specialOffer}</Link>
              <Link className="mobile-drawer-cta" href={withLocale("/make-your-trip", locale)} onClick={closeMenu}>{copy.makeTrip}<ArrowIcon /></Link>
            </div>
          </div>
        </div>
      ) : null}

      {langOpen ? <LanguageCurrencyModal locale={locale} pathname={pathname} onClose={closeLangModal} /> : null}
    </header>
  );
}
