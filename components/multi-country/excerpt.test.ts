import { describe, expect, it } from "vitest";
import { journeyExcerpt } from "@/components/multi-country/excerpt";

describe("journeyExcerpt", () => {
  it("decodes case-sensitive European HTML entities and numeric entities cleanly", () => {
    expect(journeyExcerpt("<p>&Eacute;gypte</p>")).toBe("Égypte");
    expect(journeyExcerpt("<p>Gr&egrave;ce</p>")).toBe("Grèce");
    expect(
      journeyExcerpt(
        "<p>Beaucoup de gens r&eacute;servent &agrave; C&ocirc;te d&#39;Azur &mdash; B&eacute;douin, Gar&ccedil;on, M&uuml;nchen, Stra&szlig;e, Espa&ntilde;a, &OElig;uvre &laquo;OK&raquo;.</p>",
      ),
    ).toBe("Beaucoup de gens réservent à Côte d'Azur — Bédouin, Garçon, München, Straße, España, Œuvre «OK».");
    expect(journeyExcerpt("&#233;gypte &#xC9;gypte")).toBe("égypte Égypte");
  });

  it("decodes double-encoded entities without leaving raw entity codes", () => {
    expect(journeyExcerpt("<p>&amp;Eacute;gypte &amp; Gr&amp;egrave;ce &hellip; &rsquo;26</p>")).toBe(
      "Égypte & Grèce … ’26",
    );
  });
});
