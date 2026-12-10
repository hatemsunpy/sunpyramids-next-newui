import Image from "@/components/ResponsiveImage";
import Link from "next/link";
import { PriceText } from "@/components/PriceText";
import { TourCardCta } from "@/components/TourCardView";
import { TourWishlistButtonView } from "@/components/TourWishlistButtonView";
import { tourPath } from "@/lib/locales";
import { responsiveImageSource } from "@/lib/responsive-image";
import { uiCopy } from "@/lib/ui-copy";
import { bookingCopy } from "@/lib/booking-copy";
import { formatTourDuration } from "@/lib/format-duration";
import { isTourPriceOnRequest } from "@/lib/tour-price-display";
import type { Locale, Tour } from "@/types/api";

function relatedImage(tour: Tour) {
  return tour.featured_image || tour.image || tour.banner || tour.gallery?.[0] || tour.images?.[0];
}

function relatedPlace(tour: Tour) {
  return tour.destinations?.[0]?.title || tour.destinations?.[0]?.name || tour.city || tour.destination;
}

export function RelatedTours({ tours, locale }: { tours: Tour[]; locale: Locale }) {
  const displayTours = tours.filter((tour) => (tour.slug || tour.id) && (tour.title || tour.name));
  if (!displayTours.length) return null;
  const copy = uiCopy(locale);
  const { onRequest } = bookingCopy(locale);
  const ctaLabel = copy.viewTour || "View tour";

  return (
    <section className="tour-related" id="related-tours" aria-labelledby="tour-related-title">
      <div className="container-shell">
        <div className="tour-section-heading tour-section-heading-related">
          <h2 id="tour-related-title">Related Tours</h2>
          <p>Continue with more journeys selected from the same part of your travel story.</p>
        </div>
        <div className="tour-related-scroll">
          {displayTours.map((item) => {
            const slug = item.slug || String(item.id);
            const title = item.title || item.name || "";
            const image = relatedImage(item);
            const place = relatedPlace(item);
            const category = item.categories?.[0]?.title || item.categories?.[0]?.name || item.category?.name;
            const duration = formatTourDuration(item.duration);
            const summary = (item.seo?.meta_description ?? "").trim();
            const price = item.price ?? item.start_from ?? item.adult_price;
            const hasPrice = price !== null && price !== undefined && price !== "";
            const isInquiry = isTourPriceOnRequest(price, item.is_inquiry);
            const href = tourPath(slug, locale);
            const blurredPhoto = image ? responsiveImageSource(image, 64) : undefined;
            return (
              <article
                className={`tour-related-card tour-related-card--frosted ${image ? "has-image" : ""}`.trim()}
                key={item.id || item.slug}
                data-tour-card-photo={blurredPhoto}
              >
                <TourWishlistButtonView
                  tour={{ id: item.id, title: item.title, wishlisted_exists: item.wishlisted_exists }}
                  locale={locale}
                  labels={{ addToWishlist: copy.addToWishlist, removeFromWishlist: copy.removeFromWishlist }}
                />
                <Link href={href} className="tour-card-link" aria-label={`${ctaLabel}: ${title}`}>
                  {image ? (
                    <div className="tour-related-media">
                      <Image src={image} alt="" fill sizes="(max-width: 768px) 85vw, (max-width: 1200px) 45vw, 30vw" />
                    </div>
                  ) : null}
                  <div className="tour-related-content">
                    <div className="tour-related-copy">
                      <div className="tour-related-header">
                        <h3>{title}</h3>
                      </div>
                      {summary ? <p className="tour-related-summary">{summary}</p> : null}
                      {place || category ? (
                        <div className="tour-card-meta">
                          {place ? <span>{place}</span> : null}
                          {category ? <span>{category}</span> : null}
                        </div>
                      ) : null}
                    </div>
                    <div className="tour-related-footer">
                      <div className="tour-related-meta">
                        {isInquiry || hasPrice ? (
                          <div className="tour-related-price-box">
                            {isInquiry ? null : <span className="tour-related-price-label">From</span>}
                            <strong className="tour-related-price-val">{isInquiry ? onRequest : <PriceText amount={price} />}</strong>
                          </div>
                        ) : null}
                        {duration ? <span className="tour-related-duration">{duration}</span> : null}
                      </div>
                      <TourCardCta label={ctaLabel} />
                    </div>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
