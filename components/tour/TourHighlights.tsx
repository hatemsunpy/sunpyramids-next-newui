import { TourHighlightsDestinations } from "@/components/tour/TourHighlightsDestinations";
import { sanitizeHtml } from "@/lib/sanitize-html";
import type { Locale, Tour } from "@/types/api";

const EMPTY_ENTITY_RE =
  /&(?:nbsp|ensp|emsp|thinsp|zwnj|zwj|ndash|mdash|hellip|bull|middot|lsquo|rsquo|ldquo|rdquo|laquo|raquo|amp|lt|gt|quot|apos);|&#(?:39|160|8194|8195|8201|8203|8204|8205|8211|8212|8230|8226|183|x0*27|x0*a0|x200[239bcd]|x201[3489cd]|x202[26]|x0*b7);/gi;

export function hasMeaningfulHighlightsHtml(value?: string | null): boolean {
  const text = sanitizeHtml(value)
    .replace(/<[^>]*>/g, " ")
    .replace(EMPTY_ENTITY_RE, " ");
  return /[\p{L}\p{N}]/u.test(text);
}

export function hasTourHighlightDestinations(tour: Tour | null): boolean {
  return Boolean(tour?.destinations?.some((destination) => !destination.global && destination.enabled));
}

export function hasTourHighlightsSection(tour: Tour | null): boolean {
  return hasMeaningfulHighlightsHtml(tour?.highlights) || hasTourHighlightDestinations(tour);
}

export function TourHighlights({ tour, locale }: { tour: Tour | null; locale: Locale }) {
  const showStory = hasMeaningfulHighlightsHtml(tour?.highlights);
  const showDestinations = hasTourHighlightDestinations(tour);

  if (!showStory && !showDestinations) return null;

  return (
    <section className="tour-highlights" id="highlights" aria-labelledby="tour-highlights-title">
      <div className="tour-editorial-heading">
        <h2 id="tour-highlights-title">Tour Highlights</h2>
      </div>
      {showStory ? (
        <div className="content-prose tour-highlight-story" dangerouslySetInnerHTML={{ __html: sanitizeHtml(tour?.highlights) }} />
      ) : null}
      {showDestinations ? <TourHighlightsDestinations tour={tour} locale={locale} /> : null}
    </section>
  );
}
