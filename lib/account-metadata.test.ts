import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  AUTH_PAGE_KEYS,
  authPageMetadata,
  profilePageMetadata,
  type AuthMode,
  type ProfileView,
} from "@/lib/account-metadata";
import { locales } from "@/lib/locales";
import { uiCopy } from "@/lib/ui-copy";

const getPageMock = vi.hoisted(() => vi.fn());

vi.mock("@/lib/data", () => ({
  getPage: getPageMock,
}));

describe("authPageMetadata", () => {
  beforeEach(() => {
    getPageMock.mockReset();
  });

  it("queries Laravel page records by mapped key and passes SEO fields through verbatim", async () => {
    const modes: AuthMode[] = [
      "sign-in",
      "sign-up",
      "forget-password",
      "confirm-code",
      "create-password",
      "reset-password",
    ];

    for (const mode of modes) {
      getPageMock.mockResolvedValueOnce({
        title: `CMS ${mode}`,
        seo: {
          meta_title: `Custom Dashboard Title (${mode})`,
          meta_description: `Custom Dashboard Description (${mode})`,
          robots: "noindex, follow",
        },
      });

      const meta = await authPageMetadata(mode, "fr");
      expect(getPageMock).toHaveBeenLastCalledWith(AUTH_PAGE_KEYS[mode], "fr");
      expect(meta.title).toEqual({
        absolute: `Custom Dashboard Title (${mode}) | Sun Pyramids Tours`,
      });
      expect(meta.description).toBe(`Custom Dashboard Description (${mode})`);
      expect(meta.robots).toBe("noindex, follow");
      expect(meta.alternates?.canonical).toBe(`https://sunpyramidstours.com/fr/auth/${mode}`);
    }
  });

  it("falls back cleanly to localized UI title when getPage returns null", async () => {
    getPageMock.mockResolvedValueOnce(null);
    const meta = await authPageMetadata("forget-password", "fr");
    expect(meta.title).toEqual({
      absolute: `${uiCopy("fr").forgetPassword} | Sun Pyramids Tours`,
    });
    expect(meta.description).not.toContain("Sun Pyramids Tours offers Egypt tours");
  });
});

describe("profilePageMetadata", () => {
  it.each(locales)("generates localized branded titles and noindex across views in %s", (locale) => {
    const copy = uiCopy(locale);
    const expectations: Array<[ProfileView, string, string]> = [
      ["profile", copy.myProfile, locale === "en" ? "/profile" : `/${locale}/profile`],
      ["bookings", copy.myBookings, locale === "en" ? "/profile/bookings" : `/${locale}/profile/bookings`],
      ["favourites", copy.myFavorites, locale === "en" ? "/profile/favourites" : `/${locale}/profile/favourites`],
      ["settings", copy.myProfile, locale === "en" ? "/profile/settings" : `/${locale}/profile/settings`],
    ];

    for (const [view, expectedTitle, expectedPath] of expectations) {
      const meta = profilePageMetadata(view, locale);
      expect(meta.title).toEqual({ absolute: `${expectedTitle} | Sun Pyramids Tours` });
      expect(meta.robots).toBe("noindex, nofollow");
      expect(meta.alternates?.canonical).toBe(`https://sunpyramidstours.com${expectedPath}`);
      if (locale !== "en") {
        expect(meta.description).not.toContain("Sun Pyramids Tours offers Egypt tours");
      }
    }
  });
});
