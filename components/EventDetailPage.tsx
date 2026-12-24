import Image from "@/components/ResponsiveImage";
import { CalendarCheck } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { ContactForm } from "@/components/ContactForm";
import { EventDetails, EventHeroFacts } from "@/components/EventDetails";
import { EventRelatedBlogs } from "@/components/EventRelatedBlogs";
import { OfferCountdown } from "@/components/OfferCountdown";
import { TourCard } from "@/components/TourCard";
import { TrustIndexLoader } from "@/components/TrustIndexLoader";
import { removeItinerarySeparators } from "@/lib/event-itinerary-html";
import { sanitizeHtml } from "@/lib/sanitize-html";
import { withLocale } from "@/lib/locales";
import type { ApiPage, Locale, Tour } from "@/types/api";

function nonEmptyString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function EventDetailPage({
  event,
  relatedTours,
  locale = "en",
}: {
  event: ApiPage | null;
  relatedTours: Tour[];
  locale?: Locale;
}) {
  const title = event?.title || event?.name || "Egypt Event";
  const image =
    event?.banner || event?.featured_image || event?.image || "/images/eventsHero.png";
  const eventDate = nonEmptyString(event?.date);
  const eventStatus = nonEmptyString(event?.status);
  const eventLocation = nonEmptyString(event?.location);
  const hasHeroFacts = Boolean(eventDate || eventLocation);

  return (
    <main className="event-detail-page">
      <header className="event-hero">
        <div className="editorial-container">
          <div className="event-breadcrumb-row">
            <nav className="editorial-breadcrumb" aria-label="Breadcrumb">
              <Link href={withLocale("/", locale)}>Home</Link>
              <span className="separator" aria-hidden="true">›</span>
              <Link href={withLocale("/events", locale)}>Events</Link>
              <span className="separator" aria-hidden="true">›</span>
              <span className="current" aria-current="page">{title}</span>
            </nav>
          </div>

          <div className="event-hero-header">
            {eventStatus ? (
              <p className="event-status-badge">
                <span className="event-status-dot" aria-hidden="true" />
                {eventStatus}
              </p>
            ) : null}
            <h1 className="event-hero-title" id="event-hero-title">{title}</h1>
          </div>

          {/* Unified showcase card: 100% unobstructed natural-aspect photo on top,
              Trip Desk command bar cleanly docked underneath with zero overlay. */}
          <section className="event-hero-card" aria-labelledby="event-hero-title">
            <div className="event-hero-stage">
              <Image
                src={image}
                alt={title}
                width={1440}
                height={650}
                priority
                sizes="(max-width: 768px) 100vw, (max-width: 1360px) 92vw, 1280px"
                className="event-hero-image"
              />
            </div>

            <div className="event-command-bar">
              {hasHeroFacts ? (
                <div className="event-command-facts">
                  <EventHeroFacts event={event} />
                </div>
              ) : null}

              {eventDate ? (
                <div
                  className="event-countdown"
                  role="timer"
                  aria-label={`Time remaining before ${title}`}
                >
                  <OfferCountdown endDate={eventDate} locale={locale} />
                </div>
              ) : null}

              <div className="event-command-actions">
                <a className="event-cta-primary" href="#event-booking">
                  <CalendarCheck aria-hidden="true" />
                  <span>Inquire About Event</span>
                </a>
                <a className="event-cta-secondary" href="#event-overview">
                  About the event
                </a>
              </div>
            </div>
          </section>
        </div>
      </header>

      <section className="event-main">
        <div className="editorial-container">
          <div className="event-layout">
            <article id="event-overview" className="event-overview" tabIndex={-1}>
              <h2 className="event-overview-head">About the event</h2>
              <div
                className="editorial-prose"
                dangerouslySetInnerHTML={{
                  __html: removeItinerarySeparators(sanitizeHtml(event?.description || event?.content)),
                }}
              />
            </article>

            <aside className="event-rail">
              <div className="event-rail-inner">
                <EventDetails event={event} />
                <div id="event-booking" className="event-booking-card" tabIndex={-1}>
                  <div className="event-booking-head">
                    <span className="event-booking-icon" aria-hidden="true">
                      <CalendarCheck />
                    </span>
                    <h3>Book Your Ticket</h3>
                  </div>
                  <ContactForm locale={locale} submitLabel="Inquire About Event" showLabels />
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {relatedTours.length > 0 && (
        <section className="editorial-related-section event-related-tours-section">
          <div className="editorial-container">
            <div className="section-header">
              <h2>Related Tours & Experiences</h2>
              <Link className="see-more" href={withLocale("/trips", locale)}>
                View all tours <span aria-hidden="true">→</span>
              </Link>
            </div>
            <div className="discovery-grid">
              {relatedTours.slice(0, 3).map((tour) => (
                <TourCard key={tour.id || tour.slug} tour={tour} locale={locale} />
              ))}
            </div>
          </div>
        </section>
      )}

      <Suspense fallback={null}>
        <EventRelatedBlogs locale={locale} />
      </Suspense>

      <section className="event-reviews-block">
        <div className="editorial-container">
          <div className="event-reviews-panel">
            <h2 className="event-reviews-heading">Clients Feedback</h2>
            <div className="event-reviews" id="event-reviews" />
          </div>
        </div>
      </section>
      <TrustIndexLoader
        containerId="event-reviews"
        script="https://cdn.trustindex.io/loader.js?1d15b034519c8049128609a4d4e"
      />
    </main>
  );
}
