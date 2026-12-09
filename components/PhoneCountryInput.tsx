"use client";

import * as React from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/animate-ui/components/radix/dropdown-menu";

export type PhoneCountry = {
  id?: number | string;
  name?: string;
  code?: string;
  phone_code?: string;
  length?: number | string;
};

export type PhoneCountryLoadState = "loading" | "ready" | "error";

export type PhoneCountryInputCopy = {
  placeholder: string;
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

export function phoneCountryCopy(copy: Record<string, string>): PhoneCountryInputCopy {
  return {
    placeholder: copy.phonePlaceholder,
    selectCallingCode: copy.selectCallingCode,
    callingCode: copy.callingCode,
    searchCountryCode: copy.searchCountryCode,
    noCountriesFound: copy.noCountriesFound,
    loadingCountryCodes: copy.loadingCountryCodes,
    countryCodesUnavailable: copy.countryCodesUnavailable,
    phoneWithoutCountryCode: copy.phoneWithoutCountryCode,
    enterPhoneDigits: copy.enterPhoneDigits,
    enterValidPhone: copy.enterValidPhone,
    countryCallingCodes: copy.countryCallingCodes,
  };
}

type PhoneCountryInputProps = {
  countries: PhoneCountry[];
  copy: PhoneCountryInputCopy;
  id: string;
  loadState: PhoneCountryLoadState;
  name?: string;
  required?: boolean;
  defaultValue?: string;
  invalid?: boolean;
  describedBy?: string;
};

const visitorCountryEndpoint =
  process.env.NEXT_PUBLIC_VISITOR_COUNTRY_ENDPOINT || "https://api.country.is/";

function countryKey(country: PhoneCountry): string {
  return String(country.id ?? country.code ?? country.name ?? "");
}

function dialCode(country: PhoneCountry | null): string {
  const value = String(country?.phone_code ?? "").trim();
  if (!value) return "";
  return value.startsWith("+") ? value : `+${value.replace(/^00/, "")}`;
}

function flagStyle(country: PhoneCountry): React.CSSProperties | undefined {
  const code = String(country.code ?? "").trim().toLowerCase();
  if (!/^[a-z]{2}$/.test(code)) return undefined;
  return { backgroundImage: `url("https://flagcdn.com/w40/${code}.png")` };
}

function interpolate(template: string, values: Record<string, string | number>): string {
  return Object.entries(values).reduce(
    (message, [key, value]) => message.replace(`{${key}}`, String(value)),
    template
  );
}

export function PhoneCountryInput({
  countries,
  copy,
  id,
  loadState,
  name = "phone",
  required = false,
  defaultValue = "",
  invalid = false,
  describedBy,
}: PhoneCountryInputProps) {
  const availableCountries = React.useMemo(
    () => countries.filter((country) => country.name && country.phone_code),
    [countries]
  );
  const initialCountry = availableCountries
    .filter((country) => defaultValue.startsWith(dialCode(country)))
    .sort((a, b) => dialCode(b).length - dialCode(a).length)[0];
  const initialNumber = initialCountry
    ? defaultValue.slice(dialCode(initialCountry).length).replace(/\D/g, "")
    : defaultValue;
  const [selectedKey, setSelectedKey] = React.useState(initialCountry ? countryKey(initialCountry) : "");
  const [nationalNumber, setNationalNumber] = React.useState(initialNumber);
  const [edited, setEdited] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const searchRef = React.useRef<HTMLInputElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const numberRef = React.useRef<HTMLInputElement>(null);
  const hasUserSelectedRef = React.useRef(false);
  const geoLookupStartedRef = React.useRef(false);

  const selectedCountry =
    defaultValue && !initialCountry && !selectedKey
      ? null
      : availableCountries.find((country) => countryKey(country) === selectedKey) ??
        availableCountries[0] ??
        null;
  const selectedDialCode = dialCode(selectedCountry);
  const expectedLength = Number(selectedCountry?.length);
  const hasExpectedLength = Number.isInteger(expectedLength) && expectedLength > 0;
  const hasLengthError =
    (edited || !defaultValue) && nationalNumber.length > 0 && hasExpectedLength && nationalNumber.length !== expectedLength;
  // Preserve the backend profile value exactly until the visitor edits it.
  const submittedPhone = defaultValue && !edited
    ? defaultValue
    : nationalNumber ? `${selectedDialCode}${nationalNumber}` : "";
  const feedbackId = `${id}-feedback`;
  const statusId = `${id}-country-status`;
  const isReady = loadState === "ready" && availableCountries.length > 0;
  const countryStatus = loadState === "ready" && !availableCountries.length ? "error" : loadState;

  const filteredCountries = React.useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    if (!normalized) return availableCountries;
    return availableCountries.filter((country) =>
      [country.name, country.code, country.phone_code]
        .filter(Boolean)
        .some((value) => String(value).toLocaleLowerCase().includes(normalized))
    );
  }, [availableCountries, query]);

  const focusTrigger = React.useCallback(() => {
    window.setTimeout(() => triggerRef.current?.focus(), 0);
  }, []);

  const selectCountry = React.useCallback(
    (country: PhoneCountry) => {
      hasUserSelectedRef.current = true;
      setEdited(true);
      setSelectedKey(countryKey(country));
      setQuery("");
      setOpen(false);
      focusTrigger();
    },
    [focusTrigger]
  );

  React.useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => searchRef.current?.focus(), 50);
    return () => window.clearTimeout(timer);
  }, [open]);

  React.useEffect(() => {
    if (
      availableCountries.length === 0 ||
      defaultValue ||
      hasUserSelectedRef.current ||
      geoLookupStartedRef.current
    ) {
      return;
    }
    geoLookupStartedRef.current = true;

    const selectVisitorCountry = (code: string) => {
      if (hasUserSelectedRef.current) return false;
      const normalizedCode = code.trim().toUpperCase();
      if (!/^[A-Z]{2}$/.test(normalizedCode)) return false;
      const visitorCountry = availableCountries.find(
        (country) => String(country.code ?? "").trim().toUpperCase() === normalizedCode
      );
      if (!visitorCountry) return false;
      setSelectedKey(countryKey(visitorCountry));
      return true;
    };

    try {
      const cachedCode = window.sessionStorage.getItem("sunpyramids-visitor-country");
      if (cachedCode && selectVisitorCountry(cachedCode)) return;
      if (cachedCode) window.sessionStorage.removeItem("sunpyramids-visitor-country");
    } catch {
      // Continue without session caching when storage is unavailable.
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 3000);

    async function detectVisitorCountry() {
      try {
        const response = await fetch(visitorCountryEndpoint, {
          cache: "no-store",
          credentials: "omit",
          referrerPolicy: "no-referrer",
          signal: controller.signal,
        });
        if (!response.ok) return;
        const payload = (await response.json()) as { country?: unknown };
        const code = typeof payload.country === "string" ? payload.country : "";
        if (selectVisitorCountry(code)) {
          try {
            window.sessionStorage.setItem(
              "sunpyramids-visitor-country",
              code.trim().toUpperCase()
            );
          } catch {
            // Country detection still works when session caching is unavailable.
          }
        }
      } catch {
        // Automatic detection is optional; the manual country selector remains available.
      } finally {
        window.clearTimeout(timeout);
      }
    }

    void detectVisitorCountry();
    return () => {
      geoLookupStartedRef.current = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [availableCountries, defaultValue]);

  React.useEffect(() => {
    const input = numberRef.current;
    if (!input) return;
    // Disabled controls are excluded from native form validation. Keep the
    // number in validation so a failed countries request cannot send an empty phone.
    input.setCustomValidity(!isReady
      ? copy.countryCodesUnavailable
      : !selectedCountry && edited ? copy.selectCallingCode : "");
  }, [isReady, selectedCountry, edited, copy.countryCodesUnavailable, copy.selectCallingCode]);

  React.useEffect(() => {
    const form = numberRef.current?.form;
    const reset = () => { setNationalNumber(initialNumber); setEdited(false); };
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, [initialNumber]);

  function handleSearchKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      setQuery("");
      focusTrigger();
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      event.stopPropagation();
      if (filteredCountries[0]) selectCountry(filteredCountries[0]);
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      event.stopPropagation();
      const options = Array.from(
        document.querySelectorAll<HTMLElement>(".phone-country-popover [role='menuitem']")
      );
      const nextOption = event.key === "ArrowDown" ? options[0] : options.at(-1);
      nextOption?.focus();
      return;
    }

    event.stopPropagation();
  }

  const validationMessage = hasExpectedLength
    ? interpolate(copy.enterPhoneDigits, { count: expectedLength, code: selectedDialCode })
    : copy.enterValidPhone;

  return (
    <div className="phone-country-field">
      <div className="phone-country-input">
        <input type="hidden" name={name} value={submittedPhone} />

        <DropdownMenu
          open={open}
          onOpenChange={(nextOpen) => {
            setOpen(nextOpen);
            if (!nextOpen) setQuery("");
          }}
        >
          <DropdownMenuTrigger asChild>
            <button
              ref={triggerRef}
              type="button"
              className="phone-country-trigger"
              aria-label={
                selectedCountry
                  ? `${copy.callingCode}: ${selectedCountry.name} ${selectedDialCode}`
                  : copy.selectCallingCode
              }
              aria-describedby={!isReady ? statusId : undefined}
              disabled={!isReady}
            >
              <span
                className={`phone-country-flag ${selectedCountry && flagStyle(selectedCountry) ? "has-image" : ""}`}
                style={selectedCountry ? flagStyle(selectedCountry) : undefined}
                aria-hidden="true"
              >
                {selectedCountry?.code || "--"}
              </span>
              <span className="phone-country-code">{selectedDialCode || "--"}</span>
              <ChevronDown className="phone-country-chevron" aria-hidden="true" />
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="start"
            sideOffset={8}
            className="phone-country-popover"
            aria-label={copy.countryCallingCodes}
          >
            <div className="phone-country-search" onClick={(event) => event.stopPropagation()}>
              <Search aria-hidden="true" />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder={copy.searchCountryCode}
                aria-label={copy.searchCountryCode}
              />
            </div>

            <PhoneCountryOptionsList
              countries={filteredCountries}
              selectedCountry={selectedCountry}
              selectCountry={selectCountry}
              noCountriesFound={copy.noCountriesFound}
            />
          </DropdownMenuContent>
        </DropdownMenu>

        <input
          ref={numberRef}
          id={id}
          className="phone-country-number"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder={copy.placeholder}
          value={nationalNumber}
          onChange={(event) => {
            if (!isReady) return;
            hasUserSelectedRef.current = true;
            setEdited(true);
            setNationalNumber(event.target.value.replace(/\D/g, ""));
          }}
          required={required}
          aria-disabled={!isReady || undefined}
          pattern={defaultValue && !edited ? undefined : hasExpectedLength ? `[0-9]{${expectedLength}}` : "[0-9]+"}
          title={validationMessage}
          aria-label={copy.phoneWithoutCountryCode}
          aria-invalid={(hasLengthError || invalid) || undefined}
          aria-describedby={
            [
              hasLengthError ? feedbackId : !isReady ? statusId : undefined,
              describedBy,
            ]
              .filter(Boolean)
              .join(" ") || undefined
          }
        />
      </div>

      {hasLengthError ? (
        <p id={feedbackId} className="phone-country-feedback" role="alert">
          {validationMessage}
        </p>
      ) : null}

      {!isReady ? (
        <p
          id={statusId}
          className={`phone-country-status ${countryStatus === "error" ? "is-error" : ""}`}
          role={countryStatus === "error" ? "alert" : "status"}
        >
          {countryStatus === "error" ? copy.countryCodesUnavailable : copy.loadingCountryCodes}
        </p>
      ) : null}
    </div>
  );
}

// Rendered only while the Radix Portal mounts the popover content, so the
// country option list is built exactly when it becomes visible.
function PhoneCountryOptionsList({
  countries,
  selectedCountry,
  selectCountry,
  noCountriesFound,
}: {
  countries: PhoneCountry[];
  selectedCountry: PhoneCountry | null;
  selectCountry: (country: PhoneCountry) => void;
  noCountriesFound: string;
}) {
  return (
    <div className="phone-country-options">
      {countries.length ? (
        countries.map((country) => {
          const key = countryKey(country);
          const code = dialCode(country);
          const isSelected = selectedCountry ? key === countryKey(selectedCountry) : false;
          return (
            <DropdownMenuItem
              key={key}
              active={isSelected}
              onSelect={() => selectCountry(country)}
              className="phone-country-option"
            >
              <span
                className={`phone-country-flag ${flagStyle(country) ? "has-image" : ""}`}
                style={flagStyle(country)}
                aria-hidden="true"
              >
                {country.code || "--"}
              </span>
              <span className="phone-country-name">{country.name}</span>
              <span className="phone-country-option-code">{code}</span>
              {isSelected ? <Check className="phone-country-check" aria-hidden="true" /> : null}
            </DropdownMenuItem>
          );
        })
      ) : (
        <p className="phone-country-empty">{noCountriesFound}</p>
      )}
    </div>
  );
}
