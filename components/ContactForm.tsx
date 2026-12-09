"use client";

import { FormEvent, useEffect, useId, useState } from "react";
import { useProgressRouter as useRouter } from "@/components/useProgressRouter";
import { PhoneCountryInput, phoneCountryCopy, type PhoneCountry, type PhoneCountryLoadState } from "@/components/PhoneCountryInput";
import { SearchSelectDropdown } from "@/components/SearchSelectDropdown";
import { apiGet, apiPost } from "@/lib/client-api";
import { generateRecaptchaToken } from "@/lib/recaptcha";
import { RecaptchaTimeoutError, recaptchaTimeoutMessage } from "@/lib/recaptcha-timeout";
import { withLocale } from "@/lib/locales";
import { parseLocalCalendarDate } from "@/lib/local-date";
import { uiCopy } from "@/lib/ui-copy";
import { emitGenerateLead } from "@/lib/analytics/datalayer";
import { SENSITIVE_HANDOFF_KEYS, boundedHandoffText, saveSensitiveHandoff } from "@/lib/analytics/sensitive-session";
import type { Locale } from "@/types/api";

type LeadApiResponse = {
  status?: boolean;
  message?: string;
  data?: unknown;
};

export function ContactForm({
  locale = "en",
  tourId,
  tourTitle,
  tourDate,
  submitLabel,
  showLabels = false,
}: {
  locale?: Locale;
  tourId?: number;
  tourTitle?: string;
  tourDate?: string;
  submitLabel?: string;
  showLabels?: boolean;
}) {
  const router = useRouter();
  const copy = uiCopy(locale);
  const formId = useId();
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error" | "verification-timeout">("idle");
  const isTourInquiry = tourId != null;
  const [countries, setCountries] = useState<PhoneCountry[]>([]);
  const [countryLoadState, setCountryLoadState] = useState<PhoneCountryLoadState>("loading");
  const phoneId = showLabels ? `${formId}-phone` : "contact-phone";

  useEffect(() => {
    let active = true;
    apiGet<{ data?: PhoneCountry[] }>("countries", locale, false)
      .then((response) => {
        if (!active) return;
        const loaded = Array.isArray(response.data) ? response.data : [];
        setCountries(loaded);
        setCountryLoadState(loaded.length ? "ready" : "error");
      })
      .catch(() => {
        if (!active) return;
        setCountries([]);
        setCountryLoadState("error");
      });
    return () => { active = false; };
  }, [locale]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    if (!formElement.reportValidity()) return;
    if (countryLoadState !== "ready") {
      setStatus("error");
      return;
    }
    setStatus("loading");
    const form = new FormData(formElement);
    const name = String(form.get("name") || "");
    const requestedDate = isTourInquiry ? parseLocalCalendarDate(tourDate) : null;
    const inquirySubject = `contact us from Tour (${tourTitle || `Tour #${tourId}`}) ${requestedDate ? `to check availability in (${requestedDate.day}/${requestedDate.monthIndex + 1}/${requestedDate.year})` : ""}`;
    const payload: Record<string, string | null> = {
      name,
      email: String(form.get("email") || ""),
      phone: String(form.get("phone") || ""),
      country: String(form.get("country") || ""),
      subject: isTourInquiry ? inquirySubject : "contact-us",
      message: String(form.get("message") || ""),
      type: isTourInquiry ? "inquiry_contact" : "form_contact",
    };
    try {
      // The published Nuxt inquiry form sends a nullable token; other forms retain reCAPTCHA.
      const token = isTourInquiry ? null : await generateRecaptchaToken("submit");
      if (isTourInquiry || token) payload.recaptcha_token = token;
      const res = isTourInquiry
        ? await apiPost<LeadApiResponse>("contact-requests", payload, locale, true)
        : await apiPost<LeadApiResponse>("contact-requests", payload, locale);
      if (res.status === false) throw new Error(copy.messageError);
      emitGenerateLead(isTourInquiry ? "tour_inquiry" : "contact");
      setStatus("success");
      formElement.reset();
      // The thank-you greeting moves to short-lived tab-scoped session state;
      // the visitor's name no longer travels in the destination URL.
      saveSensitiveHandoff(SENSITIVE_HANDOFF_KEYS.thankfulName, { text: boundedHandoffText(name) });
      router.push(withLocale("/thankful", locale));
    } catch (error) {
      setStatus(error instanceof RecaptchaTimeoutError ? "verification-timeout" : "error");
    }
  }

  return (
    <form className={isTourInquiry ? "tour-inquiry-form" : "form-card form-grid"} onSubmit={submit} aria-busy={status === "loading"}>
      {isTourInquiry ? (
        <>
          <div className="tour-inquiry-field">
            <label htmlFor="tour-inquiry-name">{copy.fullName} <span aria-hidden="true">*</span></label>
            <input id="tour-inquiry-name" name="name" placeholder={copy.fullName} autoComplete="name" required />
          </div>
          <div className="tour-inquiry-field">
            <label htmlFor="tour-inquiry-country">{copy.nationality} <span aria-hidden="true">*</span></label>
            <SearchSelectDropdown
              id="tour-inquiry-country"
              name="country"
              defaultValue=""
              placeholder={copy.nationality}
              options={countries.filter((country) => country.name).map((country) => ({
                value: String(country.name),
                label: String(country.name),
              }))}
              required
              disabled={countryLoadState !== "ready"}
              variant="boxed"
              iconType="country"
              menuTitle={copy.nationality}
              searchable
            />
          </div>
          <div className="tour-inquiry-field">
            <label htmlFor="tour-inquiry-phone">{copy.phone} <span aria-hidden="true">*</span></label>
            <PhoneCountryInput
              id="tour-inquiry-phone"
              name="phone"
              countries={countries}
              loadState={countryLoadState}
              copy={phoneCountryCopy(copy)}
              required
            />
          </div>
          <div className="tour-inquiry-field">
            <label htmlFor="tour-inquiry-email">{copy.email} <span aria-hidden="true">*</span></label>
            <input id="tour-inquiry-email" name="email" type="email" placeholder={copy.email} autoComplete="email" required />
          </div>
          <div className="tour-inquiry-field">
            <label htmlFor="tour-inquiry-message">{copy.writeUs} <span aria-hidden="true">*</span></label>
            <textarea id="tour-inquiry-message" name="message" placeholder={copy.writeUs} rows={5} required />
          </div>
        </>
      ) : (
        <>
          <div className="form-field">
            {showLabels && <label htmlFor={`${formId}-name`}>{copy.fullName} <span aria-hidden="true">*</span></label>}
            <input id={showLabels ? `${formId}-name` : undefined} name="name" placeholder={showLabels ? undefined : copy.fullName} autoComplete="name" required />
          </div>
          <div className="form-field">
            {showLabels && <label htmlFor={`${formId}-email`}>{copy.email} <span aria-hidden="true">*</span></label>}
            <input id={showLabels ? `${formId}-email` : undefined} name="email" type="email" placeholder={showLabels ? undefined : copy.email} autoComplete="email" required />
          </div>
          <div className="form-field">
            <label htmlFor={phoneId}>{copy.phone} <span className="phone-required" aria-hidden="true">*</span></label>
            <PhoneCountryInput
              id={phoneId} countries={countries} loadState={countryLoadState}
              copy={phoneCountryCopy(copy)} required
            />
          </div>
          <div className="form-field">
            {showLabels && <label htmlFor={`${formId}-country`}>{copy.country} <span aria-hidden="true">*</span></label>}
            <input id={showLabels ? `${formId}-country` : undefined} name="country" placeholder={showLabels ? undefined : copy.country} autoComplete="country-name" required />
          </div>
          <div className="form-field">
            {showLabels && <label htmlFor={`${formId}-message`}>{copy.writeUs.trim().replace(/[.…。]+$/u, "")} <span aria-hidden="true">*</span></label>}
            <textarea id={showLabels ? `${formId}-message` : undefined} name="message" placeholder={showLabels ? undefined : copy.writeUs} rows={5} required />
          </div>
        </>
      )}
      <button className="btn-primary" type="submit" disabled={status === "loading" || countryLoadState !== "ready"}>
        {status === "loading" ? copy.sending : submitLabel || (isTourInquiry ? copy.submit : copy.sendMessage)}
      </button>
      <div aria-live="polite">
        {status === "success" ? <p style={{ color: "var(--primary)" }}>{copy.messageSuccess}</p> : null}
        {status === "error" || status === "verification-timeout" ? (
          <p style={{ color: "#dc2626" }}>{status === "verification-timeout" ? recaptchaTimeoutMessage[locale] : copy.messageError}</p>
        ) : null}
      </div>
    </form>
  );
}
