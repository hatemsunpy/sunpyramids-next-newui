import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Eye,
  MapPin,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { HomeNeedHelpForm } from "@/components/HomeNeedHelpForm";
import ResponsiveImage from "@/components/ResponsiveImage";
import { TourCard } from "@/components/TourCard";
import {
  type EclipsePhaseKey,
  solarEclipseGlassesCopy,
} from "@/components/solar-eclipse-glasses-copy";
import { withLocale } from "@/lib/locales";
import { responsiveImageSource } from "@/lib/responsive-image";
import { sanitizeHtml } from "@/lib/sanitize-html";
import { siteContact } from "@/lib/site-contact";
import { uiCopy } from "@/lib/ui-copy";
import styles from "@/styles/solar-eclipse-glasses.module.scss";
import type { ApiPage, Locale, Tour } from "@/types/api";

function normalize(value: unknown): string {
  return typeof value === "string"
    ? value.trim().toLowerCase().replace(/\s+/g, " ")
    : "";
}

function EclipsePhaseDiagram({ phase }: { phase: EclipsePhaseKey }) {
  return (
    <svg
      className={styles.phaseDiagram}
      viewBox="0 0 64 64"
      width="56"
      height="56"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="29" fill="#0d1b36" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
      {phase === "first-contact" && (
        <>
          <circle cx="30" cy="32" r="15" fill="#f7951d" />
          <circle cx="43" cy="28" r="14" fill="#0d1b36" />
        </>
      )}
      {phase === "crescent" && (
        <>
          <circle cx="30" cy="32" r="15" fill="#f7951d" />
          <circle cx="35" cy="30" r="14.5" fill="#0d1b36" />
        </>
      )}
      {phase === "totality" && (
        <>
          <circle cx="32" cy="32" r="21" stroke="#f7951d" strokeOpacity="0.35" strokeWidth="5" />
          <circle cx="32" cy="32" r="16" stroke="#f7951d" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="14.5" fill="#090f1d" />
        </>
      )}
      {phase === "diamond-ring" && (
        <>
          <circle cx="32" cy="32" r="16" stroke="#f7951d" strokeOpacity="0.85" strokeWidth="2" />
          <circle cx="32" cy="32" r="14.5" fill="#090f1d" />
          <circle cx="45" cy="23" r="4.5" fill="#ffffff" />
          <circle cx="45" cy="23" r="7" fill="#f7951d" fillOpacity="0.45" />
        </>
      )}
      {phase === "fourth-contact" && (
        <>
          <circle cx="34" cy="32" r="15" fill="#f7951d" />
          <circle cx="21" cy="36" r="14" fill="#0d1b36" />
        </>
      )}
    </svg>
  );
}

export function SolarEclipseGlassesPage({
  page,
  event,
  tours,
  locale,
}: {
  page: ApiPage | null;
  event: ApiPage | null;
  tours: Tour[];
  locale: Locale;
}) {
  const copy = solarEclipseGlassesCopy[locale] ?? solarEclipseGlassesCopy.en;
  const ui = uiCopy(locale);

  const title =
    (typeof page?.title === "string" && page.title.trim()) ||
    (typeof page?.name === "string" && page.name.trim()) ||
    copy.fallbackTitle;

  const rawShortDesc = typeof page?.short_description === "string" ? page.short_description.trim() : "";
  const lead = rawShortDesc && normalize(rawShortDesc) !== normalize(title) ? rawShortDesc : copy.heroLead;

  const banner =
    (typeof page?.banner === "string" && page.banner.trim()) ||
    (typeof event?.banner === "string" && event.banner.trim()) ||
    (typeof event?.featured_image === "string" && event.featured_image.trim()) ||
    "/images/mainBanner.webp";

  const rawMobileBanner = page?.phone_banner ?? event?.phone_banner;
  const mobileBanner = typeof rawMobileBanner === "string" ? rawMobileBanner.trim() : "";

  const rawContentHtml =
    (typeof page?.content === "string" && page.content.trim()) ||
    (typeof page?.description === "string" && page.description.trim()) ||
    "";
  const contentHtml =
    rawContentHtml && normalize(rawContentHtml.replace(/<[^>]+>/g, " ")) !== normalize(title)
      ? sanitizeHtml(rawContentHtml)
      : "";

  const gallery = Array.isArray(page?.gallery)
    ? page.gallery.filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    : [];

  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <picture className={styles.heroPicture}>
          {mobileBanner && mobileBanner !== banner && (
            <source
              media="(max-width: 640px)"
              srcSet={`${responsiveImageSource(mobileBanner, 640)} 640w, ${responsiveImageSource(mobileBanner, 828)} 828w`}
              sizes="100vw"
            />
          )}
          <ResponsiveImage src={banner} alt="" fill sizes="100vw" fetchPriority="high" loading="eager" />
        </picture>
        <div className={styles.heroScrim} aria-hidden="true" />
        <div className={styles.heroContent}>
          <nav className={styles.breadcrumb} aria-label={ui.home}>
            <Link href={withLocale("/", locale)}>{ui.home}</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <Link href={withLocale("/events", locale)}>{ui.events}</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span aria-current="page">{title}</span>
          </nav>
          <p className={styles.eyebrow}>{copy.heroEyebrow}</p>
          <h1>{title}</h1>
          <p className={styles.lead}>{lead}</p>
          <div className={styles.heroActions}>
            <Link href={withLocale("/trips?title=eclipse", locale)} className={styles.primaryCta}>
              {copy.primaryCta}
            </Link>
            <Link href={withLocale("/make-your-trip", locale)} className={styles.secondaryCta}>
              {copy.secondaryCta}
            </Link>
          </div>
        </div>
        <dl className={styles.factsBar}>
          {copy.heroFacts.map((fact) => (
            <div key={fact.label} className={styles.fact}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      {contentHtml && (
        <section className={styles.section} aria-labelledby="eclipse-cms-heading">
          <div className={styles.container}>
            <h2 id="eclipse-cms-heading" className={styles.sectionTitle}>
              {copy.cmsTitle}
            </h2>
            <article
              className={`${styles.editorialProse} editorial-prose`}
              dangerouslySetInnerHTML={{ __html: contentHtml }}
            />
          </div>
        </section>
      )}

      {gallery.length > 0 && (
        <section className={styles.section} aria-labelledby="eclipse-gallery-heading">
          <div className={styles.container}>
            <h2 id="eclipse-gallery-heading" className={styles.sectionTitle}>
              {copy.galleryTitle}
            </h2>
            <div className={styles.galleryStrip}>
              {gallery.slice(0, 6).map((img) => (
                <div key={img} className={styles.galleryItem}>
                  <ResponsiveImage src={img} alt={title} fill sizes="(max-width: 640px) 100vw, 33vw" />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className={styles.section} aria-labelledby="eclipse-phases-heading">
        <div className={styles.container}>
          <header className={styles.sectionHeading}>
            <h2 id="eclipse-phases-heading" className={styles.sectionTitle}>
              {copy.phasesTitle}
            </h2>
            <p className={styles.sectionIntro}>{copy.phasesIntro}</p>
          </header>
          <ol className={styles.phaseTimeline}>
            {copy.phases.map((phase) => (
              <li
                key={phase.phase}
                className={`${styles.phaseCard}${phase.isTotalityOff ? ` ${styles.phaseCardTotality}` : ""}`}
              >
                <div className={styles.phaseVisual}>
                  <EclipsePhaseDiagram phase={phase.phase} />
                </div>
                <div className={styles.phaseBody}>
                  <div className={styles.phaseHeader}>
                    <h3>{phase.title}</h3>
                    <span className={phase.isTotalityOff ? styles.pillOff : styles.pillOn}>
                      {phase.isTotalityOff ? (
                        <Sparkles size={14} aria-hidden="true" />
                      ) : (
                        <Eye size={14} aria-hidden="true" />
                      )}
                      <span>{phase.safety}</span>
                    </span>
                  </div>
                  <p>{phase.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="eclipse-iso-heading">
        <div className={styles.container}>
          <div className={styles.isoGrid}>
            <div className={styles.isoChecklist}>
              <h2 id="eclipse-iso-heading" className={styles.sectionTitle}>
                {copy.isoTitle}
              </h2>
              <p className={styles.isoIntro}>{copy.isoIntro}</p>
              <ol className={styles.checklist}>
                {copy.isoSteps.map((step, index) => (
                  <li key={step}>
                    <span className={styles.stepBadge} aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className={styles.stepContent}>
                      <ShieldCheck size={18} aria-hidden="true" />
                      <span>{step}</span>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className={styles.safeUnsafe}>
              <h2 className={styles.sectionTitle}>{copy.safeTitle}</h2>
              <div className={styles.compareColumns}>
                <div className={styles.safeCol}>
                  <h3>
                    <CheckCircle2 size={18} aria-hidden="true" />
                    <span>{copy.safeHeading}</span>
                  </h3>
                  <ul>
                    {copy.safeItems.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className={styles.unsafeCol}>
                  <h3>
                    <XCircle size={18} aria-hidden="true" />
                    <span>{copy.unsafeHeading}</span>
                  </h3>
                  <ul>
                    {copy.unsafeItems.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className={styles.opticsCallout} role="note">
                <div className={styles.opticsIcon}>
                  <Camera size={20} aria-hidden="true" />
                </div>
                <div>
                  <h3>
                    <AlertTriangle size={16} aria-hidden="true" />
                    <span>{copy.opticsTitle}</span>
                  </h3>
                  <p>{copy.opticsWarning}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="eclipse-regions-heading">
        <div className={styles.container}>
          <header className={styles.sectionHeading}>
            <h2 id="eclipse-regions-heading" className={styles.sectionTitle}>
              {copy.regionsTitle}
            </h2>
            <p className={styles.sectionIntro}>{copy.regionsIntro}</p>
          </header>

          <div className={styles.regionsTableWrap}>
            <table className={styles.regionsTable}>
              <thead>
                <tr>
                  <th scope="col">{copy.regionColHeader}</th>
                  <th scope="col">{copy.eclipseTypeColHeader}</th>
                  <th scope="col">{copy.glassesRuleColHeader}</th>
                </tr>
              </thead>
              <tbody>
                {copy.regions.map((region) => (
                  <tr key={region.name} className={region.isTotalityPath ? styles.regionTotalityRow : undefined}>
                    <td>
                      <span className={styles.regionName}>
                        <MapPin size={16} aria-hidden="true" />
                        <strong>{region.name}</strong>
                      </span>
                    </td>
                    <td className={styles.regionTypeCell}>{region.type}</td>
                    <td>
                      <span className={region.isTotalityPath ? styles.pillOff : styles.pillOn}>
                        {region.isTotalityPath ? (
                          <Sparkles size={14} aria-hidden="true" />
                        ) : (
                          <Eye size={14} aria-hidden="true" />
                        )}
                        <span>{region.glasses}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="eclipse-tours-heading">
        <div className={styles.container}>
          <header className={styles.sectionHeading}>
            <h2 id="eclipse-tours-heading" className={styles.sectionTitle}>
              {copy.toursTitle}
            </h2>
            <p className={styles.sectionIntro}>{copy.toursIntro}</p>
          </header>

          {tours.length > 0 ? (
            <>
              <div className="discovery-full-grid">
                {tours.map((tour) => (
                  <TourCard key={tour.id || tour.slug} tour={tour} locale={locale} />
                ))}
              </div>
              <div className={styles.toursLinks}>
                <Link href={withLocale("/trips?title=eclipse", locale)} className={styles.primaryCta}>
                  {copy.toursLink}
                </Link>
                <Link
                  href={withLocale("/event/solar-eclipse-event-in-egypt-august-2027", locale)}
                  className={styles.outlineCta}
                >
                  {copy.eventLink}
                </Link>
              </div>
            </>
          ) : (
            <div className={styles.emptyTours}>
              <p>{copy.emptyToursHint}</p>
              <div className={styles.toursLinks}>
                <Link
                  href={withLocale("/event/solar-eclipse-event-in-egypt-august-2027", locale)}
                  className={styles.primaryCta}
                >
                  {copy.eventLink}
                </Link>
                <Link href={withLocale("/make-your-trip", locale)} className={styles.outlineCta}>
                  {ui.makeTrip}
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="eclipse-faq-heading">
        <div className={styles.container}>
          <header className={styles.sectionHeading}>
            <h2 id="eclipse-faq-heading" className={styles.sectionTitle}>
              {copy.faqTitle}
            </h2>
            <p className={styles.sectionIntro}>{copy.faqIntro}</p>
          </header>
          <div className={styles.faqList}>
            {copy.faqs.map((faq) => (
              <details key={faq.q} className={styles.faqItem}>
                <summary>
                  <span>{faq.q}</span>
                  <ChevronDown size={18} className={styles.faqChevron} aria-hidden="true" />
                </summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="eclipse-inquiry-heading">
        <div className={styles.container}>
          <header className={styles.sectionHeading}>
            <h2 id="eclipse-inquiry-heading" className={styles.sectionTitle}>
              {copy.inquiryTitle}
            </h2>
            <p className={styles.sectionIntro}>{copy.inquiryIntro}</p>
          </header>
          <div className="home-help-panel-v2">
            <HomeNeedHelpForm locale={locale} />
          </div>
          <div className={styles.inquiryActions}>
            <a
              href={siteContact.whatsapp.contactUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.whatsappLink}
            >
              {ui.whatsappNow}
            </a>
            <Link href={withLocale("/make-your-trip", locale)} className={styles.textActionLink}>
              {ui.makeTrip}
            </Link>
            <Link href={withLocale("/contact-us", locale)} className={styles.textActionLink}>
              {ui.contact}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
