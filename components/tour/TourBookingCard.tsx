"use client";

import { uiCopy } from "@/lib/ui-copy";
import { bookingCopy } from "@/lib/booking-copy";
import { toast } from "@/lib/toast";
import { toastCopy } from "@/lib/toast-copy";
import { useEffect, useId, useRef, useState } from "react";
import { useProgressRouter as useRouter } from "@/components/useProgressRouter";
import { AlertCircle, ArrowRight, Bookmark, MessageCircle, Share2 } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { optionCost } from "@/lib/option-cost";
import { useCurrency } from "@/components/CurrencyProvider";
import { TourBookingAddOns } from "@/components/tour/TourAddOns";
import { useTourActions } from "@/components/tour/TourActions";
import { apiPost } from "@/lib/client-api";
import { notifyCartChanged } from "@/lib/cart-list";
import { emitAddToCart } from "@/lib/analytics/datalayer";
import { FlowbiteDatepicker } from "@/components/FlowbiteDatepicker";
import { parseLocalCalendarDate } from "@/lib/local-date";
import { isTourDateAvailable } from "@/lib/tour-availability";
import { withLocale } from "@/lib/locales";
import { whatsappInquiryUrl } from "@/lib/site-contact";
import type { Locale, Tour } from "@/types/api";
import { useOfferDateActive } from "@/components/OfferValidity";

export function matchingSeason(tour: Tour | null | undefined, dateString?: string) {
  if (!Array.isArray(tour?.seasons)) return null;
  const parsed = parseLocalCalendarDate(dateString);
  if (!parsed) return null;

  return tour!.seasons!.find((season) => {
    const availability = season?.calender_availability;
    if (!availability) return false;
    return (
      availability.day_numbers?.includes(parsed.day) &&
      availability.day_names?.includes(parsed.weekday) &&
      availability.month_names?.includes(parsed.monthName) &&
      availability.years_numbers?.includes(parsed.year)
    );
  }) ?? null;
}

export function TourBookingCard({ tour, locale, selectedOptions, onSelectedOptionsChange }: { tour: Tour | null; locale: Locale; selectedOptions: number[]; onSelectedOptionsChange: (ids: number[]) => void }) {
  const router = useRouter();
  const copy = bookingCopy(locale);
  const ui = uiCopy(locale);
  const tCopy = toastCopy(locale);
  const { format, selected } = useCurrency();
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const travelerCount = adults + children + infants;
  const travelerLabel = travelerCount === 1 ? copy.singleTraveler : copy.multipleTravelers;
  const [date, setDate] = useState("");
  const [dateError, setDateError] = useState<"required" | "unavailable" | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [mobileOpen, setMobileOpen] = useState(false);
  const dateStepRef = useRef<HTMLDivElement>(null);
  const dateInputId = useId();
  const dateErrorId = `${dateInputId}-error`;
  const dateErrorMessage = dateError === "required" ? copy.dateRequired : dateError === "unavailable" ? copy.dateUnavailable : null;
  const { actionMessage, favoriteTour, shareTour } = useTourActions(tour, locale);
  const offerIsActive = useOfferDateActive(tour?.offer_end_date);

  useEffect(() => {
    const openBookingPanel = () => {
      setMobileOpen(true);
      requestAnimationFrame(() => document.querySelector<HTMLInputElement>("#tour-booking input:not([type=hidden])")?.focus());
    };
    window.addEventListener("tour:open-booking", openBookingPanel);
    return () => window.removeEventListener("tour:open-booking", openBookingPanel);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileOpen]);

  const season = matchingSeason(tour, date);
  const source = (season ?? tour) as Tour | null | undefined;
  const groups = Array.isArray(source?.pricing_groups) ? source.pricing_groups : [];
  const group = groups.find((g) => adults >= Number(g?.from) && adults <= Number(g?.to));
  const adultRate = group ? Number(group.price) : Number(source?.adult_price ?? tour?.adult_price ?? tour?.start_from ?? tour?.price ?? 0);
  const childRate = group ? Number(group.child_price) : Number(source?.child_price ?? tour?.child_price ?? 0);
  const infantRate = Number(source?.infant_price ?? tour?.infant_price ?? 0);
  const price = adultRate;
  const offer = offerIsActive ? Number(tour?.offer || 0) : 0;
  const baseTotal = price * adults + childRate * children + infantRate * infants;
  const passengerTotal = offer ? baseTotal - baseTotal * (offer / 100) : baseTotal;
  const pricePerAdult = offer ? adultRate - adultRate * (offer / 100) : adultRate;
  const optionsTotal = (tour?.options ?? [])
    .filter((option) => option?.id != null && selectedOptions.includes(Number(option.id)))
    .reduce((sum, option) => sum + optionCost(option, adults, children), 0);
  const total = passengerTotal + optionsTotal;
  // A zero passenger price requests availability, even when add-ons have a price.
  const requiresInquiry = Boolean(tour?.is_inquiry || (tour && passengerTotal === 0));

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (requiresInquiry) return;
    if (!tour?.id) return;
    if (!date || !isTourDateAvailable(tour, date)) {
      setDateError(!date ? "required" : "unavailable");
      // Surface the field-level error only; the generic form error must not
      // render at the same time so there is a single role="alert" in the DOM.
      setStatus("idle");
      const reduceMotion =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      dateStepRef.current?.scrollIntoView?.({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "center",
      });
      document.getElementById(dateInputId)?.focus();
      return;
    }
    setDateError(null);
    setStatus("loading");
    try {
      const res = await apiPost<{ status?: boolean; message?: string; data?: unknown }>(
        "cart/tours/append",
        {
          tour_id: tour.id,
          start_date: date,
          adults,
          children,
          infants,
          options: selectedOptions,
        },
        locale,
        true,
      );
      // The cart row is one booking group, so quantity stays 1 while the
      // travelers are priced inside the total. Money converts with the same
      // selected API currency the UI formats with; body status:false and
      // failed requests never emit.
      if (res.status !== false) {
        notifyCartChanged();
        emitAddToCart([
          {
            itemId: tour.id,
            itemName: tour.title || `Tour ${tour.id}`,
            itemCategory: tour.category?.name || tour.category?.title,
            amountBase: total,
          },
        ], selected);
        toast.success(res.message || tCopy.tourAddedToCart);
      } else {
        toast.error(res.message || ui.messageError);
      }
      setStatus("success");
      router.push(withLocale("/cart", locale));
    } catch (error) {
      setStatus("error");
      toast.error(error instanceof Error && error.message ? error.message : ui.messageError);
    }
  }

  const [beforeDate, afterDate] = copy.inquiryDate.split("{date}");

  return (
    <aside className="tour-right-panel" id="tour-booking">
      <div className={`tour-booking-dialog ${mobileOpen ? "is-open" : ""}`} role={mobileOpen ? "dialog" : undefined} aria-modal={mobileOpen || undefined} aria-label={mobileOpen ? (requiresInquiry ? copy.checkTourAvailability : copy.bookThisTour) : undefined}>
        <button className="tour-booking-backdrop" type="button" onClick={() => setMobileOpen(false)} aria-label={copy.closePanel} />
        <div className={`tour-booking-card${requiresInquiry ? " tour-inquiry-card" : ""}`}>
          <button className="tour-booking-close" type="button" onClick={() => setMobileOpen(false)} aria-label={copy.closePanel}>×</button>
          {requiresInquiry ? (
            <>
              <h3 className="tour-inquiry-title">{copy.contactForAvailability}</h3>
              {date ? (
                <div className="tour-inquiry-date" role="status">
                  <p>{beforeDate}<strong>{date}</strong>{afterDate}</p>
                  <button type="button" aria-label={copy.changeInquiryDate} onClick={() => {
                    setDate("");
                    setDateError(null);
                    setStatus("idle");
                  }}>×</button>
                </div>
              ) : null}
              <ContactForm locale={locale} tourId={tour?.id} tourTitle={tour?.title} tourDate={date || undefined} />
            </>
          ) : (
            <>
              <header className="tour-booking-intro">
                <div className="tour-booking-price">
                  <div>
                    <span className="tour-booking-kicker">{copy.planDeparture}</span>
                    <span className="tour-booking-label">{copy.currentPrice}</span>
                    <strong className="tour-price-current">{format(passengerTotal)}</strong>
                    {offer ? <span className="tour-price-original">{format(baseTotal)}</span> : null}
                    <span className="tour-price-per-adult">{copy.pricePerAdult.replace("{price}", format(pricePerAdult))}</span>
                  </div>
                  <button type="button" className="tour-booking-share" onClick={shareTour}>
                    <Share2 size={16} strokeWidth={2} aria-hidden="true" />
                    {copy.share}
                  </button>
                </div>
                <p className="tour-booking-assurance">{copy.localSpecialist}</p>
              </header>

              <form className="tour-booking-form" noValidate onSubmit={submit}>
                <div ref={dateStepRef} className={`tour-booking-step${dateErrorMessage ? " is-invalid" : ""}`}>
                  <span className="tour-booking-step-number" aria-hidden="true">1</span>
                  <div className={`tour-field${dateErrorMessage ? " is-invalid" : ""}`}>
                    <label htmlFor={dateInputId} className="tour-field-label">
                      {copy.chooseDate}
                      <span className="tour-field-required" aria-hidden="true"> *</span>
                    </label>
                    <FlowbiteDatepicker
                      id={dateInputId}
                      locale={locale}
                      value={date}
                      onChange={(val) => {
                        setDate(val);
                        if (dateError) setDateError(null);
                        if (status === "error") setStatus("idle");
                      }}
                      isDateAvailable={(day) => isTourDateAvailable(tour, day)}
                      minDate={new Date().toISOString().split("T")[0]}
                      viewportPopover
                      required
                      invalid={Boolean(dateErrorMessage)}
                      describedBy={dateErrorMessage ? dateErrorId : undefined}
                    />
                    {dateErrorMessage ? (
                      <p id={dateErrorId} className="tour-field-error" role="alert">
                        <AlertCircle size={15} className="tour-error-icon" aria-hidden="true" />
                        <span>{dateErrorMessage}</span>
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="tour-booking-step">
                  <span className="tour-booking-step-number" aria-live="polite" aria-label={travelerLabel.replace("{count}", String(travelerCount))}>{travelerCount}</span>
                  <div className="tour-passengers">
                    <span className="tour-booking-label">{copy.whoIsTraveling}</span>
                    <Counter label={`${ui.adults} (12+)`} copy={copy} value={adults} onChange={setAdults} min={1} />
                    <Counter label={`${ui.children} (3 - 11)`} copy={copy} value={children} onChange={setChildren} />
                    <Counter label={`${ui.infants} (0 - 2)`} copy={copy} value={infants} onChange={setInfants} />
                  </div>
                </div>

                {tour?.options?.length ? (
                  <TourBookingAddOns options={tour.options} selected={selectedOptions} optionsTotal={optionsTotal} onChange={onSelectedOptionsChange} />
                ) : null}

                <div className="tour-booking-total">
                  <span>{copy.tripTotal}</span>
                  <strong>{format(total)}</strong>
                </div>

                <button type="submit" className="btn-primary" disabled={status === "loading"}>
                  {status === "loading" ? copy.booking : <>{copy.bookNow} <ArrowRight size={18} strokeWidth={2} aria-hidden="true" /></>}
                </button>
                {status === "error" ? (
                  <p className="tour-booking-error" role="alert">
                    <AlertCircle size={15} className="tour-error-icon" aria-hidden="true" />
                    <span>{ui.messageError}</span>
                  </p>
                ) : null}
              </form>

              <div className="tour-booking-actions" aria-label={copy.otherWays}>
                <button type="button" className="tour-booking-secondary" onClick={favoriteTour}>
                  <Bookmark size={17} strokeWidth={2} aria-hidden="true" />
                  {copy.saveForLater}
                </button>
                <a className="tour-booking-question" href={whatsappInquiryUrl(`I want to inquire about a tour (${tour?.title})`)} target="_blank" rel="noreferrer">
                  <MessageCircle size={17} strokeWidth={2} aria-hidden="true" />
                  {copy.askQuestion}
                </a>
              </div>
              {actionMessage ? <p className="tour-booking-status" role="status">{actionMessage}</p> : null}
            </>
          )}
        </div>
      </div>

      <div className="tour-mobile-booking-bar">
        <div>{requiresInquiry ? <strong>{copy.onRequest}</strong> : <><span>{copy.price}</span><strong>{format(total)}</strong></>}</div>
        <button type="button" className="btn-primary" onClick={() => setMobileOpen(true)}>
          {requiresInquiry ? copy.checkAvailability : copy.bookNow} <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}

function Counter({ label, value, onChange, copy, min = 0 }: { label: string; value: number; onChange: (value: number) => void; copy: ReturnType<typeof bookingCopy>; min?: number }) {
  return (
    <div className="tour-counter">
      <span>{label}</span>
      <div className="tour-counter-controls">
        <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={copy.decrease.replace("{label}", label)}>
          −
        </button>
        <span>{value}</span>
        <button type="button" onClick={() => onChange(value + 1)} aria-label={copy.increase.replace("{label}", label)}>
          +
        </button>
      </div>
    </div>
  );
}
