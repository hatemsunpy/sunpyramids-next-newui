"use client";

import { FormEvent, useEffect, useId, useMemo, useState } from "react";
import { Plane, Send } from "lucide-react";
import { useProgressRouter as useRouter } from "@/components/useProgressRouter";
import { FlowbiteDatepicker } from "@/components/FlowbiteDatepicker";
import {
  PhoneCountryInput,
  phoneCountryCopy,
  type PhoneCountry,
  type PhoneCountryLoadState,
} from "@/components/PhoneCountryInput";
import { SearchSelectDropdown } from "@/components/SearchSelectDropdown";
import { apiGet, apiPost, getCookie } from "@/lib/client-api";
import { generateRecaptchaToken } from "@/lib/recaptcha";
import { withLocale } from "@/lib/locales";
import { blogJourneyCopy } from "@/lib/blog-copy";
import { bookingCopy } from "@/lib/booking-copy";
import { uiCopy } from "@/lib/ui-copy";
import { toast } from "@/lib/toast";
import { emitGenerateLead } from "@/lib/analytics/datalayer";
import {
  SENSITIVE_HANDOFF_KEYS,
  boundedHandoffText,
  saveSensitiveHandoff,
} from "@/lib/analytics/sensitive-session";
import type { ApiPage, Locale } from "@/types/api";

function localTodayIso() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function BlogJourneyForm({
  locale = "en",
  destinations = [],
}: {
  locale?: Locale;
  destinations?: ApiPage[];
}) {
  const router = useRouter();
  const idPrefix = useId();
  const copy = uiCopy(locale);
  const journeyCopy = blogJourneyCopy(locale);
  const travelerLabels = bookingCopy(locale);

  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [nationality, setNationality] = useState("");
  const [destination, setDestination] = useState("");

  const [countryResponse, setCountryResponse] = useState<{
    locale: Locale;
    countries: PhoneCountry[];
    loadState: PhoneCountryLoadState;
  }>({ locale, countries: [], loadState: "loading" });

  const countries = useMemo(
    () => (countryResponse.locale === locale ? countryResponse.countries : []),
    [countryResponse, locale],
  );
  const countryLoadState =
    countryResponse.locale === locale ? countryResponse.loadState : "loading";

  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;
    apiGet<{ data?: PhoneCountry[] }>("countries", locale, false)
      .then((response) => {
        if (!active) return;
        const loaded = Array.isArray(response.data) ? response.data : [];
        setCountryResponse({
          locale,
          countries: loaded,
          loadState: loaded.some((country) => country.name && country.phone_code)
            ? "ready"
            : "error",
        });
      })
      .catch(() => {
        if (!active) return;
        setCountryResponse({ locale, countries: [], loadState: "error" });
      });
    return () => {
      active = false;
    };
  }, [locale]);

  const destinationOptions = useMemo(
    () =>
      destinations
        .filter((item) => item.slug || item.id)
        .map((item) => ({
          value: String(item.slug || item.id),
          label: String(item.title || item.name || item.slug),
        })),
    [destinations],
  );

  const nationalityOptions = useMemo(
    () =>
      countries
        .filter((country) => country.name)
        .map((country) => ({
          value: String(country.name),
          label: String(country.name),
        })),
    [countries],
  );

  const today = useMemo(() => localTodayIso(), []);

  function handleStartDateChange(nextStart: string) {
    setStartDate(nextStart);
    if (endDate && nextStart && nextStart > endDate) {
      setEndDate("");
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    if (!formElement.reportValidity()) return;

    if (countryLoadState !== "ready") {
      setStatus("error");
      setErrorMessage(copy.countryCodesUnavailable || copy.messageError);
      return;
    }

    if (!startDate || !endDate) {
      setStatus("error");
      setErrorMessage(journeyCopy.datesRequired);
      return;
    }

    if (endDate < startDate) {
      setStatus("error");
      setErrorMessage(journeyCopy.endDateBeforeStart);
      return;
    }

    setStatus("loading");
    setErrorMessage("");

    const form = new FormData(formElement);
    const fullName = String(form.get("fullName") || "").trim();
    const [firstName = "", ...lastNameParts] = fullName.split(/\s+/).filter(Boolean);
    const body: Record<string, unknown> = {
      destination:
        String(form.get("destination") || destination || "egypt").trim() || "egypt",
      type: "exact_time",
      name: fullName,
      first_name: firstName || fullName,
      last_name: lastNameParts.join(" ") || "none",
      phone_number: String(form.get("phone") || ""),
      email: String(form.get("email") || "").trim(),
      adults: Number(form.get("adults") || adults),
      children: Number(form.get("children") || children),
      infants: Number(form.get("infants") || infants),
      nationality: String(form.get("nationality") || nationality || ""),
      min_person_budget: 1000,
      max_person_budget: 3000,
      flight_offer: false,
      additional_notes: String(form.get("note") || "").trim(),
      start_date: startDate,
      end_date: endDate,
    };

    try {
      const token = await generateRecaptchaToken("submit");
      if (token) body.recaptcha_token = token;

      const res = await apiPost<{ status?: boolean; message?: string }>(
        "custom/trips",
        body,
        locale,
        !!getCookie("sunpyramids-token"),
      );
      if (res.status === false) throw new Error(res.message || copy.messageError);
      emitGenerateLead("custom_trip");
      saveSensitiveHandoff(SENSITIVE_HANDOFF_KEYS.thankfulName, {
        text: boundedHandoffText(fullName),
      });
      router.push(withLocale("/thankful", locale));
    } catch (error) {
      const message = error instanceof Error && error.message ? error.message : copy.messageError;
      setStatus("error");
      setErrorMessage(message);
      toast.error(message);
    }
  }

  return (
    <aside className="blog-journey-card" aria-labelledby={`${idPrefix}-title`}>
      <h2 id={`${idPrefix}-title`} className="blog-journey-title">
        <span>{journeyCopy.heading}</span>
        <Plane size={18} aria-hidden="true" />
      </h2>

      <form
        className="blog-journey-form"
        onSubmit={submit}
        aria-busy={status === "loading"}
      >
        <div className="blog-journey-row-2">
          <div className="blog-journey-field">
            <input
              id={`${idPrefix}-name`}
              name="fullName"
              placeholder={journeyCopy.name}
              aria-label={journeyCopy.name}
              autoComplete="name"
              required
            />
          </div>
          <div className="blog-journey-field">
            <input
              id={`${idPrefix}-email`}
              name="email"
              type="email"
              placeholder={journeyCopy.email}
              aria-label={journeyCopy.email}
              autoComplete="email"
              required
            />
          </div>
        </div>

        <div className="blog-journey-row-2">
          <div className="blog-journey-field">
            <label htmlFor={`${idPrefix}-nationality`} className="sr-only">
              {journeyCopy.nationality}
            </label>
            <SearchSelectDropdown
              id={`${idPrefix}-nationality`}
              name="nationality"
              value={nationality}
              onChange={setNationality}
              placeholder={journeyCopy.nationality}
              options={nationalityOptions}
              required
              disabled={countryLoadState !== "ready"}
              variant="boxed"
              iconType="none"
              searchable
              menuTitle={copy.nationality}
            />
          </div>
          <div className="blog-journey-field">
            <label htmlFor={`${idPrefix}-destination`} className="sr-only">
              {journeyCopy.destination}
            </label>
            <SearchSelectDropdown
              id={`${idPrefix}-destination`}
              name="destination"
              value={destination}
              onChange={setDestination}
              placeholder={journeyCopy.destination}
              options={destinationOptions}
              disabled={destinationOptions.length === 0}
              variant="boxed"
              iconType="none"
              searchable={destinationOptions.length > 8}
              menuTitle={journeyCopy.destination}
            />
          </div>
        </div>

        <div className="blog-journey-phone">
          <label htmlFor={`${idPrefix}-phone`} className="sr-only">
            {copy.phone}
          </label>
          <PhoneCountryInput
            id={`${idPrefix}-phone`}
            name="phone"
            countries={countries}
            loadState={countryLoadState}
            copy={phoneCountryCopy(copy)}
            required
          />
        </div>

        <div className="blog-journey-row-2 blog-journey-dates">
          <div className="blog-journey-date-start">
            <label htmlFor={`${idPrefix}-from`} className="sr-only">
              {journeyCopy.from}
            </label>
            <FlowbiteDatepicker
              id={`${idPrefix}-from`}
              name="startDate"
              locale={locale}
              placeholder={journeyCopy.from}
              value={startDate}
              onChange={handleStartDateChange}
              minDate={today}
              required
            />
          </div>
          <div className="blog-journey-date-end">
            <label htmlFor={`${idPrefix}-to`} className="sr-only">
              {journeyCopy.to}
            </label>
            <FlowbiteDatepicker
              id={`${idPrefix}-to`}
              name="endDate"
              locale={locale}
              placeholder={journeyCopy.to}
              value={endDate}
              onChange={setEndDate}
              minDate={startDate || today}
              required
            />
          </div>
        </div>

        <div className="blog-journey-travelers">
          <div className="blog-journey-counter">
            <div className="counter-label">
              <strong>{journeyCopy.adults}</strong>
              <span>{journeyCopy.adultsAge}</span>
            </div>
            <div className="counter-controls">
              <button
                type="button"
                aria-label={travelerLabels.decrease.replace(
                  "{label}",
                  copy.adults.toLocaleLowerCase(locale),
                )}
                disabled={adults <= 1}
                onClick={() => setAdults((prev) => Math.max(1, prev - 1))}
              >
                &minus;
              </button>
              <span className="counter-value" aria-live="polite">
                {adults}
              </span>
              <button
                type="button"
                aria-label={travelerLabels.increase.replace(
                  "{label}",
                  copy.adults.toLocaleLowerCase(locale),
                )}
                onClick={() => setAdults((prev) => prev + 1)}
              >
                +
              </button>
            </div>
          </div>

          <div className="blog-journey-counter">
            <div className="counter-label">
              <strong>{journeyCopy.children}</strong>
              <span>{journeyCopy.childrenAge}</span>
            </div>
            <div className="counter-controls">
              <button
                type="button"
                aria-label={travelerLabels.decrease.replace(
                  "{label}",
                  copy.children.toLocaleLowerCase(locale),
                )}
                disabled={children <= 0}
                onClick={() => setChildren((prev) => Math.max(0, prev - 1))}
              >
                &minus;
              </button>
              <span className="counter-value" aria-live="polite">
                {children}
              </span>
              <button
                type="button"
                aria-label={travelerLabels.increase.replace(
                  "{label}",
                  copy.children.toLocaleLowerCase(locale),
                )}
                onClick={() => setChildren((prev) => prev + 1)}
              >
                +
              </button>
            </div>
          </div>

          <div className="blog-journey-counter">
            <div className="counter-label">
              <strong>{journeyCopy.infants}</strong>
              <span>{journeyCopy.infantsAge}</span>
            </div>
            <div className="counter-controls">
              <button
                type="button"
                aria-label={travelerLabels.decrease.replace(
                  "{label}",
                  copy.infants.toLocaleLowerCase(locale),
                )}
                disabled={infants <= 0}
                onClick={() => setInfants((prev) => Math.max(0, prev - 1))}
              >
                &minus;
              </button>
              <span className="counter-value" aria-live="polite">
                {infants}
              </span>
              <button
                type="button"
                aria-label={travelerLabels.increase.replace(
                  "{label}",
                  copy.infants.toLocaleLowerCase(locale),
                )}
                onClick={() => setInfants((prev) => prev + 1)}
              >
                +
              </button>
            </div>
          </div>
        </div>

        <input type="hidden" name="adults" value={adults} />
        <input type="hidden" name="children" value={children} />
        <input type="hidden" name="infants" value={infants} />

        <div className="blog-journey-notes">
          <textarea
            id={`${idPrefix}-notes`}
            name="note"
            rows={3}
            placeholder={journeyCopy.notesPlaceholder}
            aria-label={journeyCopy.notesPlaceholder}
          />
        </div>

        <button
          className="blog-journey-submit"
          type="submit"
          disabled={status === "loading" || countryLoadState !== "ready"}
        >
          <span>{status === "loading" ? copy.sending : journeyCopy.submit}</span>
          {status !== "loading" && <Send size={16} aria-hidden="true" />}
        </button>

        {status === "error" && errorMessage ? (
          <p className="blog-journey-error" role="alert">
            {errorMessage}
          </p>
        ) : null}
      </form>
    </aside>
  );
}
