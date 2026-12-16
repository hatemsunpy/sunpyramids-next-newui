"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { CalendarCheck, ChevronDown, Heart, LogOut, Settings, User } from "lucide-react";
import { useProgressRouter as useRouter } from "@/components/useProgressRouter";
import { logoutAuthSession, type AuthSessionUser } from "@/lib/auth-session";
import { withLocale } from "@/lib/locales";
import { toast } from "@/lib/toast";
import { toastCopy } from "@/lib/toast-copy";
import type { Locale } from "@/types/api";

export type HeaderAccountLabels = {
  myBookings: string;
  myFavorites: string;
  myProfile: string;
  personalInfo: string;
  signOut: string;
};

export function accountDisplayName(user: AuthSessionUser | null, fallback: string): string {
  const name = user?.name?.trim();
  if (!name) return fallback;
  return name.split(/\s+/)[0] || fallback;
}

export function HeaderAccountMenu({
  locale = "en",
  pathname,
  user,
  labels,
}: {
  locale?: Locale;
  pathname: string;
  user: AuthSessionUser | null;
  labels: HeaderAccountLabels;
}) {
  const router = useRouter();
  const panelId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const focusOnOpen = useRef<"first" | "last" | null>(null);
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const open = openPath === pathname;
  const setOpen = (next: boolean) => setOpenPath(next ? pathname : null);

  useEffect(() => {
    if (!open) return;

    if (focusOnOpen.current) {
      const items = containerRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]');
      const target = focusOnOpen.current === "first" ? items?.[0] : items?.[items.length - 1];
      focusOnOpen.current = null;
      target?.focus();
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpenPath(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpenPath(null);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const firstName = accountDisplayName(user, labels.myProfile);
  const initial = firstName.charAt(0).toUpperCase();

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    if (!open) {
      focusOnOpen.current = event.key === "ArrowDown" ? "first" : "last";
      setOpen(true);
      return;
    }
    const items = Array.from(containerRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
    if (!items.length) return;
    const current = items.indexOf(document.activeElement as HTMLElement);
    const step = event.key === "ArrowDown" ? 1 : -1;
    const next = current < 0 ? (step === 1 ? 0 : items.length - 1) : (current + step + items.length) % items.length;
    items[next]?.focus();
  };

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await logoutAuthSession(locale);
      toast.info(toastCopy(locale).signedOut);
      setOpen(false);
      router.push(withLocale("/", locale));
    } finally {
      setSigningOut(false);
    }
  };

  const menuLinks = [
    { href: withLocale("/profile/bookings", locale), label: labels.myBookings, Icon: CalendarCheck },
    { href: withLocale("/profile/favourites", locale), label: labels.myFavorites, Icon: Heart },
    { href: withLocale("/profile/settings", locale), label: labels.myProfile, Icon: Settings },
  ] as const;

  return (
    <div
      className={`account-dropdown ${open ? "account-dropdown--open" : ""}`}
      ref={containerRef}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
        }
      }}
      onKeyDown={handleMenuKeyDown}
    >
      <button
        ref={triggerRef}
        type="button"
        className="account-action"
        aria-label={firstName}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
      >
        <span className="account-action-avatar" aria-hidden="true">
          {user?.name?.trim() ? initial : <User size={13} strokeWidth={2} />}
        </span>
        <span className="account-action-name">{firstName}</span>
        <ChevronDown className="account-action-chevron" aria-hidden="true" size={14} strokeWidth={2} />
      </button>

      {open ? (
        <div
          id={panelId}
          className="account-dropdown-panel"
          role="menu"
          aria-label={labels.myProfile}
        >
          {user?.name || user?.email ? (
            <div className="account-dropdown-head">
              {user.name ? <strong className="account-dropdown-fullname">{user.name}</strong> : null}
              {user.email ? <span className="account-dropdown-email">{user.email}</span> : null}
            </div>
          ) : null}
          <div className="account-menu-list">
            {menuLinks.map(({ href, label, Icon }) => (
              <Link
                key={href}
                href={href}
                role="menuitem"
                className="account-menu-item"
                onClick={() => setOpen(false)}
              >
                <Icon className="account-menu-icon" aria-hidden="true" size={15} strokeWidth={1.85} />
                <span>{label}</span>
              </Link>
            ))}
          </div>
          <div className="account-menu-divider" role="separator" />
          <button
            type="button"
            role="menuitem"
            className="account-menu-item account-menu-signout"
            disabled={signingOut}
            onClick={() => void handleSignOut()}
          >
            <LogOut className="account-menu-icon" aria-hidden="true" size={15} strokeWidth={1.85} />
            <span>{labels.signOut}</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
