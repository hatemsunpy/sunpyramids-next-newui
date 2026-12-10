"use client";

import { FormEvent, useEffect, useState } from "react";
import { useProgressRouter as useRouter } from "@/components/useProgressRouter";
import { apiGet, apiPost } from "@/lib/client-api";
import { generateRecaptchaToken } from "@/lib/recaptcha";
import { RecaptchaTimeoutError, recaptchaTimeoutMessage } from "@/lib/recaptcha-timeout";
import { withLocale } from "@/lib/locales";
import { toast } from "@/lib/toast";
import type { Locale } from "@/types/api";
import { PhoneCountryInput, phoneCountryCopy, type PhoneCountry, type PhoneCountryLoadState } from "@/components/PhoneCountryInput";
import { SearchSelectDropdown } from "@/components/SearchSelectDropdown";
import { emitGenerateLead } from "@/lib/analytics/datalayer";
import { SENSITIVE_HANDOFF_KEYS, boundedHandoffText, saveSensitiveHandoff } from "@/lib/analytics/sensitive-session";

export type HomeNeedHelpFormLabels = {
  fullName: string;
  nationality: string;
  phone: string;
  contactNow: string;
};

export type HomeNeedHelpFormUiLabels = {
  sending: string;
  phonePlaceholder: string;
  selectCallingCode: string;
  callingCode: string;
  searchCountryCode: string;
  noCountriesFound: string;
  loadingCountryCodes: string;
  countryCodesUnavailable: string;
  phoneWithoutCountryCode: string;
  enterPhoneDigits: string;
  enterValidPhone: string;
  countryCallingCodes: string;
};

export function HomeNeedHelpFormClient({ locale = "en", labels, uiLabels }: { locale?: Locale; labels: HomeNeedHelpFormLabels; uiLabels: HomeNeedHelpFormUiLabels }) {
  const copy: Record<string, string> = labels;
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [countryResponse, setCountryResponse] = useState<{
    locale: Locale; countries: PhoneCountry[]; loadState: PhoneCountryLoadState;
  }>({ locale, countries: [], loadState: "loading" });
  const countries = countryResponse.locale === locale ? countryResponse.countries : [];
  const countryLoadState = countryResponse.locale === locale ? countryResponse.loadState : "loading";

  useEffect(() => {
    let active = true;
    apiGet<{ data?: PhoneCountry[] }>("countries", locale, false)
      .then((response) => {
        if (!active) return;
        const loaded = Array.isArray(response.data) ? response.data : [];
        setCountryResponse({ locale, countries: loaded,
          loadState: loaded.some((country) => country.name && country.phone_code) ? "ready" : "error" });
      })
      .catch(() => { if (active) setCountryResponse({ locale, countries: [], loadState: "error" }); });
    return () => { active = false; };
  }, [locale]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (countryLoadState !== "ready" || !event.currentTarget.reportValidity()) return;
    setPending(true);
    setErrorMessage("");
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "");
    try {
      const token = await generateRecaptchaToken("submit");
      const res = await apiPost<{ status?: boolean; message?: string; data?: unknown }>("contact-requests", {
        name,
        phone: String(form.get("phone") || ""),
        country: String(form.get("country") || ""),
        subject: "Need help to Finding my Trip",
        message: "Need help to Finding my Trip",
        email: `${Date.now()}.home@sunpyramidstours.com`,
        type: "home_contact",
        ...(token ? { recaptcha_token: token } : {}),
      }, locale);
      if (res.status === false) throw new Error(res.message);
      emitGenerateLead("contact");
      // The thank-you greeting moves to short-lived tab-scoped session state;
      // the visitor's name no longer travels in the destination URL.
      saveSensitiveHandoff(SENSITIVE_HANDOFF_KEYS.thankfulName, { text: boundedHandoffText(name) });
      router.push(withLocale("/thankful", locale));
    } catch (error) {
      const message = error instanceof RecaptchaTimeoutError ? recaptchaTimeoutMessage[locale] : "Something went wrong. Please try again.";
      setErrorMessage(message);
      toast.error(message);
      setPending(false);
    }
  }

  return (
    <form className="home-help-form" onSubmit={submit}>
      <label><span className="home-help-label">{copy.fullName}</span><input name="name" placeholder={copy.fullName} required autoComplete="name" /></label>
      <div className="home-help-nationality">
        <label htmlFor="home-help-country"><span className="home-help-label">{copy.nationality}</span></label>
        <SearchSelectDropdown id="home-help-country" name="country" placeholder={copy.nationality}
          options={countries.filter((country) => country.name).map((country) => ({ value: String(country.name), label: String(country.name) }))}
          required disabled={countryLoadState !== "ready"} variant="boxed" menuTitle={copy.nationality} searchable />
      </div>
      <div className="home-help-phone">
        <label htmlFor="home-help-phone"><span className="home-help-label">{copy.phone}<span className="phone-required" aria-hidden="true">*</span></span></label>
        <PhoneCountryInput id="home-help-phone" countries={countries} loadState={countryLoadState} copy={phoneCountryCopy(uiLabels)} required />
      </div>
      <button className="btn-primary" disabled={pending || countryLoadState !== "ready"} aria-busy={pending} type="submit">{pending ? uiLabels.sending : copy.contactNow}</button>
      {errorMessage ? <p role="alert">{errorMessage}</p> : null}
    </form>
  );
}
