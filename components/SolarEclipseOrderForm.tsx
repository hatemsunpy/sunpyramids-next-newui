"use client";

import { FormEvent, useEffect, useId, useState } from "react";
import { AlertCircle, ShieldCheck } from "lucide-react";
import { useProgressRouter as useRouter } from "@/components/useProgressRouter";
import {
  PhoneCountryInput,
  phoneCountryCopy,
  type PhoneCountry,
  type PhoneCountryLoadState,
} from "@/components/PhoneCountryInput";
import { SearchSelectDropdown } from "@/components/SearchSelectDropdown";
import {
  ECLIPSE_FINISH_EVENT,
  type EclipseFinishEventDetail,
} from "@/components/SolarEclipseEyewearShowcase";
import {
  type EclipseFinishKey,
  solarEclipseGlassesCopy,
} from "@/components/solar-eclipse-glasses-copy";
import { apiGet, apiPost } from "@/lib/client-api";
import { emitGenerateLead } from "@/lib/analytics/datalayer";
import {
  SENSITIVE_HANDOFF_KEYS,
  boundedHandoffText,
  saveSensitiveHandoff,
} from "@/lib/analytics/sensitive-session";
import {
  focusInvalidControl,
  formValidationCopy,
  interpolateFieldMessage,
  isValidEmailValue,
} from "@/lib/form-validation-copy";
import { withLocale } from "@/lib/locales";
import { generateRecaptchaToken } from "@/lib/recaptcha";
import { RecaptchaTimeoutError, recaptchaTimeoutMessage } from "@/lib/recaptcha-timeout";
import { siteContact } from "@/lib/site-contact";
import { toast } from "@/lib/toast";
import { uiCopy } from "@/lib/ui-copy";
import styles from "@/styles/solar-eclipse-glasses.module.scss";
import type { Locale } from "@/types/api";

type LeadApiResponse = {
  status?: boolean;
  message?: string;
  data?: unknown;
};

const UNIT_PRICE_USD = 230;
const QUANTITY_OPTIONS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10+"] as const;
const SECONDARY_WHATSAPP_URL = "https://wa.me/201095888835";
const SECONDARY_WHATSAPP_LABEL = "+20 109 588 8835";

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
      <path d="M20.52 3.48A11.93 11.93 0 0 0 12.06 0C5.46 0 .09 5.37.09 11.97c0 2.11.55 4.17 1.6 5.99L0 24l6.2-1.63a11.9 11.9 0 0 0 5.86 1.52h.01c6.6 0 11.97-5.37 11.97-11.97 0-3.2-1.25-6.2-3.52-8.44zM12.07 21.88h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.74.98 1-3.65-.24-.38a9.88 9.88 0 0 1-1.52-5.27c0-5.46 4.45-9.91 9.92-9.91 2.65 0 5.14 1.03 7.01 2.9 1.87 1.88 2.9 4.37 2.9 7.02 0 5.46-4.45 9.9-9.92 9.9zm5.43-7.42c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15-.2.3-.78.97-.95 1.17-.18.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.18-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.68-1.64-.93-2.25-.25-.6-.5-.52-.68-.53l-.58-.01c-.2 0-.53.08-.8.38-.28.3-1.05 1.03-1.05 2.51 0 1.48 1.08 2.91 1.23 3.11.15.2 2.13 3.25 5.15 4.56.72.31 1.28.5 1.72.64.72.23 1.38.2 1.9.12.58-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.18-1.42-.08-.13-.28-.2-.58-.35z" />
    </svg>
  );
}

export function SolarEclipseOrderForm({ locale = "en" }: { locale?: Locale }) {
  const router = useRouter();
  const ui = uiCopy(locale);
  const copy = solarEclipseGlassesCopy[locale] ?? solarEclipseGlassesCopy.en;
  const validationCopy = formValidationCopy(locale);
  const formId = useId();

  const nameId = `${formId}-name`;
  const emailId = `${formId}-email`;
  const countryId = `${formId}-country`;
  const phoneId = `${formId}-phone`;
  const quantityId = `${formId}-quantity`;
  const notesId = `${formId}-notes`;

  const [status, setStatus] = useState<"idle" | "loading" | "error" | "verification-timeout">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState<string>("1");
  const [selectedFinish, setSelectedFinish] = useState<EclipseFinishKey>("noir");
  const [bookedTrip, setBookedTrip] = useState<"yes" | "no">("yes");

  const [countryResponse, setCountryResponse] = useState<{
    locale: Locale;
    countries: PhoneCountry[];
    loadState: PhoneCountryLoadState;
  }>({ locale, countries: [], loadState: "loading" });

  const countries = countryResponse.locale === locale ? countryResponse.countries : [];
  const countryLoadState = countryResponse.locale === locale ? countryResponse.loadState : "loading";

  useEffect(() => {
    let active = true;
    apiGet<{ data?: PhoneCountry[] }>("countries", locale, false)
      .then((response) => {
        if (!active) return;
        const loaded = Array.isArray(response.data) ? response.data : [];
        setCountryResponse({
          locale,
          countries: loaded,
          loadState: loaded.some((country) => country.name && country.phone_code) ? "ready" : "error",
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

  useEffect(() => {
    function handleFinishSync(event: Event) {
      const custom = event as CustomEvent<EclipseFinishEventDetail>;
      if (!custom.detail || custom.detail.source === "form") return;
      if (custom.detail.finish === "noir" || custom.detail.finish === "tortie") {
        setSelectedFinish(custom.detail.finish);
      }
    }
    window.addEventListener(ECLIPSE_FINISH_EVENT, handleFinishSync);
    return () => window.removeEventListener(ECLIPSE_FINISH_EVENT, handleFinishSync);
  }, []);

  function updateFinish(finish: EclipseFinishKey) {
    setSelectedFinish(finish);
    window.dispatchEvent(
      new CustomEvent<EclipseFinishEventDetail>(ECLIPSE_FINISH_EVENT, {
        detail: { finish, source: "form" },
      }),
    );
  }

  function clearError(key: string) {
    setErrors((current) => {
      if (!(key in current)) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  const parsedCount = quantity === "10+" ? null : Number.parseInt(quantity, 10);
  const formattedTotal =
    parsedCount === null
      ? copy.orderFormGroupTotalSuffix
      : `USD ${(parsedCount * UNIT_PRICE_USD).toLocaleString("en-US")}`;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);

    const rawName = String(form.get("name") || "").trim();
    const rawEmail = String(form.get("email") || "").trim();
    const rawCountry = String(form.get("country") || "").trim();
    const phoneInput = formElement.querySelector<HTMLInputElement>(`[id="${phoneId}"]`);
    const rawNationalPhone = phoneInput ? phoneInput.value.trim() : "";
    const fullPhone = String(form.get("phone") || "").trim();
    const rawQuantity = String(form.get("quantity") || quantity || "1").trim();
    const finishOption = copy.finishes.find((f) => f.id === selectedFinish) ?? copy.finishes[0];
    const finishLabel = finishOption ? finishOption.name : selectedFinish;
    const bookedLabel = bookedTrip === "yes" ? "Yes" : "No";
    const rawNotes = String(form.get("notes") || "").trim();

    const nextErrors: Record<string, string> = {};
    if (!rawName) {
      nextErrors.name = interpolateFieldMessage(validationCopy.enterField, { field: ui.fullName });
    }
    if (!rawEmail) {
      nextErrors.email = interpolateFieldMessage(validationCopy.enterField, { field: ui.email });
    } else if (!isValidEmailValue(rawEmail)) {
      nextErrors.email = validationCopy.invalidEmail;
    }
    if (!rawCountry) {
      nextErrors.country = interpolateFieldMessage(validationCopy.selectField, { field: ui.nationality });
    }
    if (!(phoneInput ? rawNationalPhone : fullPhone)) {
      nextErrors.phone = interpolateFieldMessage(validationCopy.enterField, { field: ui.phone });
    } else if (phoneInput && !phoneInput.checkValidity()) {
      nextErrors.phone = ui.enterValidPhone;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const firstInvalidId = {
        name: nameId,
        email: emailId,
        country: countryId,
        phone: phoneId,
      }[Object.keys(nextErrors)[0]];
      if (firstInvalidId) focusInvalidControl(formElement, firstInvalidId);
      return;
    }

    setErrors({});
    if (countryLoadState !== "ready") {
      setStatus("error");
      toast.error(ui.countryCodesUnavailable || ui.messageError);
      return;
    }

    setStatus("loading");
    const estTotalStr =
      rawQuantity === "10+"
        ? "USD 2,300+ (to confirm)"
        : `USD ${Number.parseInt(rawQuantity, 10) * UNIT_PRICE_USD}`;
    const summaryLine = `[Product: The Eclipse Eyewear Set | Sets: ${rawQuantity} | Finish: ${finishLabel} | Booked with Sun Pyramids: ${bookedLabel} | Est. Total: ${estTotalStr}]`;
    const composedMessage = rawNotes ? `${summaryLine}\n${rawNotes}` : summaryLine;

    try {
      const token = await generateRecaptchaToken("submit");
      const payload: Record<string, string | null> = {
        name: rawName,
        email: rawEmail,
        phone: fullPhone || rawNationalPhone,
        country: rawCountry,
        subject: "Solar Eclipse 2027 Glasses Order Inquiry",
        message: composedMessage,
        type: "form_contact",
        ...(token ? { recaptcha_token: token } : {}),
      };
      const res = await apiPost<LeadApiResponse>("contact-requests", payload, locale);
      if (res.status === false) throw new Error(res.message || ui.messageError);
      emitGenerateLead("contact");
      saveSensitiveHandoff(SENSITIVE_HANDOFF_KEYS.thankfulName, { text: boundedHandoffText(rawName) });
      formElement.reset();
      setQuantity("1");
      router.push(withLocale("/thankful", locale));
    } catch (error) {
      const isTimeout = error instanceof RecaptchaTimeoutError;
      setStatus(isTimeout ? "verification-timeout" : "error");
      toast.error(isTimeout ? recaptchaTimeoutMessage[locale] : ui.messageError);
    }
  }

  return (
    <div className={styles.orderFormCard}>
      <div className={styles.orderFormHeader}>
        <span className={styles.orderFormBadge}>
          <ShieldCheck size={14} aria-hidden="true" />
          <span>{copy.orderFormBadge}</span>
        </span>
        <h2>{copy.orderFormTitle}</h2>
        <div className={styles.orderPriceStrip}>
          <strong>{copy.orderFormPriceLabel}</strong>
          <span>{copy.orderFormRetailNote}</span>
        </div>
        <p className={styles.orderDeadlineNote}>{copy.orderFormDeadlineNote}</p>
        <p>{copy.orderFormSubtitle}</p>
      </div>

      <form
        className={styles.orderFormBody}
        onSubmit={submit}
        noValidate
        aria-busy={status === "loading"}
      >
        <div className={styles.orderField}>
          <label htmlFor={nameId}>
            {ui.fullName} <span aria-hidden="true">*</span>
          </label>
          <input
            id={nameId}
            name="name"
            type="text"
            autoComplete="name"
            placeholder={ui.fullName}
            required
            aria-invalid={Boolean(errors.name) || undefined}
            aria-describedby={errors.name ? `${nameId}-error` : undefined}
            onChange={() => clearError("name")}
          />
          {errors.name ? (
            <p id={`${nameId}-error`} className={styles.orderFieldError} role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.name}</span>
            </p>
          ) : null}
        </div>

        <div className={styles.orderField}>
          <label htmlFor={emailId}>
            {ui.email} <span aria-hidden="true">*</span>
          </label>
          <input
            id={emailId}
            name="email"
            type="email"
            autoComplete="email"
            placeholder={ui.email}
            required
            aria-invalid={Boolean(errors.email) || undefined}
            aria-describedby={errors.email ? `${emailId}-error` : undefined}
            onChange={() => clearError("email")}
          />
          {errors.email ? (
            <p id={`${emailId}-error`} className={styles.orderFieldError} role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.email}</span>
            </p>
          ) : null}
        </div>

        <div className={styles.orderField}>
          <label htmlFor={countryId}>
            {ui.nationality} <span aria-hidden="true">*</span>
          </label>
          <SearchSelectDropdown
            id={countryId}
            name="country"
            defaultValue=""
            placeholder={ui.nationality}
            options={countries
              .filter((country) => country.name)
              .map((country) => ({
                value: String(country.name),
                label: String(country.name),
              }))}
            required
            disabled={countryLoadState !== "ready"}
            variant="boxed"
            iconType="country"
            menuTitle={ui.nationality}
            searchable
            invalid={Boolean(errors.country)}
            describedBy={errors.country ? `${countryId}-error` : undefined}
            onChange={() => clearError("country")}
          />
          {errors.country ? (
            <p id={`${countryId}-error`} className={styles.orderFieldError} role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.country}</span>
            </p>
          ) : null}
        </div>

        <div className={styles.orderField}>
          <label htmlFor={phoneId}>
            {ui.phone} <span aria-hidden="true">*</span>
          </label>
          <PhoneCountryInput
            id={phoneId}
            name="phone"
            countries={countries}
            loadState={countryLoadState}
            copy={phoneCountryCopy(ui)}
            required
            invalid={Boolean(errors.phone)}
            describedBy={errors.phone ? `${phoneId}-error` : undefined}
          />
          {errors.phone ? (
            <p id={`${phoneId}-error`} className={styles.orderFieldError} role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.phone}</span>
            </p>
          ) : null}
        </div>

        <div className={styles.orderField}>
          <label htmlFor={quantityId}>{copy.orderFormQuantityLabel}</label>
          <select
            id={quantityId}
            name="quantity"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          >
            {QUANTITY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          <div className={styles.orderLiveTotal}>
            <span>{copy.orderFormEstimatedTotalLabel}:</span>
            <strong>{formattedTotal}</strong>
          </div>
        </div>

        <fieldset className={styles.orderFieldset}>
          <legend>{copy.orderFormFinishLabel}</legend>
          <div className={styles.orderOptionGrid}>
            {copy.finishes.map((finish) => {
              const checked = selectedFinish === finish.id;
              return (
                <label
                  key={finish.id}
                  className={`${styles.orderOptionPill}${checked ? ` ${styles.orderOptionPillActive}` : ""}`}
                >
                  <input
                    type="radio"
                    name="finish"
                    value={finish.name}
                    checked={checked}
                    onChange={() => updateFinish(finish.id)}
                  />
                  <span
                    className={styles.finishSwatchSm}
                    style={{ backgroundColor: finish.swatch }}
                    aria-hidden="true"
                  />
                  <span>{finish.name}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset className={styles.orderFieldset}>
          <legend>{copy.orderFormBookedLabel}</legend>
          <div className={styles.orderBookedStack}>
            <label
              className={`${styles.orderOptionPill}${bookedTrip === "yes" ? ` ${styles.orderOptionPillActive}` : ""}`}
            >
              <input
                type="radio"
                name="booked"
                value="yes"
                checked={bookedTrip === "yes"}
                onChange={() => setBookedTrip("yes")}
              />
              <span>{copy.orderFormBookedYes}</span>
            </label>
            <label
              className={`${styles.orderOptionPill}${bookedTrip === "no" ? ` ${styles.orderOptionPillActive}` : ""}`}
            >
              <input
                type="radio"
                name="booked"
                value="no"
                checked={bookedTrip === "no"}
                onChange={() => setBookedTrip("no")}
              />
              <span>{copy.orderFormBookedNo}</span>
            </label>
          </div>
        </fieldset>

        <div className={styles.orderField}>
          <label htmlFor={notesId}>{copy.orderFormNotesLabel}</label>
          <textarea
            id={notesId}
            name="notes"
            rows={2}
            placeholder={copy.orderFormNotesPlaceholder}
          />
        </div>

        <button
          type="submit"
          className={styles.orderSubmitBtn}
          disabled={status === "loading" || countryLoadState !== "ready"}
        >
          {status === "loading" ? ui.sending : copy.orderFormSubmit}
        </button>

        <div aria-live="polite">
          {status === "error" || status === "verification-timeout" ? (
            <p className={styles.orderFieldError} role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{status === "verification-timeout" ? recaptchaTimeoutMessage[locale] : ui.messageError}</span>
            </p>
          ) : null}
        </div>
      </form>

      <div className={styles.orderFormFooter}>
        <p>{copy.orderFormWhatsappNote}</p>
        <div className={styles.orderWhatsappRow}>
          <a
            href={siteContact.whatsapp.contactUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.orderWhatsappBtn}
          >
            <WhatsAppIcon />
            <span>+20 109 588 8830</span>
          </a>
          <a
            href={SECONDARY_WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.orderWhatsappBtn}
          >
            <WhatsAppIcon />
            <span>{SECONDARY_WHATSAPP_LABEL}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
