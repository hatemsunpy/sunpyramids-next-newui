import type { Metadata } from "next";
import { getPage } from "@/lib/data";
import { withLocale } from "@/lib/locales";
import { metadataFromPage } from "@/lib/seo";
import { uiCopy } from "@/lib/ui-copy";
import type { Locale } from "@/types/api";

export type AuthMode =
  | "sign-in"
  | "sign-up"
  | "forget-password"
  | "confirm-code"
  | "create-password"
  | "reset-password";

export type ProfileView = "profile" | "bookings" | "favourites" | "settings";

export const AUTH_PAGE_KEYS: Record<AuthMode, string> = {
  "sign-in": "login",
  "sign-up": "register",
  "forget-password": "forget-password",
  "confirm-code": "otp-verification",
  "create-password": "reset-password",
  "reset-password": "reset-password",
};

function fallbackAuthTitle(mode: AuthMode, locale: Locale): string {
  const copy = uiCopy(locale);
  switch (mode) {
    case "sign-in":
      return copy.signInSubmit;
    case "sign-up":
      return copy.createAccount;
    case "forget-password":
      return copy.forgetPassword;
    case "confirm-code":
      return copy.confirmCode;
    case "create-password":
    case "reset-password":
      return copy.createPassword;
  }
}

export async function authPageMetadata(mode: AuthMode, locale: Locale): Promise<Metadata> {
  const page = await getPage(AUTH_PAGE_KEYS[mode], locale);
  const path = withLocale(`/auth/${mode}`, locale);
  return metadataFromPage(page ?? { title: fallbackAuthTitle(mode, locale) }, path, locale);
}

export function profilePageMetadata(view: ProfileView, locale: Locale): Metadata {
  const copy = uiCopy(locale);
  const title =
    view === "bookings"
      ? copy.myBookings
      : view === "favourites"
        ? copy.myFavorites
        : copy.myProfile;
  const path = withLocale(view === "profile" ? "/profile" : `/profile/${view}`, locale);
  return metadataFromPage({ title, seo: { robots: "noindex, nofollow" } }, path, locale);
}
