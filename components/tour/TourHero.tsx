import { bookingCopy } from "@/lib/booking-copy";
import { discoveryCopy } from "@/lib/discovery-copy";
import { isTourPriceOnRequest } from "@/lib/tour-price-display";
import { PriceText } from "@/components/PriceText";
import { TourBookingTrigger } from "@/components/tour/TourBookingTrigger";
import type { Locale, Tour } from "@/types/api";
import { OfferValidity } from "@/components/OfferValidity";

export function TourHero({ tour, title, locale = "en" }: { tour: Tour | null; title: string; locale?: Locale }) {
  const copy = bookingCopy(locale);
  const destination = tour?.destinations?.find((item) => item.global)?.title
    || tour?.destinations?.find((item) => item.featured)?.title
    || tour?.destinations?.[0]?.title
    || tour?.destination;
  const category = tour?.categories?.[0]?.title || tour?.category?.name;
  const offer = Number(tour?.offer || 0);
  const startFrom = Number(tour?.start_from);
  const hasStartingPrice = Number.isFinite(startFrom) && startFrom > 0;
  const price = hasStartingPrice ? startFrom : tour?.adult_price ?? tour?.start_from ?? tour?.price;
  const isInquiry = isTourPriceOnRequest(price, tour?.is_inquiry);
  const showPriceOnMobile = !isInquiry && hasStartingPrice && startFrom < Number(tour?.adult_price);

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
      <div className={`tour-hero-conversion${isInquiry ? " is-inquiry" : ""}${showPriceOnMobile ? " show-price-on-mobile" : ""}`}>
        {isInquiry ? (
          <span className="tour-hero-inquiry">{copy.onRequest}</span>
        ) : price !== null && price !== undefined && price !== "" ? (
          <div className="tour-hero-price">
            <span className="tour-hero-price-label">{discoveryCopy(locale).fromPrice}</span>
            <strong className="tour-hero-price-amount"><PriceText amount={price} /></strong>
          </div>
        ) : null}
        <TourBookingTrigger inquiry={isInquiry} locale={locale} />
      </div>
    </header>
  );
}
