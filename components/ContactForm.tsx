"use client";

import { FormEvent, useEffect, useId, useState } from "react";
import { AlertCircle } from "lucide-react";
import { useProgressRouter as useRouter } from "@/components/useProgressRouter";
import { PhoneCountryInput, phoneCountryCopy, type PhoneCountry, type PhoneCountryLoadState } from "@/components/PhoneCountryInput";
import { SearchSelectDropdown } from "@/components/SearchSelectDropdown";
import { apiGet, apiPost } from "@/lib/client-api";
import { generateRecaptchaToken } from "@/lib/recaptcha";
import { RecaptchaTimeoutError, recaptchaTimeoutMessage } from "@/lib/recaptcha-timeout";
import { withLocale } from "@/lib/locales";
import { parseLocalCalendarDate } from "@/lib/local-date";
import { uiCopy } from "@/lib/ui-copy";
import { toast } from "@/lib/toast";
import {
  focusInvalidControl,
  formValidationCopy,
  interpolateFieldMessage,
  isValidEmailValue,
} from "@/lib/form-validation-copy";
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
  const validationCopy = formValidationCopy(locale);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const nameId = isTourInquiry ? "tour-inquiry-name" : `${formId}-name`;
  const emailId = isTourInquiry ? "tour-inquiry-email" : `${formId}-email`;
  const countryId = isTourInquiry ? "tour-inquiry-country" : `${formId}-country`;
  const messageId = isTourInquiry ? "tour-inquiry-message" : `${formId}-message`;

  function fieldLabel(value: string): string {
    return value.trim().replace(/[.…。]+$/u, "");
  }

  function clearError(key: string) {
    setErrors((current) => {
      if (!(key in current)) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function handleFormChange(event: FormEvent<HTMLFormElement>) {
    const target = event.target as HTMLElement | null;
    const keyById: Record<string, string> = {
      [nameId]: "name",
      [emailId]: "email",
      [phoneId]: "phone",
      [countryId]: "country",
      [messageId]: "message",
    };
    const key = target?.id ? keyById[target.id] : undefined;
    if (key) clearError(key);
  }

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
    const form = new FormData(formElement);
    const rawName = String(form.get("name") || "").trim();
    const rawEmail = String(form.get("email") || "").trim();
    const rawCountry = String(form.get("country") || "").trim();
    const rawMessage = String(form.get("message") || "").trim();
    const phoneInput = formElement.querySelector<HTMLInputElement>(`[id="${phoneId}"]`);
    const rawPhone = phoneInput ? phoneInput.value.trim() : String(form.get("phone") || "").trim();

    const nextErrors: Record<string, string> = {};
    const requireField = (key: string, value: string, label: string, select = false) => {
      if (!value) {
        nextErrors[key] = interpolateFieldMessage(
          select ? validationCopy.selectField : validationCopy.enterField,
          { field: fieldLabel(label) },
        );
      }
    };
    const checkEmail = () => {
      if (!rawEmail) {
        nextErrors.email = interpolateFieldMessage(validationCopy.enterField, { field: copy.email });
      } else if (!isValidEmailValue(rawEmail)) {
        nextErrors.email = validationCopy.invalidEmail;
      }
    };
    const checkPhone = () => {
      if (!rawPhone) {
        nextErrors.phone = interpolateFieldMessage(validationCopy.enterField, { field: copy.phone });
      } else if (phoneInput && !phoneInput.checkValidity()) {
        nextErrors.phone = copy.enterValidPhone;
      }
    };

    // Keep the first highlighted control in visual/DOM order for both layouts.
    if (isTourInquiry) {
      requireField("name", rawName, copy.fullName);
      requireField("country", rawCountry, copy.nationality, true);
      checkPhone();
      checkEmail();
      requireField("message", rawMessage, copy.writeUs);
    } else {
      requireField("name", rawName, copy.fullName);
      checkEmail();
      checkPhone();
      requireField("country", rawCountry, copy.country);
      requireField("message", rawMessage, copy.writeUs);
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const firstId = {
        name: nameId,
        email: emailId,
        phone: phoneId,
        country: countryId,
        message: messageId,
      }[Object.keys(nextErrors)[0]];
      if (firstId) focusInvalidControl(formElement, firstId);
      return;
    }
    setErrors({});
    if (countryLoadState !== "ready") {
      setStatus("error");
      return;
    }
    setStatus("loading");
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
      const isTimeout = error instanceof RecaptchaTimeoutError;
      setStatus(isTimeout ? "verification-timeout" : "error");
      toast.error(isTimeout ? recaptchaTimeoutMessage[locale] : copy.messageError);
    }
  }

  return (
    <form
      className={isTourInquiry ? "tour-inquiry-form" : "form-card form-grid"}
      onSubmit={submit}
      onChange={handleFormChange}
      noValidate
      aria-busy={status === "loading"}
    >
      {isTourInquiry ? (
        <>
          <div className={`tour-inquiry-field${errors.name ? " is-invalid" : ""}`}>
            <label htmlFor="tour-inquiry-name">{copy.fullName} <span aria-hidden="true">*</span></label>
            <input
              id="tour-inquiry-name"
              name="name"
              placeholder={copy.fullName}
              autoComplete="name"
              required
              aria-invalid={Boolean(errors.name) || undefined}
              aria-describedby={errors.name ? "tour-inquiry-name-error" : undefined}
              onChange={() => clearError("name")}
            />
            {errors.name ? (
              <p id="tour-inquiry-name-error" className="field-inline-error" role="alert">
                <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                <span>{errors.name}</span>
              </p>
            ) : null}
          </div>
          <div className={`tour-inquiry-field${errors.country ? " is-invalid" : ""}`}>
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
              invalid={Boolean(errors.country)}
              describedBy={errors.country ? "tour-inquiry-country-error" : undefined}
              onChange={() => clearError("country")}
            />
            {errors.country ? (
              <p id="tour-inquiry-country-error" className="field-inline-error" role="alert">
                <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                <span>{errors.country}</span>
              </p>
            ) : null}
          </div>
          <div className={`tour-inquiry-field${errors.phone ? " is-invalid" : ""}`}>
            <label htmlFor="tour-inquiry-phone">{copy.phone} <span aria-hidden="true">*</span></label>
            <PhoneCountryInput
              id="tour-inquiry-phone"
              name="phone"
              countries={countries}
              loadState={countryLoadState}
              copy={phoneCountryCopy(copy)}
              required
              invalid={Boolean(errors.phone)}
              describedBy={errors.phone ? "tour-inquiry-phone-error" : undefined}
            />
            {errors.phone ? (
              <p id="tour-inquiry-phone-error" className="field-inline-error" role="alert">
                <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                <span>{errors.phone}</span>
              </p>
            ) : null}
          </div>
          <div className={`tour-inquiry-field${errors.email ? " is-invalid" : ""}`}>
            <label htmlFor="tour-inquiry-email">{copy.email} <span aria-hidden="true">*</span></label>
            <input
              id="tour-inquiry-email"
              name="email"
              type="email"
              placeholder={copy.email}
              autoComplete="email"
              required
              aria-invalid={Boolean(errors.email) || undefined}
              aria-describedby={errors.email ? "tour-inquiry-email-error" : undefined}
              onChange={() => clearError("email")}
            />
            {errors.email ? (
              <p id="tour-inquiry-email-error" className="field-inline-error" role="alert">
                <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                <span>{errors.email}</span>
              </p>
            ) : null}
          </div>
          <div className={`tour-inquiry-field${errors.message ? " is-invalid" : ""}`}>
            <label htmlFor="tour-inquiry-message">{copy.writeUs} <span aria-hidden="true">*</span></label>
            <textarea
              id="tour-inquiry-message"
              name="message"
              placeholder={copy.writeUs}
              rows={5}
              required
              aria-invalid={Boolean(errors.message) || undefined}
              aria-describedby={errors.message ? "tour-inquiry-message-error" : undefined}
              onChange={() => clearError("message")}
            />
            {errors.message ? (
              <p id="tour-inquiry-message-error" className="field-inline-error" role="alert">
                <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                <span>{errors.message}</span>
              </p>
            ) : null}
          </div>
        </>
      ) : (
        <>
          <div className={`form-field${errors.name ? " is-invalid" : ""}`}>
            {showLabels && <label htmlFor={nameId}>{copy.fullName} <span aria-hidden="true">*</span></label>}
            <input
              id={nameId}
              name="name"
              placeholder={showLabels ? undefined : copy.fullName}
              autoComplete="name"
              required
              aria-invalid={Boolean(errors.name) || undefined}
              aria-describedby={errors.name ? `${nameId}-error` : undefined}
              onChange={() => clearError("name")}
            />
            {errors.name ? (
              <p id={`${nameId}-error`} className="field-inline-error" role="alert">
                <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                <span>{errors.name}</span>
              </p>
            ) : null}
          </div>
          <div className={`form-field${errors.email ? " is-invalid" : ""}`}>
            {showLabels && <label htmlFor={emailId}>{copy.email} <span aria-hidden="true">*</span></label>}
            <input
              id={emailId}
              name="email"
              type="email"
              placeholder={showLabels ? undefined : copy.email}
              autoComplete="email"
              required
              aria-invalid={Boolean(errors.email) || undefined}
              aria-describedby={errors.email ? `${emailId}-error` : undefined}
              onChange={() => clearError("email")}
            />
            {errors.email ? (
              <p id={`${emailId}-error`} className="field-inline-error" role="alert">
                <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                <span>{errors.email}</span>
              </p>
            ) : null}
          </div>
          <div className={`form-field${errors.phone ? " is-invalid" : ""}`}>
            <label htmlFor={phoneId}>{copy.phone} <span className="phone-required" aria-hidden="true">*</span></label>
            <PhoneCountryInput
              id={phoneId} countries={countries} loadState={countryLoadState}
              copy={phoneCountryCopy(copy)} required
              invalid={Boolean(errors.phone)}
              describedBy={errors.phone ? `${phoneId}-error` : undefined}
            />
            {errors.phone ? (
              <p id={`${phoneId}-error`} className="field-inline-error" role="alert">
                <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                <span>{errors.phone}</span>
              </p>
            ) : null}
          </div>
          <div className={`form-field${errors.country ? " is-invalid" : ""}`}>
            {showLabels && <label htmlFor={countryId}>{copy.country} <span aria-hidden="true">*</span></label>}
            <input
              id={countryId}
              name="country"
              placeholder={showLabels ? undefined : copy.country}
              autoComplete="country-name"
              required
              aria-invalid={Boolean(errors.country) || undefined}
              aria-describedby={errors.country ? `${countryId}-error` : undefined}
              onChange={() => clearError("country")}
            />
            {errors.country ? (
              <p id={`${countryId}-error`} className="field-inline-error" role="alert">
                <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                <span>{errors.country}</span>
              </p>
            ) : null}
          </div>
          <div className={`form-field${errors.message ? " is-invalid" : ""}`}>
            {showLabels && <label htmlFor={messageId}>{fieldLabel(copy.writeUs)} <span aria-hidden="true">*</span></label>}
            <textarea
              id={messageId}
              name="message"
              placeholder={showLabels ? undefined : copy.writeUs}
              rows={5}
              required
              aria-invalid={Boolean(errors.message) || undefined}
              aria-describedby={errors.message ? `${messageId}-error` : undefined}
              onChange={() => clearError("message")}
            />
            {errors.message ? (
              <p id={`${messageId}-error`} className="field-inline-error" role="alert">
                <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                <span>{errors.message}</span>
              </p>
            ) : null}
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
