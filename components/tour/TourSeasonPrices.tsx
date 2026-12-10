import { PriceText } from "@/components/PriceText";
import { bookingCopy } from "@/lib/booking-copy";
import type { Locale, Tour } from "@/types/api";

function formatSeasonDays(days: number[]) {
  const ranges: { start: number; end: number }[] = [];
  for (const day of [...new Set(days)].sort((a, b) => a - b)) {
    const previousRange = ranges.at(-1);
    if (previousRange && previousRange.end + 1 === day) {
      previousRange.end = day;
    } else {
      ranges.push({ start: day, end: day });
    }
  }
  return ranges.map(({ start, end }) => start === end ? String(start) : `${start}–${end}`).join(", ");
}

export function TourSeasonPrices({ seasons, locale = "en" }: { seasons: NonNullable<Tour["seasons"]>; locale?: Locale }) {
  const { seasonRatesOnRequest } = bookingCopy(locale);
  return (
    <section className="tour-seasons" id="prices" aria-labelledby="tour-prices-title">
      <div className="container-shell">
        <div className="tour-section-heading">
          <h2 id="tour-prices-title">Tour Prices</h2>
          <p>View tour prices by travel dates and group size.</p>
        </div>
        <div className="tour-season-grid">
          {seasons.map((season, index) => {
            const solo = season.pricing_groups?.find((group) => group.from === 1 && group.to === 1);
            const groups = season.pricing_groups?.filter((group) => !(group.from === 1 && group.to === 1)) ?? [];
            const rates = solo ? [solo, ...groups] : groups;
            const availability = season.calender_availability || {};
            const months = availability.month_names ?? [];
            const years = availability.years_numbers ?? [];
            const days = availability.day_numbers ?? [];
            const monthLabel = months.map((month) => month.slice(0, 3).replace(/^./, (letter) => letter.toUpperCase())).join(" & ");
            const dayLabel = formatSeasonDays(days);
            const yearLabel = years.join(" & ");
            const seasonLabel = monthLabel
              ? `${dayLabel ? `(${dayLabel}) ` : ""}${monthLabel}${yearLabel ? ` ${yearLabel}` : ""}`
              : season.title || `Season ${index + 1}`;
            return (
              <article key={season.id || index} className="tour-season-card">
                <header className="tour-season-head">
                  <span>Prices for these dates</span>
                  <h3 className="tour-season-date">{seasonLabel}</h3>
                </header>
                <div className="tour-season-rates">
                  {rates.map((group) => {
                    const price = Number(group.price);
                    const hasPrice = Number.isFinite(price) && price > 0;
                    return (
                      <div key={`${group.from}-${group.to}`} className={`tour-season-row${hasPrice ? "" : " is-on-request"}`}>
                        <span>{group === solo ? "Solo" : `${group.from}-${group.to} PAX`}</span>
                        <strong>{hasPrice ? <PriceText amount={price} /> : seasonRatesOnRequest}</strong>
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
