import { describe, expect, it } from "vitest";
import { destinationDirectoryCopy } from "@/components/destination-directory-copy";
import { DESTINATION_DIRECTORY_LINKS } from "@/lib/destination-links";
import { locales } from "@/lib/locales";

describe("destinationDirectoryCopy photoCaptions localization", () => {
  it("provides localized non-empty captions for all directory destination slugs across all 7 locales", () => {
    const expectedSlugs = DESTINATION_DIRECTORY_LINKS.map(([, slug]) => slug);

    for (const locale of locales) {
      const captions = destinationDirectoryCopy[locale].photoCaptions;
      for (const slug of expectedSlugs) {
        expect(captions[slug]?.trim().length).toBeGreaterThan(0);
      }
      if (locale !== "en") {
        expect(captions.tanzania).not.toBe("Serengeti National Park");
        expect(captions.greece).not.toBe("Acropolis of Athens");
      }
    }
  });
});
