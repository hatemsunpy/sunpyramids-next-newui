import { describe, expect, it } from "vitest";
import { bookingCopy } from "@/lib/booking-copy";
import { discoveryCopy } from "@/lib/discovery-copy";
import { homeCopy } from "@/lib/home-copy";
import { locales, prefixedLocales } from "@/lib/locales";
import { navigationCopy } from "@/lib/navigation-copy";
import { plannerCopy } from "@/lib/planner-copy";
import { uiCopy } from "@/lib/ui-copy";

const heroKeys = [
  "heroMainTitle", "heroMainAccent", "heroMainDescription",
  ...[1, 2, 3, 4].flatMap((slide) =>
    ["Title", "Accent", "Description"].map((field) => `heroSlide${slide}${field}`),
  ),
];

const statusKeys = ["paymentSuccess", "paymentPending", "paymentFailed", "messageSuccess", "messageError"];

describe("static translation regressions", () => {
  it.each(locales)("%s supplies customer status messages instead of raw dictionary keys", (locale) => {
    for (const key of statusKeys) {
      expect(uiCopy(locale)[key]).not.toBe(key);
    }
  });

  it.each(prefixedLocales)("%s translates each audited surface", (locale) => {
    for (const key of heroKeys) {
      expect(homeCopy(locale)[key]).not.toBe(homeCopy("en")[key]);
      expect(homeCopy(locale)[key]).not.toBe(key);
    }

    expect(uiCopy(locale).paymentFailed).not.toBe(uiCopy("en").paymentFailed);
    expect(uiCopy(locale).messageError).not.toBe(uiCopy("en").messageError);
    expect(plannerCopy(locale).pickupDate).not.toBe(plannerCopy("en").pickupDate);
    expect(plannerCopy(locale).returnDate).not.toBe(plannerCopy("en").returnDate);
    expect(bookingCopy(locale).bookNow).not.toBe(bookingCopy("en").bookNow);
    expect(navigationCopy(locale).privacy).not.toBe(navigationCopy("en").privacy);
    expect(navigationCopy(locale).languageCurrency).not.toBe(navigationCopy("en").languageCurrency);
    expect(discoveryCopy(locale).egyptDestinations).not.toBe(discoveryCopy("en").egyptDestinations);
    expect(discoveryCopy(locale).fromPrice).not.toBe(discoveryCopy("en").fromPrice);
  });

  it.each(locales)("%s retains the interpolation fields used in rendered elements", (locale) => {
    expect(bookingCopy(locale).inquiryDate.split("{date}")).toHaveLength(2);
    expect(discoveryCopy(locale).singleTourCount.split("{count}")).toHaveLength(2);
    expect(discoveryCopy(locale).multipleResults).toMatch(/\{range\}.*\{total\}/);
  });
});
