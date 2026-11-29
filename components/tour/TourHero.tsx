import { bookingCopy } from "@/lib/booking-copy";
import { PriceText } from "@/components/PriceText";
import { TourBookingTrigger } from "@/components/tour/TourBookingTrigger";
import type { Locale, Tour } from "@/types/api";
import { OfferValidity } from "@/components/OfferValidity";

export function TourHero({ tour, title, locale = "en" }: { tour: Tour | null; title: string; locale?: Locale }) {
  const destination = tour?.destinations?.find((item) => item.global)?.title
    || tour?.destinations?.find((item) => item.featured)?.title
    || tour?.destinations?.[0]?.title
    || tour?.destination;
  const category = tour?.categories?.[0]?.title || tour?.category?.name;
  const offer = Number(tour?.offer || 0);
  const price = tour?.adult_price ?? tour?.start_from ?? tour?.price;

  const duration = tour?.duration || (tour?.duration_in_days ? `${tour.duration_in_days} ${Number(tour.duration_in_days) === 1 ? "Day" : "Days"}` : null);
  const tourType = tour?.type;

  return (
    <header className="tour-hero-copy">
      {destination || category || offer > 0 ? (
        <div className="tour-hero-context" role="group" aria-label="Tour context">
          {destination ? <span className="tour-hero-context-item">{destination}</span> : null}
          {category ? (
            <>
              <span className="tour-hero-context-separator" aria-hidden="true" />
              <span className="tour-hero-context-item">{category}</span>
            </>
          ) : null}
          {offer > 0 ? <OfferValidity endDate={tour?.offer_end_date}><span className="tour-hero-offer">Save {offer}%</span></OfferValidity> : null}
        </div>
      ) : null}
      {title ? <h1 className="tour-page-title tour-title--calm">{title}</h1> : null}
      {duration || tourType ? (
        <div className="tour-hero-meta-pills" aria-label="Tour essentials">
          {duration ? <span className="tour-hero-pill">{duration}</span> : null}
          {tourType ? <span className="tour-hero-pill">{tourType}</span> : null}
        </div>
      ) : null}
      <div className={`tour-hero-conversion${tour?.is_inquiry ? " is-inquiry" : ""}`}>
        {tour?.is_inquiry ? (
          <span className="tour-hero-inquiry">{bookingCopy(locale).tailoredAvailability}</span>
        ) : price !== null && price !== undefined && price !== "" ? (
          <div className="tour-hero-price">
            <span className="tour-hero-price-label">From</span>
            <strong className="tour-hero-price-amount"><PriceText amount={price} /></strong>
          </div>
        ) : null}
        <TourBookingTrigger inquiry={Boolean(tour?.is_inquiry)} locale={locale} />
      </div>
    </header>
  );
}
