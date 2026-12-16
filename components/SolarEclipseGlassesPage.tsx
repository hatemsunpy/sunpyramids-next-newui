import {
  AlertTriangle,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  Eye,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { HomeNeedHelpForm } from "@/components/HomeNeedHelpForm";
import ResponsiveImage from "@/components/ResponsiveImage";
import { SolarEclipseEyewearShowcase } from "@/components/SolarEclipseEyewearShowcase";
import { SolarEclipseOrderForm } from "@/components/SolarEclipseOrderForm";
import { TourCard } from "@/components/TourCard";
import {
  type EclipsePhaseKey,
  solarEclipseGlassesCopy,
} from "@/components/solar-eclipse-glasses-copy";
import { homeCopy } from "@/lib/home-copy";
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
          <circle cx="28" cy="32" r="14" fill="#f7951d" />
          <circle cx="39" cy="32" r="13" fill="#0d1b36" />
        </>
      )}
      {phase === "crescent" && (
        <>
          <circle cx="32" cy="32" r="14" fill="#f7951d" />
          <circle cx="36" cy="32" r="13.5" fill="#0d1b36" />
        </>
      )}
      {phase === "totality" && (
        <>
          <circle cx="32" cy="32" r="21" fill="url(#coronaGlow)" opacity="0.7" />
          <circle cx="32" cy="32" r="13" fill="#091324" stroke="#f7951d" strokeWidth="1.8" />
          <defs>
            <radialGradient id="coronaGlow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="45%" stopColor="#f7951d" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#f7951d" stopOpacity="0" />
            </radialGradient>
          </defs>
        </>
      )}
      {phase === "diamond-ring" && (
        <>
          <circle cx="32" cy="32" r="14" stroke="#f7951d" strokeOpacity="0.6" strokeWidth="2" />
          <circle cx="32" cy="32" r="13" fill="#091324" />
          <circle cx="44" cy="24" r="4" fill="#fff6d6" />
          <circle cx="44" cy="24" r="7" fill="#f7951d" fillOpacity="0.45" />
        </>
      )}
      {phase === "fourth-contact" && (
        <>
          <circle cx="36" cy="32" r="14" fill="#f7951d" />
          <circle cx="25" cy="32" r="13" fill="#0d1b36" />
        </>
      )}
    </svg>
  );
}

export function SolarEclipseGlassesPage({
  page,
  event,
  tours,
  faqs = [],
  locale,
}: {
  page: ApiPage | null;
  event: ApiPage | null;
  tours: Tour[];
  faqs?: ApiPage[];
  locale: Locale;
}) {
  const copy = solarEclipseGlassesCopy[locale] ?? solarEclipseGlassesCopy.en;
  const ui = uiCopy(locale);
  const home = homeCopy(locale);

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

  const visibleFaqs = faqs.flatMap((faq) => {
    const question =
      (typeof faq.question === "string" && faq.question.trim()) ||
      (typeof faq.title === "string" && faq.title.trim()) ||
      "";
    const answerRaw =
      (typeof faq.answer === "string" && faq.answer.trim()) ||
      (typeof faq.description === "string" && faq.description.trim()) ||
      "";
    const answerHtml = answerRaw ? sanitizeHtml(answerRaw) : "";
    if (!question && !answerHtml) return [];
    return [{ id: faq.id ?? question, question: question || "Question", answerHtml }];
  });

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
          <div className={styles.heroTopBlock}>
            <nav className={styles.breadcrumb} aria-label={ui.home}>
              <Link href={withLocale("/", locale)}>{ui.home}</Link>
              <ChevronRight size={14} aria-hidden="true" />
              <Link href={withLocale("/events", locale)}>{ui.events}</Link>
              <ChevronRight size={14} aria-hidden="true" />
              <span aria-current="page">{title}</span>
            </nav>
            <p className={styles.eyebrow}>{copy.heroEyebrow}</p>
            <h1>{title}</h1>
          </div>

          <div className={styles.heroBottomBlock}>
            <p className={styles.lead}>{lead}</p>
            <p className={styles.heroPriceBadge}>
              <strong>{copy.heroPrice}</strong>
              <span>{copy.heroPriceNote}</span>
            </p>
            <div className={styles.heroActions}>
              <a
                href={siteContact.whatsapp.contactUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.primaryCta}
              >
                {copy.primaryCta}
              </a>
              <Link href={withLocale("/trips?title=eclipse", locale)} className={styles.secondaryCta}>
                {copy.secondaryCta}
              </Link>
              <a href="#order-eclipse-glasses" className={styles.heroReserveLink}>
                <span>{copy.reserveFormCta}</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </header>

      <dl className={styles.factsBar}>
        {copy.heroFacts.map((fact) => (
          <div key={fact.label} className={styles.fact}>
            <dt>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </dl>

      <div className={styles.mainLayout}>
        <div className={styles.mainColumn}>
          {contentHtml && (
            <section className={styles.columnSection} aria-labelledby="eclipse-cms-heading">
              <h2 id="eclipse-cms-heading" className={styles.sectionTitle}>
                {copy.cmsTitle}
              </h2>
              <article
                className={`${styles.editorialProse} editorial-prose`}
                dangerouslySetInnerHTML={{ __html: contentHtml }}
              />
            </section>
          )}

          {gallery.length > 0 && (
            <section className={styles.columnSection} aria-labelledby="eclipse-gallery-heading">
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
            </section>
          )}

          <SolarEclipseEyewearShowcase
            eyebrow={copy.showcaseEyebrow}
            title={copy.showcaseTitle}
            intro={copy.showcaseIntro}
            modes={copy.showcaseModes}
            flatlayCaption={copy.flatlayCaption}
            finishesTitle={copy.finishesTitle}
            finishes={copy.finishes}
            inBoxTitle={copy.inBoxTitle}
            inBoxItems={copy.inBoxItems}
          />

          <section className={styles.columnSection} aria-labelledby="eclipse-proof-heading">
            <header className={styles.sectionHeading}>
              <h2 id="eclipse-proof-heading" className={styles.sectionTitle}>
                {copy.proofTitle}
              </h2>
              <p className={styles.sectionIntro}>{copy.proofIntro}</p>
            </header>
            <div className={styles.proofGrid}>
              {copy.proofStats.map((stat) => (
                <article key={stat.value} className={styles.proofCard}>
                  <strong>{stat.value}</strong>
                  <p>{stat.detail}</p>
                </article>
              ))}
            </div>
            <div className={styles.orlabCard}>
              <div className={styles.orlabIcon}>
                <ShieldCheck size={20} aria-hidden="true" />
              </div>
              <div className={styles.orlabBody}>
                <p>{copy.orlabNote}</p>
                <p className={styles.partnerLine}>{copy.partnerLine}</p>
              </div>
            </div>
          </section>

          <section className={styles.columnSection} aria-labelledby="eclipse-specs-heading">
            <header className={styles.sectionHeading}>
              <h2 id="eclipse-specs-heading" className={styles.sectionTitle}>
                {copy.specsTitle}
              </h2>
            </header>
            <div className={styles.specsTableWrap}>
              <table className={styles.specsTable}>
                <tbody>
                  {copy.specsRows.map((row) => (
                    <tr key={row.label}>
                      <th scope="row">{row.label}</th>
                      <td>{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className={styles.columnSection} aria-labelledby="eclipse-phases-heading">
            <header className={styles.sectionHeading}>
              <h2 id="eclipse-phases-heading" className={styles.sectionTitle}>
                {copy.phasesTitle}
              </h2>
              <p className={styles.sectionIntro}>{copy.phasesIntro}</p>
            </header>

            <div className={styles.timingCard}>
              <h3 className={styles.timingHeading}>{copy.timingTitle}</h3>
              <dl className={styles.timingGrid}>
                {copy.timingMilestones.map((item) => (
                  <div
                    key={item.label}
                    className={`${styles.timingCell}${item.isPeak ? ` ${styles.timingCellPeak}` : ""}`}
                  >
                    <dt>{item.label}</dt>
                    <dd>{item.time}</dd>
                  </div>
                ))}
              </dl>
              <div className={styles.timingTotal}>
                <Clock size={16} aria-hidden="true" />
                <span className={styles.timingTotalLabel}>{copy.timingTotalLabel}:</span>
                <strong className={styles.timingTotalValue}>{copy.timingTotalValue}</strong>
              </div>
            </div>

            <Link
              href={withLocale("/tour/egypt-solar-legacy-an-8-day-total-eclipse-journey", locale)}
              className={styles.journeyBanner}
            >
              <div className={styles.journeyBannerCopy}>
                <strong>{copy.journeyCardTitle}</strong>
                <span>{copy.journeyCardSubtitle}</span>
              </div>
              <span className={styles.journeyBannerCta}>
                <span>{copy.journeyCardCta}</span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </span>
            </Link>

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
          </section>

          <section className={styles.columnSection} aria-labelledby="eclipse-safe-heading">
            <div className={styles.safeUnsafe}>
              <h2 id="eclipse-safe-heading" className={styles.sectionTitle}>
                {copy.safeTitle}
              </h2>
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
          </section>

          <section className={styles.columnSection} aria-labelledby="eclipse-regions-heading">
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
          </section>

          <section className={styles.columnSection} aria-labelledby="eclipse-how-order-heading">
            <header className={styles.sectionHeading}>
              <h2 id="eclipse-how-order-heading" className={styles.sectionTitle}>
                {copy.howToOrderTitle}
              </h2>
              <p className={styles.sectionIntro}>{copy.howToOrderIntro}</p>
            </header>
            <ol className={styles.howStepsGrid}>
              {copy.howToOrderSteps.map((step, index) => (
                <li key={step.title} className={styles.howStepCard}>
                  <span className={styles.stepBadge} aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.detail}</p>
                </li>
              ))}
            </ol>
            <p className={styles.deadlineBanner}>{copy.preOrderDeadline}</p>
            <div className={styles.nonBookedBox}>
              <h3>{copy.nonBookedTitle}</h3>
              <p>{copy.nonBookedDetail}</p>
            </div>
          </section>
        </div>

        <aside id="order-eclipse-glasses" className={styles.stickySidebar} aria-label={copy.orderFormTitle}>
          <SolarEclipseOrderForm locale={locale} />
        </aside>
      </div>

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
              <div className={`${styles.toursGrid} discovery-full-grid`}>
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

      {visibleFaqs.length > 0 && (
        <section className={styles.section} aria-labelledby="eclipse-faq-heading">
          <div className={styles.container}>
            <div className={styles.sectionHeaderRow}>
              <h2 id="eclipse-faq-heading" className={styles.sectionTitle}>
                {copy.faqTitle}
              </h2>
              <Link href={withLocale("/faqs", locale)} className={styles.textActionLink}>
                {home.seeMore} <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
            <div className={styles.faqList}>
              {visibleFaqs.map((faq) => (
                <details key={faq.id} className={styles.faqItem}>
                  <summary>
                    <span>{faq.question}</span>
                    <ChevronDown size={18} className={styles.faqChevron} aria-hidden="true" />
                  </summary>
                  {faq.answerHtml && (
                    <div
                      className={styles.faqAnswer}
                      dangerouslySetInnerHTML={{ __html: faq.answerHtml }}
                    />
                  )}
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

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
              className={`${styles.inquiryActionCard} ${styles.inquiryActionWhatsapp}`}
            >
              <span className={styles.inquiryActionIcon} aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                  <path d="M20.52 3.48A11.93 11.93 0 0 0 12.06 0C5.46 0 .09 5.37.09 11.97c0 2.11.55 4.17 1.6 5.99L0 24l6.2-1.63a11.9 11.9 0 0 0 5.86 1.52h.01c6.6 0 11.97-5.37 11.97-11.97 0-3.2-1.25-6.2-3.52-8.44zM12.07 21.88h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.74.98 1-3.65-.24-.38a9.88 9.88 0 0 1-1.52-5.27c0-5.46 4.45-9.91 9.92-9.91 2.65 0 5.14 1.03 7.01 2.9 1.87 1.88 2.9 4.37 2.9 7.02 0 5.46-4.45 9.9-9.92 9.9zm5.43-7.42c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15-.2.3-.78.97-.95 1.17-.18.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.18-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.68-1.64-.93-2.25-.25-.6-.5-.52-.68-.53l-.58-.01c-.2 0-.53.08-.8.38-.28.3-1.05 1.03-1.05 2.51 0 1.48 1.08 2.91 1.23 3.11.15.2 2.13 3.25 5.15 4.56.72.31 1.28.5 1.72.64.72.23 1.38.2 1.9.12.58-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.18-1.42-.08-.13-.28-.2-.58-.35z" />
                </svg>
              </span>
              <span className={styles.inquiryActionLabel}>{ui.whatsappNow}</span>
              <ArrowUpRight size={18} className={styles.inquiryActionArrow} aria-hidden="true" />
            </a>
            <Link
              href={withLocale("/make-your-trip", locale)}
              className={`${styles.inquiryActionCard} ${styles.inquiryActionTrip}`}
            >
              <span className={styles.inquiryActionIcon} aria-hidden="true">
                <Compass size={20} />
              </span>
              <span className={styles.inquiryActionLabel}>{ui.makeTrip}</span>
              <ArrowUpRight size={18} className={styles.inquiryActionArrow} aria-hidden="true" />
            </Link>
            <Link
              href={withLocale("/contact-us", locale)}
              className={`${styles.inquiryActionCard} ${styles.inquiryActionContact}`}
            >
              <span className={styles.inquiryActionIcon} aria-hidden="true">
                <Mail size={20} />
              </span>
              <span className={styles.inquiryActionLabel}>{ui.contact}</span>
              <ArrowUpRight size={18} className={styles.inquiryActionArrow} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className={styles.safetyFooterSection} aria-labelledby="eclipse-safety-footer-heading">
        <div className={styles.container}>
          <div className={styles.safetyNoticeCard} role="note">
            <span className={styles.safetyNoticeIcon} aria-hidden="true">
              <AlertTriangle size={20} />
            </span>
            <div>
              <h2 id="eclipse-safety-footer-heading">{copy.safetyFooterTitle}</h2>
              <p>{copy.safetyFooterLine}</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
