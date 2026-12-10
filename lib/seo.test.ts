import { describe, expect, it } from "vitest";
import { metadataFromPage } from "@/lib/seo";

describe("metadataFromPage description fallback capping", () => {
  it("preserves explicit seo.meta_description verbatim", () => {
    const longExplicit = "Dedicated SEO description from Laravel Dashboard. ".repeat(4).trim();
    const meta = metadataFromPage(
      {
        title: "Sample",
        description: "Ignored body description",
        seo: { meta_description: longExplicit },
      },
      "/about-us",
      "en",
    );

    expect(meta.description).toBe(longExplicit);
  });

  it("caps long fallback page.description cleanly at <= 155 chars without breaking words", () => {
    const longHtml = `<p>${"Explore ancient Egyptian temples, Nile cruises, and curated multi-country itineraries with expert Egyptologists. ".repeat(40)}</p>`;
    const meta = metadataFromPage(
      {
        title: "Shakira Live Under the Pyramids",
        description: longHtml,
        seo: { meta_description: null },
      },
      "/event/shakira_live_under_the_pyramids",
      "en",
    );

    expect(typeof meta.description).toBe("string");
    expect(meta.description!.length).toBeLessThanOrEqual(155);
    expect(meta.description!.endsWith("…")).toBe(true);
    expect(meta.description).not.toContain("<p>");
  });

  it("keeps short fallback page.description intact without ellipsis", () => {
    const meta = metadataFromPage(
      {
        title: "Jordan",
        description: "<p>Jordan</p>",
        seo: { meta_description: "" },
      },
      "/destinations/jordan-tours",
      "en",
    );

    expect(meta.description).toBe("Jordan");
  });

  it("uses the default fallback description when both seo.meta_description and description are empty", () => {
    const meta = metadataFromPage(
      { title: "Rent Car", description: "" },
      "/rent-car",
      "en",
    );

    expect(meta.description).toBe(
      "Sun Pyramids Tours offers Egypt tours, Nile cruises, day tours, and vacation packages.",
    );
  });

  it("localizes default fallback description across all non-English locales while preserving explicit Laravel seo.meta_description", () => {
    const localized = [
      ["fr", "circuits en Égypte"],
      ["de", "Ägypten-Rundreisen"],
      ["it", "tour in Egitto"],
      ["pt", "passeios no Egito"],
      ["es", "tours en Egipto"],
      ["zh", "埃及旅游行程"],
    ] as const;

    for (const [locale, expectedSnippet] of localized) {
      const meta = metadataFromPage(
        { title: "Destinations", description: "" },
        `/${locale}/destinations`,
        locale,
      );
      expect(meta.description).toContain(expectedSnippet);
      expect(meta.description).not.toContain("Sun Pyramids Tours offers Egypt tours");
      expect(meta.openGraph?.description).toBe(meta.description);
      expect(meta.twitter?.description).toBe(meta.description);
    }

    const explicitFr = "Découvrez nos destinations en Égypte et au Moyen-Orient.";
    const explicitMeta = metadataFromPage(
      {
        title: "Destinations",
        description: "",
        seo: { meta_description: explicitFr },
      },
      "/fr/destinations",
      "fr",
    );
    expect(explicitMeta.description).toBe(explicitFr);
  });
});
