"use client";

import { bookingCopy } from "@/lib/booking-copy";
import { RentalEstimate, rentalCapacityWarning, resolveRentalBand, type RentalRoute } from "@/components/RentalEstimate";
import { plannerCopy } from "@/lib/planner-copy";
import Link from "next/link";
import Image from "@/components/ResponsiveImage";
import { useSearchParams } from "next/navigation";
import { useProgressRouter as useRouter } from "@/components/useProgressRouter";
import { toast } from "@/lib/toast";
import { toastCopy } from "@/lib/toast-copy";
import { FormEvent, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, ArrowRight, ArrowUpRight, CheckCircle2, ChevronDown, Eye, EyeOff, Pencil } from "lucide-react";
import type { Locale } from "@/types/api";
import { ThemeToggle, themeLabels } from "@/components/ThemeToggle";
import {
  apiDelete,
  apiGet,
  apiPatch,
  apiPost,
  apiPostForm,
  ApiClientError,
  clientApiUrl,
  getCookie,
  setCookie,
} from "@/lib/client-api";
import { withLocale } from "@/lib/locales";
import { formatCalendarDate, parseLocalCalendarDate } from "@/lib/local-date";
import { generateRecaptchaToken } from "@/lib/recaptcha";
import { RecaptchaTimeoutError, recaptchaTimeoutMessage } from "@/lib/recaptcha-timeout";
import { useCurrency } from "@/components/CurrencyProvider";
import { uiCopy } from "@/lib/ui-copy";
import {
  focusInvalidControl,
  formValidationCopy,
  interpolateFieldMessage,
  isValidEmailValue,
} from "@/lib/form-validation-copy";
import { extractAuthSessionUser, logoutAuthSession, notifyAuthChanged } from "@/lib/auth-session";
import { fetchCartList, notifyCartChanged } from "@/lib/cart-list";
import { navigationCopy } from "@/lib/navigation-copy";
import { siteContact } from "@/lib/site-contact";
import { SearchSelectDropdown } from "@/components/SearchSelectDropdown";
import { FlowbiteDatepicker } from "@/components/FlowbiteDatepicker";
export { toggleWishlist } from "@/lib/wishlist";
import { optionCost } from "@/lib/option-cost";
import { checkoutHandoffMessage, checkoutUnconfirmedMessage } from "@/lib/payment-copy";
import { activeOfferPercent } from "@/lib/tour-offer";
import { couponDiscount, couponIdFrom, couponTypeFrom, couponValueFrom } from "@/lib/coupon-discount";
import {
  emitAddPaymentInfo,
  emitAddToCart,
  emitBeginCheckout,
  emitGenerateLead,
  emitRemoveFromCart,
  emitViewCart,
  type AnalyticsItemInput,
} from "@/lib/analytics/datalayer";
import {
  SENSITIVE_HANDOFF_KEYS,
  boundedHandoffText,
  clearSensitiveHandoff,
  readSensitiveHandoff,
  saveSensitiveHandoff,
} from "@/lib/analytics/sensitive-session";
import { stripQueryParamsOnSelf } from "@/lib/analytics/url-privacy";
export { optionCost };
import { ApiPhoneCountryInput } from "@/components/ApiPhoneCountryInput";
import {
  PhoneCountryInput,
  phoneCountryCopy,
  type PhoneCountry,
  type PhoneCountryLoadState,
} from "@/components/PhoneCountryInput";

type ApiResponse<T = any> = {
  status?: boolean;
  message?: string;
  data?: T;
};

type LoadState = "idle" | "loading" | "success" | "error";

const allowedPaymentRedirectHosts = new Set([
  "paypal.com",
  "www.paypal.com",
  "sandbox.paypal.com",
  "www.sandbox.paypal.com",
  "fawaterk.com",
  "www.fawaterk.com",
  "checkout.fawaterk.com",
  "staging-checkout.fawaterk.com",
  "sunpyramidtours.com",
  "www.sunpyramidtours.com",
  "sunpyramidstours.com",
  "www.sunpyramidstours.com",
]);

// Confirmed by the original Nuxt checkout integration. This gateway value is
// deliberately kept out of customer-editable form controls.
const CARD_PAYMENT_METHOD_ID = 9;

function messageFromError(error: unknown, fallback = "Something went wrong. Please try again.") {
  return error instanceof Error ? error.message : fallback;
}

function statusClass(state: LoadState) {
  return state === "error" ? "form-message error" : "form-message";
}

function isAllowedPaymentRedirect(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && allowedPaymentRedirectHosts.has(url.hostname.toLowerCase());
  } catch {
    return false;
  }
}

function cartRemoveIdentifier(item: any) {
  if (item?.type === "tour") return item?.tour?.id || null;
  if (item?.type === "rental") return item?.id || null;
  if (item?.tour?.id) return item.tour.id;
  return item?.id || null;
}

function rentalCartDetails(item: {
  pickup?: { name?: string | null } | null;
  destination?: { name?: string | null } | null;
  pickup_date?: string | null;
  pickup_time?: string | null;
}) {
  return {
    route: [item.pickup?.name, item.destination?.name].filter(Boolean).join(" → "),
    schedule: [item.pickup_date?.slice(0, 10), item.pickup_time].filter(Boolean).join(" · "),
  };
}

function cartTravelersText(
  item: { adults?: number | string; children?: number | string; infants?: number | string },
  copy: ReturnType<typeof uiCopy>,
) {
  const adults = Number(item.adults) || 1;
  const children = Number(item.children) || 0;
  const infants = Number(item.infants) || 0;
  const counts = [`${adults} ${adults === 1 ? copy.adult : copy.adults}`];
  if (children) counts.push(`${children} ${children === 1 ? copy.child : copy.children}`);
  if (infants) counts.push(`${infants} ${infants === 1 ? copy.infant : copy.infants}`);
  return counts.join(", ");
}

function matchingSeason(tour: any, dateString?: string) {
  if (!Array.isArray(tour?.seasons)) return null;
  const parsed = parseLocalCalendarDate(dateString);
  if (!parsed) return null;

  return tour.seasons.find((season: any) => {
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

function cartItemTotal(item: any): number | null {
  const tour = item?.tour;
  if (tour) {
    const adults = Number(item?.adults) || 1;
    const children = Number(item?.children) || 0;
    const infants = Number(item?.infants) || 0;
    const season = matchingSeason(tour, item?.start_date);
    const source = season ?? tour;
    const groups = Array.isArray(source.pricing_groups) ? source.pricing_groups : [];
    const group = groups.find((g: any) => adults >= Number(g?.from) && adults <= Number(g?.to));
    const adultRate = group ? Number(group.price) : Number(source.adult_price ?? tour.adult_price ?? tour.start_from ?? tour.price ?? 0);
    const childRate = group ? Number(group.child_price) : Number(source.child_price ?? tour.child_price ?? 0);
    const infantRate = Number(source.infant_price ?? tour.infant_price ?? 0);
    let total = adultRate * adults + childRate * children + infantRate * infants;
    const offer = activeOfferPercent(tour, Date.now());
    if (offer) total -= total * (offer / 100);
    if (Array.isArray(item.options)) {
      total += item.options.reduce((sum: number, option: any) => sum + optionCost(option, adults, children), 0);
    }
    return Number.isFinite(total) ? total : null;
  }
  const fallback = Number(item?.total ?? item?.price ?? item?.car_route_price);
  return Number.isFinite(fallback) && fallback > 0 ? fallback : null;
}

// Bounded allowlist mapping of one cart row for analytics. Reuses
// cartItemTotal - the exact amount the UI displays - so pricing is never
// reimplemented; the title fallback mirrors the cart UI's own fallback label.
function cartItemAnalyticsInput(item: any): AnalyticsItemInput | null {
  if (!item) return null;
  const id = item?.tour?.id ?? item?.id;
  if (id == null) return null;
  const title = item?.tour?.title || item?.title || item?.name;
  const isTour = item?.type === "tour" || !!item?.tour;
  const itemName = typeof title === "string" && title.trim() ? title : isTour ? null : "Car rental";
  if (!itemName) return null;
  return {
    itemId: id,
    itemName,
    quantity: 1,
    itemCategory: isTour ? "tour" : "rental",
    amountBase: cartItemTotal(item),
  };
}

// Whole-cart mapping: null when ANY row cannot be mapped. A partial basket
// would understate the displayed whole-cart value, so the event is suppressed
// instead of emitting money that covers only part of the cart.
function cartAnalyticsInputs(cart: any[]): AnalyticsItemInput[] | null {
  const inputs: AnalyticsItemInput[] = [];
  for (const item of cart) {
    const input = cartItemAnalyticsInput(item);
    if (!input) return null;
    inputs.push(input);
  }
  return inputs;
}

type AuthResetHandoff = { email?: string; otp?: string };

const PASSWORD_ENTRY_MODES: readonly string[] = ["sign-in", "sign-up", "create-password", "reset-password"];

// Navigation that used to sit inside the form card moved to the shared page
// header so the card can hold only the flow itself.
export function AuthTopNav({ locale = "en" }: { locale?: Locale }) {
  const copy = uiCopy(locale);
  const router = useRouter();

  function handleBack() {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(withLocale("/", locale));
    }
  }

  return (
    <nav className="auth-utility" aria-label="Page navigation">
      <button type="button" className="auth-nav-back" onClick={handleBack} aria-label={copy.back || "Back"}>
        <span aria-hidden="true">←</span>
        <span>{copy.back || "Back"}</span>
      </button>
      <Link href={withLocale("/", locale)} className="auth-nav-home" aria-label={copy.home || "Home"}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
        <span>{copy.home || "Home"}</span>
      </Link>
      <ThemeToggle labels={themeLabels[locale]} />
    </nav>
  );
}

export function AuthFlow({ mode, locale = "en" }: { mode: string; locale?: Locale }) {
  const copy = uiCopy(locale);
  const tCopy = toastCopy(locale);
  const legal = navigationCopy(locale);
  const [beforeTerms, afterTerms] = copy.agreeTerms.split("{terms}");
  const router = useRouter();
  const params = useSearchParams();
  const [state, setState] = useState<LoadState>("idle");
  const [message, setMessage] = useState("");
  const [rememberEmail, setRememberEmail] = useState("");
  const [resetEmail, setResetEmail] = useState("");
  const [resetOtp, setResetOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [mismatch, setMismatch] = useState(false);
  const confirmRef = useRef<HTMLInputElement>(null);
  const title = {
    "sign-in": copy.welcome,
    "sign-up": copy.createAccount,
    "forget-password": copy.forgetPassword,
    "reset-password": copy.createPassword,
    "create-password": copy.createPassword,
    "confirm-code": copy.confirmCode,
  }[mode] || "Account";
  const submitLabel = {
    "sign-in": copy.signInSubmit,
    "forget-password": copy.sendVerificationCode,
    "confirm-code": copy.verifyCode,
  }[mode] || title;
  const subtitle = {
    "sign-in": copy.authHintSignIn,
    "sign-up": copy.authHintSignUp,
    "forget-password": copy.authHintForget,
    "confirm-code": copy.authHintConfirm,
    "create-password": copy.authHintCreate,
    "reset-password": copy.authHintCreate,
  }[mode] || "";

  useEffect(() => {
    queueMicrotask(() => setRememberEmail(getCookie("sunpyramids-email") || ""));
  }, []);

  useEffect(() => {
    if (mode !== "confirm-code" && mode !== "create-password") return;
    // Reset context lives in the tab-scoped handoff, never in URLs. Legacy
    // inbound links with ?email= / ?otp= stay functional: ANY legacy parameter
    // - including an empty one - makes this a fresh link that REPLACES the
    // stale stored context (a new attempt never combines one person's email
    // with another's token), then the identifiers are stripped from the
    // address bar. localStorage/cookies are not used.
    const emailParam = params.get("email");
    const otpParam = mode === "create-password" ? params.get("otp") : null;
    const stored = readSensitiveHandoff<AuthResetHandoff>(SENSITIVE_HANDOFF_KEYS.authReset) ?? {};
    const storedEmail = typeof stored.email === "string" ? stored.email : "";
    const storedOtp = typeof stored.otp === "string" ? stored.otp : "";
    const legacyParamsPresent = emailParam !== null || otpParam !== null;
    // Fresh link values win; values absent from the link are dropped instead
    // of merged from the previous attempt.
    const nextEmail = emailParam ?? (legacyParamsPresent ? "" : storedEmail);
    const nextOtp = otpParam ?? (legacyParamsPresent ? "" : storedOtp);
    queueMicrotask(() => {
      setResetEmail(nextEmail);
      setResetOtp(nextOtp);
      if (legacyParamsPresent) {
        if (nextEmail || nextOtp) {
          saveSensitiveHandoff(SENSITIVE_HANDOFF_KEYS.authReset, {
            email: nextEmail || undefined,
            otp: nextOtp || undefined,
          });
        } else {
          // Empty legacy parameters are presence without data: the stale
          // stored context must never revive.
          clearSensitiveHandoff(SENSITIVE_HANDOFF_KEYS.authReset);
        }
        stripQueryParamsOnSelf(["email", "otp"]);
      }
    });
  }, [mode, params]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (mode === "sign-up" || mode === "create-password" || mode === "reset-password") {
      // Client-side confirmation check first: a mismatch must never reach the
      // API or trigger the submit button's loading state.
      const password = String(form.get("password") || "");
      const confirmation = String(form.get("confirmPassword") || "");
      if (password !== confirmation) {
        setMismatch(true);
        queueMicrotask(() => confirmRef.current?.focus());
        return;
      }
      setMismatch(false);
    }
    setState("loading");
    setMessage("");

    try {
      if (mode === "sign-in") {
        const email = String(form.get("email") || "");
        const password = String(form.get("password") || "");
        const remember = form.get("signSave") === "on";
        const res = await apiPost<ApiResponse<{ accessToken?: string; [key: string]: unknown }>>("auth/login", { email, password }, locale);
        const accessToken = typeof res.data?.accessToken === "string" ? res.data.accessToken : "";
        if (res.status === false || !accessToken) {
          const errMsg = res.message || copy.messageError;
          setState("error");
          setMessage(errMsg);
          toast.error(errMsg);
          return;
        }
        setCookie("sunpyramids-token", accessToken);
        // Reload hydration comes from profile/me. Avoid duplicating the full
        // user/profile payload in a JavaScript-readable cookie.
        setCookie("sunpyramids-user", null);
        setCookie("sunpyramids-email", remember ? email : null);
        notifyAuthChanged({ token: accessToken, user: extractAuthSessionUser(res.data) });
        notifyCartChanged();
        setMessage(res.message || "Signed in successfully.");
        toast.success(res.message || tCopy.signedIn);
        setState("success");
        router.push(withLocale("/", locale));
        return;
      }

      if (mode === "sign-up") {
        const body = {
          name: String(form.get("name") || ""),
          email: String(form.get("email") || ""),
          password: String(form.get("password") || ""),
          password_confirmation: String(form.get("confirmPassword") || ""),
        };
        const res = await apiPost<ApiResponse>("auth/register", body, locale);
        setMessage(res.message || "Account created successfully.");
        toast.success(res.message || tCopy.accountCreated);
        setState("success");
        router.push(withLocale("/auth/sign-in", locale));
        return;
      }

      if (mode === "forget-password") {
        const email = String(form.get("email") || "");
        // A new attempt begins at submission - previous reset context in this
        // tab is stale from here and cleared even if the request fails.
        clearSensitiveHandoff(SENSITIVE_HANDOFF_KEYS.authReset);
        const res = await apiPost<ApiResponse>("auth/password/forget", { email }, locale);
        setMessage(res.message || "Confirmation code sent.");
        toast.success(res.message || tCopy.codeSent);
        setState("success");
        saveSensitiveHandoff(SENSITIVE_HANDOFF_KEYS.authReset, { email });
        router.push(withLocale("/auth/confirm-code", locale));
        return;
      }

      if (mode === "confirm-code") {
        const email = String(form.get("email") || params.get("email") || "");
        const otp = String(form.get("otp") || "");
        const res = await apiPost<ApiResponse>("auth/password/otp/verify", { email, otp }, locale);
        toast.success(res.message || tCopy.codeConfirmed);
        setMessage("Code confirmed.");
        setState("success");
        saveSensitiveHandoff(SENSITIVE_HANDOFF_KEYS.authReset, { email, otp });
        router.push(withLocale("/auth/create-password", locale));
        return;
      }

      if (mode === "create-password") {
        const body = {
          email: String(form.get("email") || params.get("email") || ""),
          otp: String(form.get("otp") || params.get("otp") || ""),
          password: String(form.get("password") || ""),
          password_confirmation: String(form.get("confirmPassword") || ""),
        };
        const res = await apiPost<ApiResponse>("auth/password/reset", body, locale);
        setMessage(res.message || "Password updated.");
        toast.success(res.message || tCopy.passwordUpdated);
        setState("success");
        clearSensitiveHandoff(SENSITIVE_HANDOFF_KEYS.authReset);
        router.push(withLocale("/auth/sign-in", locale));
        return;
      }

      if (mode === "reset-password") {
        const body = {
          email: String(form.get("email") || params.get("email") || ""),
          otp: String(form.get("token") || params.get("token") || params.get("otp") || ""),
          password: String(form.get("password") || ""),
          password_confirmation: String(form.get("confirmPassword") || ""),
        };
        const res = await apiPost<ApiResponse>("auth/password/reset", body, locale);
        setMessage(res.message || "Password updated.");
        toast.success(res.message || tCopy.passwordUpdated);
        setState("success");
        clearSensitiveHandoff(SENSITIVE_HANDOFF_KEYS.authReset);
        router.push(withLocale("/auth/sign-in", locale));
      }
    } catch (error) {
      const errMsg = mode === "forget-password" ? copy.messageError : messageFromError(error, copy.messageError);
      setState("error");
      setMessage(errMsg);
      toast.error(errMsg);
    }
  }

  function socialRedirect(endpoint: string) {
    window.location.href = clientApiUrl(endpoint);
  }

  // Password entry only on the modes that actually ask for one. An explicit
  // list replaces the old substring match, which also rendered an unrelated
  // required password field on forget-password and blocked submissions there.
  const isPasswordMode = PASSWORD_ENTRY_MODES.includes(mode);
  const needsConfirm = mode === "sign-up" || mode === "create-password" || mode === "reset-password";
  // Cross-links: on sign-in only the create-account prompt is repeated (the
  // forget-password link already sits inline); other modes list every sibling.
  const crossLinks = mode === "sign-in"
    ? [{ mode: "sign-up", href: "/auth/sign-up", label: copy.createAccount }]
    : [
        { mode: "sign-in", href: "/auth/sign-in", label: copy.signIn },
        { mode: "sign-up", href: "/auth/sign-up", label: copy.createAccount },
        { mode: "forget-password", href: "/auth/forget-password", label: copy.forgetPassword },
      ].filter((item) => item.mode !== mode);

  return (
    <div className={`auth-form-wrap auth-mode-${mode}`}>
      <div className="auth-heading">
        <p className="eyebrow">Sun Pyramids Tours</p>
        <h1>{title}</h1>
        {subtitle ? <p className="auth-subtitle">{subtitle}</p> : null}
      </div>
      {mode === "sign-in" || mode === "sign-up" ? (
        <>
          <div className="social-row">
            <button type="button" onClick={() => socialRedirect("auth/google/redirect")}>
              <Image src="/images/google.webp" alt="" width={20} height={20} aria-hidden="true" />
              Google
            </button>
            <button type="button" onClick={() => socialRedirect("auth/facebook/redirect")}>
              <Image src="/images/facebook-logo.webp" alt="" width={20} height={20} aria-hidden="true" />
              Facebook
            </button>
          </div>
          <p className="auth-divider">{copy.authSocialDivider}</p>
        </>
      ) : null}
      <form className="auth-form" onSubmit={submit} aria-describedby={message ? "auth-form-message" : undefined}>
        {mode === "sign-up" ? (
          <div className="auth-field">
            <label htmlFor="auth-name">{copy.fullName}</label>
            <input id="auth-name" name="name" placeholder={copy.fullName} autoComplete="name" required />
          </div>
        ) : null}
        {mode === "confirm-code" || mode === "create-password" ? (
          <div className="auth-field">
            <label htmlFor="auth-email">{copy.email}</label>
            <input id="auth-email" name="email" type="email" placeholder={copy.email} value={resetEmail} onChange={(event) => setResetEmail(event.target.value)} autoComplete="email" required />
          </div>
        ) : null}
        {mode === "reset-password" ? (
          <div className="auth-field">
            <label htmlFor="auth-email">{copy.email}</label>
            <input id="auth-email" name="email" type="email" placeholder={copy.email} defaultValue={params.get("email") || ""} autoComplete="email" required />
          </div>
        ) : null}
        {mode === "sign-in" || mode === "sign-up" || mode === "forget-password" ? (
          <div className="auth-field">
            <label htmlFor="auth-email">{copy.email}</label>
            <input id="auth-email" name="email" type="email" placeholder={copy.email} defaultValue={mode === "sign-in" ? rememberEmail : ""} autoComplete="email" required />
          </div>
        ) : null}
        {mode === "confirm-code" ? (
          <div className="auth-field auth-code-field">
            <label htmlFor="auth-otp">Confirmation code</label>
            <input id="auth-otp" name="otp" placeholder="Confirmation code" inputMode="numeric" minLength={6} maxLength={6} autoComplete="one-time-code" required />
          </div>
        ) : null}
        {mode === "reset-password" ? (
          <div className="auth-field auth-code-field">
            <label htmlFor="auth-token">Reset token</label>
            <input id="auth-token" name="token" placeholder="Reset token" defaultValue={params.get("token") || ""} required />
          </div>
        ) : null}
        {mode === "create-password" ? (
          <div className="auth-field auth-code-field">
            <label htmlFor="auth-otp">Confirmation code</label>
            <input id="auth-otp" name="otp" placeholder="Confirmation code" inputMode="numeric" value={resetOtp} onChange={(event) => setResetOtp(event.target.value)} required />
          </div>
        ) : null}
        {isPasswordMode ? (
          <div className="auth-field">
            <label htmlFor="auth-password">{copy.password}</label>
            <div className="auth-input-wrap">
              <input
                id="auth-password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder={copy.password}
                autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
                minLength={8}
                required
                aria-describedby="auth-password-hint"
                onChange={() => setMismatch(false)}
              />
              <button
                type="button"
                className="auth-eye-toggle"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-pressed={showPassword}
                aria-label={showPassword ? copy.hidePassword : copy.showPassword}
              >
                {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
              </button>
            </div>
            <p className="auth-hint" id="auth-password-hint">{copy.authPasswordHint}</p>
          </div>
        ) : null}
        {needsConfirm ? (
          <div className="auth-field">
            <label htmlFor="auth-confirm-password">{copy.confirmPassword}</label>
            <div className="auth-input-wrap">
              <input
                id="auth-confirm-password"
                ref={confirmRef}
                name="confirmPassword"
                type={showConfirm ? "text" : "password"}
                placeholder={copy.confirmPassword}
                autoComplete="new-password"
                minLength={8}
                required
                className={mismatch ? "is-invalid" : undefined}
                aria-invalid={mismatch || undefined}
                aria-describedby={mismatch ? "auth-confirm-error auth-password-hint" : "auth-password-hint"}
                onChange={() => setMismatch(false)}
              />
              <button
                type="button"
                className="auth-eye-toggle"
                onClick={() => setShowConfirm((visible) => !visible)}
                aria-pressed={showConfirm}
                aria-label={showConfirm ? copy.hidePassword : copy.showPassword}
              >
                {showConfirm ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
              </button>
            </div>
            {mismatch ? (
              <p className="auth-field-error" id="auth-confirm-error" role="alert">{copy.authPasswordMismatch}</p>
            ) : null}
          </div>
        ) : null}
        {mode === "sign-in" ? (
          <div className="auth-field-row">
            <label className="inline-check">
              <input name="signSave" type="checkbox" defaultChecked={!!rememberEmail} /> {copy.saveLogin}
            </label>
            <Link href={withLocale("/auth/forget-password", locale)} className="auth-inline-link">{copy.forgetPassword}</Link>
          </div>
        ) : null}
        {mode === "sign-up" ? (
          <div className="inline-check auth-legal-agreement">
            <input id="auth-agree-terms" name="agreeTerms" type="checkbox" aria-label={copy.agreeTerms.replace("{terms}", legal.terms)} required />
            <div>
              <div>
                <label htmlFor="auth-agree-terms">{beforeTerms}</label>
                <Link className="auth-inline-link" href={withLocale("/terms-and-conditions", locale)} target="_blank" rel="noopener" prefetch={false} aria-describedby="auth-legal-new-tab">
                  {legal.terms}<ArrowUpRight className="auth-legal-new-tab-icon" aria-hidden="true" />
                </Link>
                {afterTerms}
              </div>
              <Link className="auth-inline-link" href={withLocale("/privacy-and-cookies", locale)} target="_blank" rel="noopener" prefetch={false} aria-describedby="auth-legal-new-tab">
                {legal.privacy}<ArrowUpRight className="auth-legal-new-tab-icon" aria-hidden="true" />
              </Link>
              <span id="auth-legal-new-tab" className="sr-only">{copy.authLegalOpensNewTab}</span>
            </div>
          </div>
        ) : null}
        <button className="btn-primary auth-submit" type="submit" disabled={state === "loading"}>
          {state === "loading" ? (
            <>
              <span className="auth-spinner" aria-hidden="true" />
              <span>Please wait...</span>
            </>
          ) : (
            submitLabel
          )}
        </button>
      </form>
      {message ? (
        <p id="auth-form-message" className={statusClass(state)} role={state === "error" ? "alert" : "status"}>
          {state === "error" ? (
            <AlertCircle className="auth-message-icon" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="auth-message-icon" aria-hidden="true" />
          )}
          <span>{message}</span>
        </p>
      ) : null}
      <nav className="auth-links" aria-label="Account access">
        {crossLinks.map(({ mode: linkMode, href, label }) => (
          <Link key={linkMode} href={withLocale(href, locale)}>{label}</Link>
        ))}
      </nav>
    </div>
  );
}

export function AccountFlow({ view = "profile", locale = "en" }: { view?: string; locale?: Locale }) {
  const copy = uiCopy(locale);
  const tCopy = toastCopy(locale);
  const router = useRouter();
  const [state, setState] = useState<LoadState>("loading");
  const [message, setMessage] = useState("");
  const [items, setItems] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const hasToken = !!getCookie("sunpyramids-token");
    queueMicrotask(() => {
      setIsAuthenticated(hasToken);
    });

    async function load() {
      if (!hasToken) {
        setState("idle");
        return;
      }
      try {
        const me = await apiGet<ApiResponse<Record<string, unknown>>>("profile/me", locale, true);
        const liveUser = me.data ?? null;
        setUser(liveUser);
        const currentToken = getCookie("sunpyramids-token");
        if (currentToken && liveUser) {
          notifyAuthChanged({ token: currentToken, user: extractAuthSessionUser(liveUser) });
        }
        if (view === "bookings") {
          const res = await apiGet<ApiResponse<{ data?: any[] }>>("bookings?page_limit=200&includes=currency,tours", locale);
          setItems(Array.isArray(res.data?.data) ? res.data.data : []);
        } else if (view === "favourites") {
          const res = await apiGet<ApiResponse<{ data?: any[] }>>("wishlist?page=1&page_limit=200", locale);
          setItems(Array.isArray(res.data?.data) ? res.data.data : []);
        }
        setState("success");
      } catch (error) {
        if (error instanceof ApiClientError && error.status === 401) {
          setCookie("sunpyramids-token", null);
          setCookie("sunpyramids-user", null);
          notifyAuthChanged();
          notifyCartChanged();
          setIsAuthenticated(false);
        }
        setState("error");
        setMessage(messageFromError(error));
      }
    }

    load();
  }, [locale, view]);

  async function logout() {
    await logoutAuthSession(locale);
    setIsAuthenticated(false);
    toast.info(tCopy.signedOut);
    router.push(withLocale("/", locale));
  }

  async function updateProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    setState("loading");
    setMessage("");
    const form = new FormData(event.currentTarget);
    const body: Record<string, unknown> = {
      name: String(form.get("fullName") || user?.name || ""),
      phone: String(form.get("phone") || "") || null,
      nationality: String(form.get("nationality") || "") || null,
      birthdate: String(form.get("birthDate") || "") || null,
      password: null,
      password_confirmation: null,
    };
    const password = String(form.get("password") || "");
    if (password) {
      body.password = password;
      body.password_confirmation = String(form.get("confirmPassword") || "");
    }

    try {
      const res = await apiPatch<ApiResponse>("profile", body, locale);
      const me = await apiGet<ApiResponse<Record<string, unknown>>>("profile/me", locale, true);
      if (me.data) {
        setUser(me.data);
        const currentToken = getCookie("sunpyramids-token");
        if (currentToken) {
          notifyAuthChanged({ token: currentToken, user: extractAuthSessionUser(me.data) });
        }
      }
      setState("success");
      setMessage(res.message || "Profile updated successfully.");
      toast.success(res.message || tCopy.profileUpdated);
    } catch (error) {
      const errMsg = messageFromError(error);
      setState("error");
      setMessage(errMsg);
      toast.error(errMsg);
    }
  }

  async function uploadProfileImage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const image = form.get("image");
    if (!(image instanceof File) || !image.size) return;
    if (image.size > 2 * 1024 * 1024) {
      setState("error");
      setMessage("Profile image must be 2 MB or smaller.");
      toast.error(tCopy.profileImageTooLarge);
      return;
    }
    setState("loading");
    setMessage("");
    try {
      const body = new FormData();
      body.set("image", image);
      const res = await apiPostForm<ApiResponse>("profile/change/image", body, locale, true);
      const me = await apiGet<ApiResponse<Record<string, unknown>>>("profile/me", locale, true);
      if (me.data) {
        setUser(me.data);
        const currentToken = getCookie("sunpyramids-token");
        if (currentToken) {
          notifyAuthChanged({ token: currentToken, user: extractAuthSessionUser(me.data) });
        }
      }
      setState("success");
      setMessage(res.message || "Profile image updated successfully.");
      toast.success(res.message || tCopy.profileImageUpdated);
      event.currentTarget.reset();
    } catch (error) {
      const errMsg = messageFromError(error, copy.messageError);
      setState("error");
      setMessage(errMsg);
      toast.error(errMsg);
    }
  }

  return (
    <div className="account-card" aria-busy={state === "loading"}>
      <div className="account-card-head">
        <div>
          <p className="eyebrow">Account area</p>
          {isAuthenticated && user?.name ? <h2>{String(user.name)}</h2> : null}
        </div>
        {isAuthenticated ? <button className="btn-outline" type="button" onClick={logout}>{copy.signOut}</button> : null}
      </div>
      {!isAuthenticated ? (
        <div className="account-empty-state">
          <h2>Sign in required</h2>
          <p className="muted">Sign in to sync your bookings, favourites, profile settings, and checkout activity.</p>
          <Link className="btn-primary" href={withLocale("/auth/sign-in", locale)}>{copy.signIn}</Link>
        </div>
      ) : view === "settings" || view === "profile" ? (
        <div className="account-profile-forms">
          <form className="profile-image-form" onSubmit={uploadProfileImage} aria-label="Profile image">
            <div className="profile-avatar">
              {user?.image ? <Image src={String(user.image)} alt={String(user.name || copy.myProfile)} width={96} height={96} /> : <span aria-hidden="true">{String(user?.name || copy.myProfile).charAt(0)}</span>}
            </div>
            <div className="profile-image-control">
              <label htmlFor="profile-image">Profile image</label>
              <input id="profile-image" name="image" type="file" accept="image/*" required />
            </div>
            <button className="btn-outline" type="submit" disabled={state === "loading"}>Update profile image</button>
          </form>
          <form className="form-grid account-form" onSubmit={updateProfile} aria-describedby={message ? "profile-form-message" : undefined}>
            <div className="account-field">
              <label htmlFor="profile-name">{copy.fullName}</label>
              <input id="profile-name" name="fullName" placeholder={copy.fullName} defaultValue={user?.name || ""} autoComplete="name" required />
            </div>
            <div className="account-field">
              <label htmlFor="profile-email">{copy.email}</label>
              <input id="profile-email" name="email" type="email" placeholder={copy.email} defaultValue={user?.email || ""} autoComplete="email" readOnly aria-readonly="true" />
            </div>
            <div className="account-field">
              <label htmlFor="profile-phone">{copy.phone}</label>
              <ApiPhoneCountryInput id="profile-phone" locale={locale} defaultValue={user?.phone || ""} />
            </div>
            <div className="account-field">
              <label>{copy.birthDate}</label>
              <FlowbiteDatepicker
                locale={locale}
                id="profile-birthdate"
                name="birthDate"
                defaultValue={user?.birthdate || ""}
                placeholder={copy.birthDate}
                maxDate={new Date().toISOString().split("T")[0]}
              />
            </div>
            <div className="account-field">
              <label htmlFor="profile-nationality">{copy.nationality}</label>
              <input id="profile-nationality" name="nationality" placeholder={copy.nationality} defaultValue={user?.nationality || ""} autoComplete="country-name" />
            </div>
            <div className="account-field">
              <label htmlFor="profile-password">{copy.password}</label>
              <input id="profile-password" name="password" type="password" placeholder={copy.password} autoComplete="new-password" minLength={8} />
            </div>
            <div className="account-field">
              <label htmlFor="profile-confirm-password">{copy.confirmPassword}</label>
              <input id="profile-confirm-password" name="confirmPassword" type="password" placeholder={copy.confirmPassword} autoComplete="new-password" minLength={8} />
            </div>
            <div className="account-form-actions">
              <button className="btn-primary" type="submit" disabled={state === "loading"}>{copy.saveChanges}</button>
              {message ? <p id="profile-form-message" className={statusClass(state)} role={state === "error" ? "alert" : "status"}>{message}</p> : null}
            </div>
          </form>
        </div>
      ) : (
        <section className="account-collection">
          <h2>{view === "bookings" ? copy.myBookings : copy.myFavorites}</h2>
          {state === "loading" ? <p className="muted" role="status">Loading...</p> : null}
          {state === "error" ? <p className="form-message error" role="alert">{message}</p> : null}
          {state !== "loading" && items.length === 0 ? <p className="account-empty-copy muted">{view === "bookings" ? "There are no bookings." : "The wishlist is empty."}</p> : null}
          {items.length ? (
            <div className="account-list">
              {items.map((item, index) => (
                <article key={item.id || item.slug || index}>
                  <strong>{item.title || item.name || item.code || `Item ${index + 1}`}</strong>
                  {view === "bookings" && Number.isSafeInteger(item.id) && item.id > 0 ? <span>#{item.id}</span> : null}
                  {item.email ? <span>{item.email}</span> : null}
                </article>
              ))}
            </div>
          ) : null}
        </section>
      )}
    </div>
  );
}

function CartTourEditor({
  item,
  locale,
  disabled,
  panelId,
  onSubmit,
  onCancel,
}: {
  item: any;
  locale: Locale;
  disabled: boolean;
  panelId?: string;
  onSubmit: (event: FormEvent<HTMLFormElement>, item: any) => void;
  onCancel?: () => void;
}) {
  const copy = uiCopy(locale);
  const { format } = useCurrency();
  const slug = String(item?.tour?.slug || "");
  const selectedOptionIds = Array.isArray(item?.options)
    ? item.options.map((option: any) => Number(option?.id)).filter(Boolean)
    : [];
  const [options, setOptions] = useState<any[]>(() => {
    if (Array.isArray(item?.tour?.options) && item.tour.options.length) return item.tour.options;
    return Array.isArray(item?.options) ? item.options : [];
  });

  useEffect(() => {
    if (!slug) return;
    let active = true;
    apiGet<ApiResponse<any>>(`tours/${encodeURIComponent(slug)}?includes=options`, locale, false)
      .then((response) => {
        if (active && Array.isArray(response.data?.options)) setOptions(response.data.options);
      })
      .catch(() => {
        // Preserve the meaningful option objects already returned with the cart.
      });
    return () => {
      active = false;
    };
  }, [locale, slug]);

  const itemId = item.id || item.tour?.id || "editor";
  const validationCopy = formValidationCopy(locale);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function clearFieldError(key: string) {
    setErrors((current) => {
      if (!(key in current)) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const startDate = String(formData.get("startDate") || "").trim();
    const adults = Number(formData.get("adults"));
    const children = Number(formData.get("children"));
    const infants = Number(formData.get("infants"));
    const nextErrors: Record<string, string> = {};

    if (!startDate) {
      nextErrors.startDate = interpolateFieldMessage(validationCopy.selectField, {
        field: copy.date,
      });
    }
    if (!Number.isFinite(adults) || adults < 1) {
      nextErrors.adults = interpolateFieldMessage(validationCopy.minValue, { min: 1 });
    }
    if (!Number.isFinite(children) || children < 0) {
      nextErrors.children = interpolateFieldMessage(validationCopy.minValue, { min: 0 });
    }
    if (!Number.isFinite(infants) || infants < 0) {
      nextErrors.infants = interpolateFieldMessage(validationCopy.minValue, { min: 0 });
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const firstKey = Object.keys(nextErrors)[0];
      focusInvalidControl(event.currentTarget, `${firstKey}-${itemId}`);
      return;
    }

    setErrors({});
    onSubmit(event, item);
  }

  return (
    <form id={panelId} className="cart-editor-panel" noValidate onSubmit={handleSubmit}>
      <p className="cart-editor-title">
        <Pencil size={15} className="editor-title-icon" aria-hidden="true" /> <span>{copy.editTourDetails}</span>
      </p>
      <div className="editor-grid">
        <div className={`editor-field${errors.startDate ? " is-invalid" : ""}`}>
          <label>{copy.date}</label>
          <FlowbiteDatepicker
            locale={locale}
            id={`startDate-${itemId}`}
            name="startDate"
            defaultValue={String(item.start_date || "").slice(0, 10)}
            placeholder={copy.date}
            minDate={new Date().toISOString().split("T")[0]}
            onChange={() => clearFieldError("startDate")}
            invalid={Boolean(errors.startDate)}
            describedBy={errors.startDate ? `startDate-${itemId}-error` : undefined}
          />
          {errors.startDate ? (
            <p id={`startDate-${itemId}-error`} className="field-inline-error" role="alert">
              <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
              <span>{errors.startDate}</span>
            </p>
          ) : null}
        </div>
        <div className={`editor-field${errors.adults ? " is-invalid" : ""}`}>
          <label htmlFor={`adults-${itemId}`}>{copy.adults} (12+)</label>
          <input
            id={`adults-${itemId}`}
            name="adults"
            type="number"
            min={1}
            defaultValue={item.adults || 1}
            aria-label={copy.adults}
            aria-invalid={Boolean(errors.adults) || undefined}
            aria-describedby={errors.adults ? `adults-${itemId}-error` : undefined}
            onChange={() => clearFieldError("adults")}
          />
          {errors.adults ? (
            <p id={`adults-${itemId}-error`} className="field-inline-error" role="alert">
              <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
              <span>{errors.adults}</span>
            </p>
          ) : null}
        </div>
        <div className={`editor-field${errors.children ? " is-invalid" : ""}`}>
          <label htmlFor={`children-${itemId}`}>{copy.children} (3 - 11)</label>
          <input
            id={`children-${itemId}`}
            name="children"
            type="number"
            min={0}
            defaultValue={item.children || 0}
            aria-label={copy.children}
            aria-invalid={Boolean(errors.children) || undefined}
            aria-describedby={errors.children ? `children-${itemId}-error` : undefined}
            onChange={() => clearFieldError("children")}
          />
          {errors.children ? (
            <p id={`children-${itemId}-error`} className="field-inline-error" role="alert">
              <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
              <span>{errors.children}</span>
            </p>
          ) : null}
        </div>
        <div className={`editor-field${errors.infants ? " is-invalid" : ""}`}>
          <label htmlFor={`infants-${itemId}`}>{copy.infants} (0 - 2)</label>
          <input
            id={`infants-${itemId}`}
            name="infants"
            type="number"
            min={0}
            defaultValue={item.infants || 0}
            aria-label={copy.infants}
            aria-invalid={Boolean(errors.infants) || undefined}
            aria-describedby={errors.infants ? `infants-${itemId}-error` : undefined}
            onChange={() => clearFieldError("infants")}
          />
          {errors.infants ? (
            <p id={`infants-${itemId}-error`} className="field-inline-error" role="alert">
              <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
              <span>{errors.infants}</span>
            </p>
          ) : null}
        </div>
      </div>
      {options.length ? (
        <fieldset className="cart-option-fieldset">
          <legend>{copy.addOns}</legend>
          <div className="tour-addon-list">
            {options.map((option) => {
              const adultPrice = Number(option?.adult_price || 0);
              const childPrice = Number(option?.child_price || 0);
              return (
                <label key={option.id} className="tour-addon">
                  <input
                    name="options"
                    type="checkbox"
                    value={option.id}
                    defaultChecked={selectedOptionIds.includes(Number(option.id))}
                  />
                  <div className="tour-addon-content">
                    <span className="tour-addon-name">{option.name}</span>
                    <span className="tour-addon-price">
                      {format(adultPrice)} {copy.adults}
                      {childPrice ? ` · ${format(childPrice)} ${copy.children}` : ""}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>
        </fieldset>
      ) : null}
      <div className="editor-actions">
        <button className="btn-save-edits" type="submit" disabled={disabled}>
          {copy.saveEdits}
        </button>
        {onCancel && (
          <button className="btn-cancel-edit" type="button" onClick={onCancel}>
            {copy.cancel}
          </button>
        )}
      </div>
    </form>
  );
}

export function CartFlow({ checkout = false, locale = "en" }: { checkout?: boolean; locale?: Locale }) {
  const router = useRouter();
  const copy = uiCopy(locale);
  const tCopy = toastCopy(locale);
  const { selected, format } = useCurrency();
  const [state, setState] = useState<LoadState>("loading");
  const [message, setMessage] = useState("");
  const [cart, setCart] = useState<any[]>([]);
  const [checkoutData, setCheckoutData] = useState<any>(null);
  const [hasToken, setHasToken] = useState(false);
  const [coupon, setCoupon] = useState<any>(null);
  const [couponCode, setCouponCode] = useState("");
  const [editingItemId, setEditingItemId] = useState<string | number | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<"card" | "paypal">("card");
  const [bookingWithoutPayment, setBookingWithoutPayment] = useState<number | null>(null);
  const [bookingUnconfirmed, setBookingUnconfirmed] = useState(false);
  const [checkoutErrors, setCheckoutErrors] = useState<Record<string, string>>({});
  const checkoutLockedRef = useRef(false);
  const paymentNoticeRef = useRef<HTMLParagraphElement>(null);
  const couponRequestRef = useRef(0);
  const pendingCouponRequestRef = useRef<number | null>(null);
  // Entry signals (view_cart / begin_checkout) fire once per cart-page
  // identity (checkout flag + locale), only from the accepted cart load of
  // THAT identity - a checkout/locale change expires both the emitted marker
  // and the accepted snapshot, so reloads/StrictMode cannot duplicate signals
  // and old view rows can never emit under the new identity.
  const cartSignalEmittedRef = useRef(false);
  const cartListAcceptedRef = useRef(false);
  const cartEntryIdentityRef = useRef("");
  const cartLoadSeqRef = useRef(0);

  async function loadCart(tokenExists = hasToken) {
    const requestSeq = ++cartLoadSeqRef.current;
    setState("loading");
    try {
      const res = await fetchCartList(locale, tokenExists);
      // Only the newest request wins: a delayed response from a previous
      // identity must not overwrite the cart, re-accept it, or emit analytics.
      if (requestSeq !== cartLoadSeqRef.current) return null;
      const items = Array.isArray(res.data) ? res.data : null;
      if (!items || (res.status === false && (checkout || items.length === 0))) {
        throw new Error(res.status === false && res.message ? res.message : copy.messageError);
      }
      cartListAcceptedRef.current = res.status !== false;
      setCart(items);
      setState("success");
      if (items.length === 0) {
        setCheckoutErrors({});
        clearValidatedCoupon();
      }
      return items;
    } catch (error) {
      if (requestSeq !== cartLoadSeqRef.current) return null;
      setState("error");
      setMessage(messageFromError(error, copy.messageError));
      return null;
    }
  }

  useEffect(() => {
    const tokenExists = !!getCookie("sunpyramids-token");
    queueMicrotask(() => setHasToken(tokenExists));
    const raw = getCookie("sunpyramids-checkout-data");
    if (raw) {
      let parsed: any = null;
      try {
        parsed = JSON.parse(raw);
      } catch {
        parsed = null;
      }
      const data = parsed;
      queueMicrotask(() => {
        setCheckoutData(data);
        if (data?.discountID) {
          setCoupon({
            id: data.discountID,
            value: data.discountValue ?? undefined,
            discount_type: data.discountType ?? undefined,
          });
        }
      });
    }
    queueMicrotask(() => loadCart(tokenExists));
    return () => {
      couponRequestRef.current += 1;
      pendingCouponRequestRef.current = null;
      // Invalidate any in-flight cart/list immediately (view identity change
      // or unmount): a response arriving in the gap before the next queued
      // load starts must not be accepted, overwrite the cart, or emit under
      // the new identity.
      cartLoadSeqRef.current += 1;
      cartListAcceptedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkout, locale]);

  // Entry-signal identity: view changes reset the emitted marker AND expire
  // the accepted snapshot; the new view accepts only its own cart/list load.
  useEffect(() => {
    const identity = `${checkout}:${locale}`;
    if (cartEntryIdentityRef.current !== identity) {
      cartEntryIdentityRef.current = identity;
      cartSignalEmittedRef.current = false;
      cartListAcceptedRef.current = false;
    }
  }, [checkout, locale]);

  // Entry signal after the first accepted non-empty load: body success
  // (status !== false), not the shared UI success state. Money converts with
  // the same selected API currency the UI formats with; unloaded currency
  // omits monetary fields rather than mislabelling them.
  useEffect(() => {
    if (state !== "success" || cart.length === 0 || !cartListAcceptedRef.current) return;
    if (cartSignalEmittedRef.current) return;
    cartSignalEmittedRef.current = true;
    if (checkout) {
      emitBeginCheckout(cartAnalyticsInputs(cart), selected);
    } else {
      emitViewCart(cartAnalyticsInputs(cart), selected);
    }
  }, [cart, checkout, selected, state]);

  useEffect(() => {
    if (bookingWithoutPayment !== null) paymentNoticeRef.current?.focus();
  }, [bookingWithoutPayment]);

  async function clearCart() {
    setState("loading");
    try {
      const res = await apiDelete<ApiResponse>("cart/clear", locale);
      if (res.status === false) throw new Error(res.message || copy.messageError);
      // Snapshot the pre-clear rows, convert with the same currency the UI
      // shows, fire once after the confirmed mutation.
      notifyCartChanged();
      emitRemoveFromCart(cartAnalyticsInputs(cart), selected);
      setCart([]);
      setCheckoutErrors({});
      setState("success");
      setMessage(res.message || copy.clearAll);
      toast.success(res.message || tCopy.cartCleared);
      clearValidatedCoupon();
    } catch (error) {
      const errMsg = messageFromError(error, copy.messageError);
      setState("error");
      setMessage(errMsg);
      toast.error(errMsg);
    }
  }

  async function removeCartItem(item: any) {
    const removeId = cartRemoveIdentifier(item);
    if (!removeId) {
      setState("error");
      setMessage(copy.messageError);
      toast.error(copy.messageError);
      return;
    }
    setState("loading");
    try {
      const res = await apiDelete<ApiResponse>(`cart/remove/${removeId}`, locale, true);
      // Fire after the deletion is confirmed and before loadCart so a failing
      // refresh cannot lose the signal; the snapshot is the pre-mutation row.
      if (res.status !== false) {
        notifyCartChanged();
        const removed = cartItemAnalyticsInput(item);
        if (removed) emitRemoveFromCart([removed], selected);
      }
      await loadCart(hasToken);
      setMessage(res.message || copy.delete);
      if (res.status !== false) {
        toast.success(res.message || tCopy.tourRemoved);
      } else {
        toast.error(res.message || copy.messageError);
      }
    } catch (error) {
      const errMsg = messageFromError(error, copy.messageError);
      setState("error");
      setMessage(errMsg);
      toast.error(errMsg);
    }
  }

  async function editTourCartItem(event: FormEvent<HTMLFormElement>, item: any) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const tourId = item?.tour?.id;
    if (!tourId) return;
    setState("loading");
    try {
      const options = form.getAll("options")
        .map((value) => Number(value))
        .filter(Boolean);
      const res = await apiPost<ApiResponse>("cart/tours/append", {
        tour_id: tourId,
        start_date: String(form.get("startDate") || item.start_date || ""),
        adults: Number(form.get("adults") || item.adults || 1),
        children: Number(form.get("children") || item.children || 0),
        infants: Number(form.get("infants") || item.infants || 0),
        options,
      }, locale, hasToken);
      if (res.status !== false) notifyCartChanged();
      await loadCart(hasToken);
      setEditingItemId(null);
      setMessage(res.message || copy.saveEdits);
      if (res.status !== false) toast.success(res.message || tCopy.cartUpdated);
    } catch (error) {
      const errMsg = messageFromError(error, copy.messageError);
      setState("error");
      setMessage(errMsg);
      toast.error(errMsg);
    }
  }

  function rememberCoupon(id: number | string | null, coupon: any) {
    const nextCheckoutData = { ...(checkoutData || {}) };
    if (id === null) {
      delete nextCheckoutData.discountID;
      delete nextCheckoutData.discountValue;
      delete nextCheckoutData.discountType;
    } else {
      nextCheckoutData.discountID = id;
      nextCheckoutData.discountValue = couponValueFrom(coupon) || null;
      nextCheckoutData.discountType = couponTypeFrom(coupon);
    }
    setCheckoutData(nextCheckoutData);
    setCookie("sunpyramids-checkout-data", JSON.stringify(nextCheckoutData));
  }

  function clearValidatedCoupon() {
    couponRequestRef.current += 1;
    pendingCouponRequestRef.current = null;
    setCoupon(null);
    rememberCoupon(null, null);
  }

  async function applyCoupon(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!getCookie("sunpyramids-token")) {
      setHasToken(false);
      toast.error(tCopy.couponLoginRequired);
      return;
    }
    const code = couponCode.trim();
    if (!code) return;
    const requestSeq = ++couponRequestRef.current;
    pendingCouponRequestRef.current = requestSeq;
    setState("loading");
    try {
      const res = await apiGet<ApiResponse>(`coupons/${encodeURIComponent(code)}/validate`, locale, true);
      if (requestSeq !== couponRequestRef.current) return;
      pendingCouponRequestRef.current = null;
      const couponId = couponIdFrom(res.data);
      if (!couponId) {
        throw new Error(copy.messageError);
      }
      setCoupon(res.data);
      rememberCoupon(couponId, res.data);
      setState("success");
      setMessage(res.message || copy.discount);
      toast.success(res.message || tCopy.couponApplied);
    } catch (error) {
      if (requestSeq !== couponRequestRef.current) return;
      clearValidatedCoupon();
      const errMsg = messageFromError(error, copy.messageError);
      setState("error");
      setMessage(errMsg);
      toast.error(errMsg);
    }
  }

  function clearCheckoutError(key: string) {
    setCheckoutErrors((current) => {
      if (!(key in current)) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function handleCheckoutChange(event: FormEvent<HTMLFormElement>) {
    const target = event.target as HTMLElement | null;
    const keyById: Record<string, string> = {
      "checkout-fullName": "fullName",
      "checkout-email": "email",
      "checkout-phone": "phone",
      "checkout-country": "country",
      "checkout-state": "state",
      "checkout-payment-card": "paymentMethod",
      "checkout-payment-paypal": "paymentMethod",
    };
    const key = target?.id ? keyById[target.id] : undefined;
    if (key) clearCheckoutError(key);
  }

  async function checkoutSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (checkoutLockedRef.current || !cartListAcceptedRef.current || cart.length === 0) return;
    const formElement = event.currentTarget;
    const validationCopy = formValidationCopy(locale);
    const form = new FormData(formElement);
    const rawFullName = String(form.get("fullName") || "");
    const rawEmail = String(form.get("email") || "");
    const rawCountry = String(form.get("country") || "");
    const rawState = String(form.get("state") || "");
    const rawPaymentMethod = String(form.get("paymentMethod") || "");
    const phoneInput = formElement.querySelector<HTMLInputElement>("#checkout-phone");
    const phoneValue = phoneInput
      ? phoneInput.value.trim()
      : String(form.get("phone") || "").trim();

    const errors: Record<string, string> = {};
    if (!rawFullName.trim()) {
      errors.fullName = interpolateFieldMessage(validationCopy.enterField, { field: copy.fullName });
    }
    if (!rawEmail.trim()) {
      errors.email = interpolateFieldMessage(validationCopy.enterField, { field: copy.email });
    } else if (!isValidEmailValue(rawEmail)) {
      errors.email = validationCopy.invalidEmail;
    }
    if (!phoneValue) {
      errors.phone = interpolateFieldMessage(validationCopy.enterField, { field: copy.phone });
    } else if (phoneInput && !phoneInput.checkValidity()) {
      errors.phone = phoneInput.validationMessage || copy.enterValidPhone;
    }
    if (!rawCountry.trim()) {
      errors.country = interpolateFieldMessage(validationCopy.enterField, { field: copy.country });
    }
    if (!rawState.trim()) {
      errors.state = interpolateFieldMessage(validationCopy.enterField, { field: copy.state });
    }
    if (!rawPaymentMethod) {
      errors.paymentMethod = interpolateFieldMessage(validationCopy.selectField, {
        field: copy.paymentMethod,
      });
    }

    if (Object.keys(errors).length > 0) {
      setCheckoutErrors(errors);
      const firstId = {
        fullName: "checkout-fullName",
        email: "checkout-email",
        phone: "checkout-phone",
        country: "checkout-country",
        state: "checkout-state",
        paymentMethod: "checkout-payment-card",
      }[Object.keys(errors)[0]];
      if (firstId) focusInvalidControl(formElement, firstId);
      return;
    }
    setCheckoutErrors({});
    if (!selected) {
      const errMsg = "Currency options are temporarily unavailable. Please try again before checkout.";
      setState("error");
      setMessage(errMsg);
      toast.error(errMsg);
      return;
    }
    setState("loading");
    setMessage("");
    setBookingUnconfirmed(false);
    const fullName = rawFullName;
    const [firstName, ...lastParts] = fullName.split(" ");
    const paymentMethod = rawPaymentMethod || "card";
    const body: Record<string, unknown> = {
      first_name: firstName,
      last_name: lastParts.join(" ") || "none",
      phone: String(form.get("phone") || ""),
      email: String(form.get("email") || ""),
      country: String(form.get("country") || ""),
      state: String(form.get("state") || ""),
      pickup_location: String(form.get("pickupLocation") || ""),
      notes: String(form.get("note") || ""),
      payment_method: paymentMethod,
      currency_id: selected.id,
      coupon_id: couponIdFrom(coupon) || checkoutData?.discountID || undefined,
    };
    if (paymentMethod === "card") {
      body.payment_method_id = CARD_PAYMENT_METHOD_ID;
    }
    // Lock before sending and keep the form locked once the API confirms a booking.
    checkoutLockedRef.current = true;
    let acceptedBookingId: number | null = null;
    let openingPayment = false;

    try {
      const res = await apiPost<ApiResponse<{ payment?: { redirect?: { location?: string } }; booking?: { id?: number } }>>("bookings", body, locale, true);
      const bookingId = res.data?.booking?.id;
      // Emit once per accepted checkout (real booking id + body success) with
      // the chosen method, before any gateway redirect; failures stay silent.
      if (res.status !== false && typeof bookingId === "number" && Number.isSafeInteger(bookingId) && bookingId > 0) {
        acceptedBookingId = bookingId;
        notifyCartChanged();
        emitAddPaymentInfo(
          cartAnalyticsInputs(cart),
          selected,
          paymentMethod === "paypal" ? "paypal" : "card",
        );
      }
      const redirect = res.data?.payment?.redirect?.location;
      if (redirect && isAllowedPaymentRedirect(redirect)) {
        toast.success(res.message || tCopy.bookingCreated);
        window.location.href = redirect;
        openingPayment = true;
        return;
      }
      if (redirect && acceptedBookingId === null) throw new Error("Payment redirect URL was not approved.");
      setBookingUnconfirmed(res.status !== false && acceptedBookingId === null);
      setState("success");
      setMessage(res.message || copy.checkout);
      if (acceptedBookingId !== null || res.status !== false) {
        toast.success(res.message || tCopy.bookingCreated);
      }
    } catch (error) {
      // Laravel can return 400 from the gateway after the booking transaction committed.
      const errMsg = messageFromError(error, copy.messageError);
      setBookingUnconfirmed(!(error instanceof ApiClientError) || error.status === 400 || error.status >= 500);
      setState("error");
      setMessage(errMsg);
      toast.error(errMsg);
    } finally {
      if (!openingPayment) {
        if (acceptedBookingId === null) {
          checkoutLockedRef.current = false;
        } else {
          setBookingWithoutPayment(acceptedBookingId);
        }
      }
    }
  }

  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + (cartItemTotal(item) ?? 0), 0);
  }, [cart]);

  const couponType = couponTypeFrom(coupon);
  const discountPercent = couponValueFrom(coupon);
  const discountAmount = couponDiscount(coupon, subtotal);
  const grandTotal = Math.max(0, subtotal - discountAmount);
  const [beforeCouponSignIn, afterCouponSignIn] = copy.couponSignIn.split("{signIn}");

  const orderSummaryAside = (
    <aside className="commerce-aside">
      <div className="order-summary-card">
        <div className="summary-header">
          <h2>{copy.summary}</h2>
          <span className="summary-item-badge">
            {cart.length} {cart.length === 1 ? copy.cartItem : copy.cartItems}
          </span>
        </div>

        {cart.length > 0 ? (
          <div className="summary-items-list">
            {cart.map((item, idx) => {
              const itemTotal = cartItemTotal(item);
              const isRental = item.type === "rental";
              const rental = isRental ? rentalCartDetails(item) : null;
              const title = isRental ? item.car_type || item.title || item.name || copy.rentCar
                : item.tour?.title || item.title || item.name || `${copy.cart} ${idx + 1}`;
              const travelersText = cartTravelersText(item, copy);
              return (
                <div key={item.id || idx} className="summary-item-row">
                  <div className="item-info">
                    <span className="item-name">{title}</span>
                    <span className="item-sub">
                      {[rental?.route, rental ? rental.schedule : item.start_date && String(item.start_date).slice(0, 10), travelersText].filter(Boolean).join(" · ")}
                    </span>
                  </div>
                  <div className="item-price">
                    {itemTotal !== null ? format(itemTotal) : "—"}
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}

        <div className="summary-calculations">
          <div className="calc-row">
            <span>{copy.subtotal}</span>
            <strong>{format(subtotal)}</strong>
          </div>

          {discountAmount > 0 ? (
            <div className="calc-row discount-row">
              <span>{copy.discount}{couponType !== "fixed" ? ` (${discountPercent}%)` : ""}</span>
              <strong>-{format(discountAmount)}</strong>
            </div>
          ) : null}

          <div className="calc-divider" />

          <div className="total-row">
            <div className="total-label">
              <strong>{copy.total}</strong>
            </div>
            <span className="total-amount">{format(grandTotal)}</span>
          </div>
        </div>

        {cart.length > 0 && bookingWithoutPayment === null ? (
          <div className="summary-coupon-area">
            {hasToken ? (
              <form className="coupon-input-group" onSubmit={applyCoupon}>
                <input
                  name="couponCode"
                  placeholder={copy.addCouponCode}
                  value={couponCode}
                  onChange={(event) => {
                    const wasValidatingCoupon = pendingCouponRequestRef.current !== null;
                    couponRequestRef.current += 1;
                    pendingCouponRequestRef.current = null;
                    if (coupon || checkoutData?.discountID) clearValidatedCoupon();
                    if (wasValidatingCoupon) setState("success");
                    setCouponCode(event.target.value);
                  }}
                  aria-label={copy.addCouponCode}
                />
                <button
                  className="btn-apply-coupon"
                  type="submit"
                  disabled={state === "loading" || !couponCode.trim()}
                >
                  {copy.apply}
                </button>
              </form>
            ) : (
              <p className="coupon-sign-in">
                {beforeCouponSignIn}<Link href={withLocale("/auth/sign-in", locale)}>{copy.signIn}</Link>{afterCouponSignIn}
              </p>
            )}
            {discountAmount > 0 ? (
              <div className="applied-coupon-pill">
                <span>✓ {copy.discount} {couponType === "fixed" ? format(discountPercent) : `${discountPercent}%`}</span>
              </div>
            ) : null}
            {state === "error" && message && !checkout ? (
              <p className="coupon-error-text" role="alert">{message}</p>
            ) : null}
          </div>
        ) : null}

        {!checkout && cart.length > 0 ? (
          <div className="summary-actions-area">
            <Link className="btn-proceed-checkout" href={withLocale("/cart/checkout", locale)}>
              {copy.checkout} →
            </Link>
          </div>
        ) : null}

        <div className="summary-concierge-help">
          <span className="concierge-title">{copy.contactInfo}</span>
          <div className="concierge-links">
            <a
              href={siteContact.whatsapp.contactUrl}
              target="_blank"
              rel="noreferrer"
              className="whatsapp-link"
              aria-label={`WhatsApp ${siteContact.whatsapp.display}`}
            >
              <span>💬 WhatsApp</span>
            </a>
            <span>·</span>
            {siteContact.phones[0] ? (
              <a href={siteContact.phones[0].href} aria-label={`Call ${siteContact.phones[0].display}`}>
                <span>📞 {siteContact.phones[0].display}</span>
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </aside>
  );

  if (checkout) {
    const emptyCheckoutCart = state === "success" && cart.length === 0;
    const hideCheckoutFields = bookingWithoutPayment !== null || emptyCheckoutCart;
    const bookingsLink = hasToken ? (
      <Link className="btn-outline" href={withLocale("/profile/bookings", locale)}>{copy.myBookings}</Link>
    ) : null;
    const contactLink = <Link className="btn-outline" href={withLocale("/contact-us", locale)}>{copy.contact}</Link>;

    return (
      <div className="commerce-layout">
        <div className="commerce-main">
          <form className="checkout-form-container" noValidate onSubmit={checkoutSubmit} onChange={handleCheckoutChange}>
            {/* Step 1: Lead Traveler */}
            <section className="checkout-section-card" hidden={hideCheckoutFields}>
              <div className="section-header">
                <span className="step-number">1</span>
                <h2>{copy.billingDetails}</h2>
              </div>
              <div className="form-grid-two-col">
                <div className={`form-group${checkoutErrors.fullName ? " is-invalid" : ""}`}>
                  <label htmlFor="checkout-fullName">{copy.fullName} <span className="req">*</span></label>
                  <input
                    id="checkout-fullName"
                    name="fullName"
                    placeholder={copy.fullName}
                    required
                    aria-invalid={Boolean(checkoutErrors.fullName) || undefined}
                    aria-describedby={checkoutErrors.fullName ? "checkout-fullName-error" : undefined}
                    onChange={() => clearCheckoutError("fullName")}
                  />
                  {checkoutErrors.fullName ? (
                    <p id="checkout-fullName-error" className="field-inline-error" role="alert">
                      <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                      <span>{checkoutErrors.fullName}</span>
                    </p>
                  ) : null}
                </div>
                <div className={`form-group${checkoutErrors.email ? " is-invalid" : ""}`}>
                  <label htmlFor="checkout-email">{copy.email} <span className="req">*</span></label>
                  <input
                    id="checkout-email"
                    name="email"
                    type="email"
                    placeholder={copy.email}
                    required
                    aria-invalid={Boolean(checkoutErrors.email) || undefined}
                    aria-describedby={checkoutErrors.email ? "checkout-email-error" : undefined}
                    onChange={() => clearCheckoutError("email")}
                  />
                  {checkoutErrors.email ? (
                    <p id="checkout-email-error" className="field-inline-error" role="alert">
                      <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                      <span>{checkoutErrors.email}</span>
                    </p>
                  ) : null}
                </div>
                <div className={`form-group${checkoutErrors.phone ? " is-invalid" : ""}`}>
                  <label htmlFor="checkout-phone">{copy.phone} <span className="req">*</span></label>
                  <ApiPhoneCountryInput
                    id="checkout-phone"
                    locale={locale}
                    required
                    invalid={Boolean(checkoutErrors.phone)}
                    describedBy={checkoutErrors.phone ? "checkout-phone-error" : undefined}
                  />
                  {checkoutErrors.phone ? (
                    <p id="checkout-phone-error" className="field-inline-error" role="alert">
                      <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                      <span>{checkoutErrors.phone}</span>
                    </p>
                  ) : null}
                </div>
                <div className={`form-group${checkoutErrors.country ? " is-invalid" : ""}`}>
                  <label htmlFor="checkout-country">{copy.country} <span className="req">*</span></label>
                  <input
                    id="checkout-country"
                    name="country"
                    placeholder={copy.country}
                    required
                    aria-invalid={Boolean(checkoutErrors.country) || undefined}
                    aria-describedby={checkoutErrors.country ? "checkout-country-error" : undefined}
                    onChange={() => clearCheckoutError("country")}
                  />
                  {checkoutErrors.country ? (
                    <p id="checkout-country-error" className="field-inline-error" role="alert">
                      <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                      <span>{checkoutErrors.country}</span>
                    </p>
                  ) : null}
                </div>
                <div className={`form-group${checkoutErrors.state ? " is-invalid" : ""}`}>
                  <label htmlFor="checkout-state">{copy.state} <span className="req">*</span></label>
                  <input
                    id="checkout-state"
                    name="state"
                    placeholder={copy.state}
                    required
                    aria-invalid={Boolean(checkoutErrors.state) || undefined}
                    aria-describedby={checkoutErrors.state ? "checkout-state-error" : undefined}
                    onChange={() => clearCheckoutError("state")}
                  />
                  {checkoutErrors.state ? (
                    <p id="checkout-state-error" className="field-inline-error" role="alert">
                      <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                      <span>{checkoutErrors.state}</span>
                    </p>
                  ) : null}
                </div>
                <div className="form-group">
                  <label htmlFor="checkout-pickupLocation">{copy.pickupLocation}</label>
                  <input id="checkout-pickupLocation" name="pickupLocation" placeholder={copy.pickupLocation} />
                </div>
              </div>
            </section>

            {/* Step 2: Payment Method */}
            <section className="checkout-section-card" hidden={hideCheckoutFields}>
              <div className="section-header">
                <span className="step-number">2</span>
                <h2>{copy.paymentMethod}</h2>
              </div>
              <div
                className={`payment-methods-stack${checkoutErrors.paymentMethod ? " is-invalid" : ""}`}
                role="radiogroup"
                aria-label={copy.paymentMethod}
                aria-invalid={Boolean(checkoutErrors.paymentMethod) || undefined}
                aria-describedby={checkoutErrors.paymentMethod ? "checkout-paymentMethod-error" : undefined}
              >
                <label className={`payment-method-card ${selectedPayment === "card" ? "is-selected" : ""}`}>
                  <input
                    id="checkout-payment-card"
                    type="radio"
                    name="paymentMethod"
                    value="card"
                    checked={selectedPayment === "card"}
                    onChange={() => {
                      setSelectedPayment("card");
                      clearCheckoutError("paymentMethod");
                    }}
                    required
                  />
                  <div className="payment-method-details">
                    <div className="payment-method-top">
                      <span className="method-name">{copy.card}</span>
                    </div>
                  </div>
                </label>

                <label className={`payment-method-card ${selectedPayment === "paypal" ? "is-selected" : ""}`}>
                  <input
                    id="checkout-payment-paypal"
                    type="radio"
                    name="paymentMethod"
                    value="paypal"
                    checked={selectedPayment === "paypal"}
                    onChange={() => {
                      setSelectedPayment("paypal");
                      clearCheckoutError("paymentMethod");
                    }}
                    required
                  />
                  <div className="payment-method-details">
                    <div className="payment-method-top">
                      <span className="method-name">{copy.paypal}</span>
                    </div>
                  </div>
                </label>
              </div>
              {checkoutErrors.paymentMethod ? (
                <p id="checkout-paymentMethod-error" className="field-inline-error" role="alert">
                  <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                  <span>{checkoutErrors.paymentMethod}</span>
                </p>
              ) : null}
            </section>

            {/* Step 3: Special Requests & Notes */}
            <section className="checkout-section-card" hidden={hideCheckoutFields}>
              <div className="section-header">
                <span className="step-number">3</span>
                <h2>{copy.note}</h2>
              </div>
              <div className="form-group full-width">
                <label htmlFor="checkout-note">{copy.note}</label>
                <textarea
                  id="checkout-note"
                  name="note"
                  placeholder={copy.note}
                  rows={4}
                />
              </div>
            </section>

            {/* Submit Action Bar */}
            <div className="checkout-submit-bar">
              {bookingWithoutPayment !== null ? (
                <div className="checkout-payment-notice">
                  <p ref={paymentNoticeRef} role="status" tabIndex={-1}>
                    {checkoutHandoffMessage(locale, bookingWithoutPayment)}
                  </p>
                  <div className="checkout-notice-actions">
                    {bookingsLink}
                    {contactLink}
                  </div>
                </div>
              ) : emptyCheckoutCart ? (
                <div className="checkout-payment-notice">
                  <p role="status">{copy.emptyCart}</p>
                  <div className="checkout-notice-actions">
                    {bookingsLink}
                    <Link className="btn-outline" href={withLocale("/trips", locale)}>{copy.exploreTours}</Link>
                  </div>
                </div>
              ) : (
                <>
                  {bookingUnconfirmed ? (
                    <div className="checkout-payment-notice">
                      <p role="status">{checkoutUnconfirmedMessage[locale]}</p>
                      <div className="checkout-notice-actions">
                        {bookingsLink}
                        {contactLink}
                      </div>
                    </div>
                  ) : null}
                  <button
                    className="btn-checkout-submit"
                    type="submit"
                    disabled={state === "loading" || cart.length === 0 || !selected}
                  >
                    {state === "loading" ? (
                      <>
                        <span className="spinner" aria-hidden="true" />
                        <span>{cart.length === 0 ? copy.loadingCart : copy.checkoutLoading}</span>
                      </>
                    ) : (
                      <span>{copy.checkoutNow} →</span>
                    )}
                  </button>

                  {!selected && state !== "loading" ? (
                    <div className="checkout-error-banner" role="alert">
                      Currency options are temporarily unavailable. Checkout is paused.
                    </div>
                  ) : null}

                  {message && state === "error" ? (
                    <div className="checkout-error-banner" role="alert">
                      {message}
                    </div>
                  ) : null}
                </>
              )}
            </div>
          </form>
        </div>

        {orderSummaryAside}
      </div>
    );
  }

  return (
    <div className="commerce-layout">
      <div className="commerce-main">
        {state === "loading" && cart.length === 0 ? (
          <div className="cart-empty-card">
            <p className="muted">{copy.loadingCart}</p>
          </div>
        ) : null}

        {state === "success" && cart.length === 0 ? (
          <div className="cart-empty-card">
            <div className="cart-empty-icon" aria-hidden="true">🛒</div>
            <h2>{copy.emptyCartTitle}</h2>
            <p className="muted">{copy.emptyCart}</p>
            <Link className="btn-explore-tours" href={withLocale("/trips", locale)}>
              {copy.exploreTours} →
            </Link>
          </div>
        ) : null}

        {state === "error" && cart.length === 0 ? (
          <div className="cart-empty-card">
            <p className="form-message error" role="alert">{message}</p>
          </div>
        ) : null}

        {cart.length > 0 ? (
          <>
            <div className="cart-header-bar">
              <div className="cart-count-badge">
                <span>{copy.cart}</span>
                <span className="count-pill">{cart.length}</span>
              </div>
              <button
                className="btn-clear-cart"
                type="button"
                onClick={clearCart}
                disabled={state === "loading"}
              >
                <span>🗑️</span> {copy.clearAll}
              </button>
            </div>

            <div className="cart-items-stack" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {cart.map((item, index) => {
                const itemTotal = cartItemTotal(item);
                const isTour = item.type === "tour" || !!item.tour;
                const isRental = item.type === "rental";
                const rental = isRental ? rentalCartDetails(item) : null;
                const itemId = item.id || item.tour?.id || index;
                const isEditing = editingItemId === itemId;
                const editorId = `cart-editor-${itemId}`;
                const title = isRental ? item.car_type || item.title || item.name || copy.rentCar
                  : item.tour?.title || item.title || item.name || `${copy.cart} ${index + 1}`;
                const imageSrc = (isRental ? item.car_image || item.image : item.tour?.image || item.image) || "/images/Cairo_Egypt_Unsplash.webp";
                const schedule = rental ? rental.schedule : item.start_date && String(item.start_date).slice(0, 10);
                return (
                  <article key={itemId} className="cart-item-card">
                    <div className="cart-item-main">
                      <div className="cart-item-thumb">
                        <Image
                          src={imageSrc}
                          alt={title}
                          width={140}
                          height={100}
                          style={{ objectFit: "cover", width: "100%", height: "100%" }}
                        />
                      </div>

                      <div className="cart-item-info">
                        <span className="cart-item-badge">
                          {isTour ? copy.tours : copy.rentCar}
                        </span>
                        <h2 className="cart-item-title">
                          {item.tour?.slug ? (
                            <Link href={withLocale(`/tours/${item.tour.slug}`, locale)}>
                              {title}
                            </Link>
                          ) : (
                            <span>{title}</span>
                          )}
                        </h2>

                        <div className="cart-item-meta">
                          {rental?.route ? <span className="meta-chip">{rental.route}</span> : null}
                          {schedule ? (
                            <span className="meta-chip">
                              📅 {schedule}
                            </span>
                          ) : null}
                          <span className="meta-chip">
                            👥 {cartTravelersText(item, copy)}
                          </span>
                        </div>

                        {Array.isArray(item.options) && item.options.length > 0 ? (
                          <div className="cart-item-options-list">
                            {item.options.map((opt: any) => (
                              <span key={opt.id} className="option-tag">
                                + {opt.name}
                              </span>
                            ))}
                          </div>
                        ) : null}
                      </div>

                      <div className="cart-item-pricing">
                        <span className="price-amount">
                          {itemTotal !== null ? format(itemTotal) : "—"}
                        </span>
                      </div>
                    </div>

                    <div className="cart-item-actions-bar">
                      {isTour ? (
                        <button
                          className={`btn-toggle-editor${isEditing ? " is-open" : ""}`}
                          type="button"
                          onClick={() => setEditingItemId(isEditing ? null : itemId)}
                          aria-expanded={isEditing}
                          aria-controls={isEditing ? editorId : undefined}
                        >
                          <Pencil size={14} className="editor-trigger-icon" aria-hidden="true" />
                          <span>{copy.editAddOns}</span>
                          <ChevronDown size={15} className={`chevron-icon${isEditing ? " is-open" : ""}`} aria-hidden="true" />
                        </button>
                      ) : <span />}

                      <button
                        className="btn-remove-item"
                        type="button"
                        onClick={() => removeCartItem(item)}
                        disabled={state === "loading"}
                        aria-label={`${copy.delete} ${title}`}
                      >
                        <span>✕</span> {copy.delete}
                      </button>
                    </div>

                    {isTour && isEditing ? (
                      <CartTourEditor
                        item={item}
                        locale={locale}
                        disabled={state === "loading"}
                        panelId={editorId}
                        onSubmit={editTourCartItem}
                        onCancel={() => setEditingItemId(null)}
                      />
                    ) : null}
                  </article>
                );
              })}
            </div>
          </>
        ) : null}

        {message && state !== "error" ? (
          <p className="form-message" style={{ marginTop: "1rem" }}>{message}</p>
        ) : null}
      </div>

      {orderSummaryAside}
    </div>
  );
}

type PlannerTiming =
  | { type: "exact_time"; startDate?: string; endDate?: string }
  | { type: "approx_time"; month?: string }
  | { type: "not_sure"; days?: string };

const defaultPlannerTiming: PlannerTiming = { type: "exact_time" };

function plannerDateFromQuery(value: string | null, today: string) {
  const date = value ? parseLocalCalendarDate(value) : null;
  return value && date && formatCalendarDate(date.date) === value && value >= today ? value : undefined;
}

function plannerTimingFromQuery(params: Pick<URLSearchParams, "get">): PlannerTiming {
  const type = params.get("type");

  if (type === "notSureYet") {
    const days = Number(params.get("days"));
    return { type: "not_sure", days: Number.isSafeInteger(days) && days >= 1 ? String(days) : undefined };
  }

  const today = new Date().toISOString().slice(0, 10);

  if (type === "approximateTime") {
    const month = params.get("month");
    const validMonth = month && /^\d{4}-(0[1-9]|1[0-2])$/.test(month) && month >= today.slice(0, 7);
    return { type: "approx_time", month: validMonth ? month : undefined };
  }

  if (type === "existTime") {
    const startDate = plannerDateFromQuery(params.get("from"), today);
    const endDate = plannerDateFromQuery(params.get("to"), startDate ?? today);
    return { type: "exact_time", startDate, endDate };
  }

  return defaultPlannerTiming;
}

export function MakeYourTripRequestFlow({ locale = "en" }: { locale?: Locale }) {
  const params = useSearchParams();
  const timing = params ? plannerTimingFromQuery(params) : defaultPlannerTiming;
  return <PlannerRequestFlow key={JSON.stringify(timing)} route="make-your-trip" locale={locale} initialTripTiming={timing} />;
}

function PlannerExactDates({
  locale,
  initialStartDate = "",
  initialEndDate = "",
  errors = {},
  onClearError,
}: {
  locale: Locale;
  initialStartDate?: string;
  initialEndDate?: string;
  errors?: Record<string, string>;
  onClearError?: (key: string) => void;
}) {
  const labels = plannerCopy(locale);
  const today = new Date().toISOString().split("T")[0];
  const [startDate, setStartDate] = useState(initialStartDate);
  const [endDate, setEndDate] = useState(initialEndDate);

  function changeStartDate(nextStart: string) {
    setStartDate(nextStart);
    if (endDate && nextStart > endDate) setEndDate("");
    onClearError?.("startDate");
  }

  return (
    <div className="planner-input-grid">
      <div className={`planner-field${errors.startDate ? " is-invalid" : ""}`}>
        <label htmlFor="planner-start-date">
          <span>{labels.startDate}<span className="required-mark">*</span></span>
        </label>
        <div className="input-wrap">
          <FlowbiteDatepicker
            locale={locale}
            id="planner-start-date"
            name="startDate"
            placeholder={labels.startDate}
            value={startDate}
            onChange={changeStartDate}
            minDate={today}
            required
            invalid={Boolean(errors.startDate)}
            describedBy={errors.startDate ? "planner-start-date-error" : undefined}
          />
        </div>
        {errors.startDate ? (
          <p id="planner-start-date-error" className="field-inline-error" role="alert">
            <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
            <span>{errors.startDate}</span>
          </p>
        ) : null}
      </div>
      <div className={`planner-field${errors.endDate ? " is-invalid" : ""}`}>
        <label htmlFor="planner-end-date">
          <span>{labels.endDate}<span className="required-mark">*</span></span>
        </label>
        <div className="input-wrap">
          <FlowbiteDatepicker
            locale={locale}
            id="planner-end-date"
            name="endDate"
            placeholder={labels.endDate}
            value={endDate}
            onChange={(date) => {
              setEndDate(date);
              onClearError?.("endDate");
            }}
            minDate={startDate || today}
            defaultViewDate={startDate}
            required
            invalid={Boolean(errors.endDate)}
            describedBy={errors.endDate ? "planner-end-date-error" : undefined}
          />
        </div>
        {errors.endDate ? (
          <p id="planner-end-date-error" className="field-inline-error" role="alert">
            <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
            <span>{errors.endDate}</span>
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function PlannerRequestFlow({ route, locale = "en", initialTripTiming = defaultPlannerTiming }: { route: "make-your-trip" | "rent-car"; locale?: Locale; initialTripTiming?: PlannerTiming }) {
  const router = useRouter();
  const { selected } = useCurrency();
  const copy = uiCopy(locale);
  const tCopy = toastCopy(locale);
  const labels = plannerCopy(locale);
  const travelerLabels = bookingCopy(locale);
  const isCar = route === "rent-car";

  // Interactive Form State (defaults matching baseline)
  const [tripType, setTripType] = useState<PlannerTiming["type"]>(initialTripTiming.type);
  const [carType, setCarType] = useState<"oneWay" | "roundTrip">("oneWay");
  const [rentalPickupDate, setRentalPickupDate] = useState("");
  const [rentalPickupTime, setRentalPickupTime] = useState("");
  const [rentalReturnDate, setRentalReturnDate] = useState("");
  const [adults, setAdults] = useState<number>(1);
  const [children, setChildren] = useState<number>(0);
  const [infants, setInfants] = useState<number>(0);

  const [state, setState] = useState<LoadState>("idle");
  const [message, setMessage] = useState("");
  const [locations, setLocations] = useState<any[]>([]);
  const [destinations, setDestinations] = useState<any[]>([]);
  const [countries, setCountries] = useState<PhoneCountry[]>([]);
  const [countryLoadState, setCountryLoadState] = useState<PhoneCountryLoadState>("loading");
  const [locationLoadState, setLocationLoadState] = useState<PhoneCountryLoadState>("loading");
  const [destinationLoadState, setDestinationLoadState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [pickupLocationId, setPickupLocationId] = useState("");
  const [destinationId, setDestinationId] = useState("");
  const [routeFeedback, setRouteFeedback] = useState<{ message: string; available: boolean; route?: RentalRoute } | null>(null);
  const [plannerErrors, setPlannerErrors] = useState<Record<string, string>>({});
  const routeRequestVersion = useRef(0);
  const rentalSubmitLocked = useRef(false);
  const isRentalOverCapacity = Boolean(
    isCar &&
    routeFeedback?.available &&
    resolveRentalBand(routeFeedback.route, pickupLocationId, destinationId, adults + children).overCapacity,
  );

  function clearPlannerError(key: string) {
    setPlannerErrors((current) => {
      if (!(key in current)) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function handlePlannerChange(event: FormEvent<HTMLFormElement>) {
    const target = event.target as HTMLElement | null;
    const keyById: Record<string, string> = {
      "planner-pickup-loc": "pickupLocationId",
      "planner-drop-loc": "destinationId",
      "planner-pickup-date": "pickupDate",
      "planner-pickup-time": "pickupTime",
      "planner-return-date": "returnDate",
      "planner-return-time": "returnTime",
      "planner-start-date": "startDate",
      "planner-end-date": "endDate",
      "planner-month": "month",
      "planner-days": "days",
      "planner-days-open": "days",
      "planner-fullname": "fullName",
      "planner-email": "email",
      "planner-phone": "phone",
      "planner-nationality": "nationality",
    };
    const key = target?.id
      ? keyById[target.id]
      : (target as HTMLInputElement | null)?.name === "days"
      ? "days"
      : undefined;
    if (key) clearPlannerError(key);
  }

  useEffect(() => {
    let active = true;
    apiGet<ApiResponse<PhoneCountry[]>>("countries", locale, false)
      .then(res => Array.isArray(res.data) ? res.data : [])
      .catch(() => [])
      .then(rows => {
        if (!active) return;
        setCountries(rows);
        setCountryLoadState(rows.length ? "ready" : "error");
      });

    if (isCar) {
      apiGet<ApiResponse<{ data?: any[] }>>("locations?page_limit=200&order_by=id,asc", locale, false)
        .then(res => Array.isArray(res.data?.data) ? res.data.data : [])
        .catch(() => [])
        .then(rows => {
          if (!active) return;
          setLocations(rows);
          setLocationLoadState(rows.length ? "ready" : "error");
        });
    }
    return () => { active = false; };
  }, [isCar, locale]);

  function clearRentalError() {
    if (isCar && state === "error") {
      setState("idle");
      setMessage("");
    }
  }

  async function loadRentalDestinations(pickupId: string) {
    const version = ++routeRequestVersion.current;
    setPickupLocationId(pickupId);
    setDestinationId("");
    setDestinations([]);
    setRouteFeedback(null);
    clearRentalError();
    if (!pickupId) {
      setDestinationLoadState("idle");
      return;
    }
    setDestinationLoadState("loading");
    try {
      const res = await apiPost<ApiResponse<any[]>>("car/rental/available/destinations", {
        pickup_location_id: Number(pickupId),
      }, locale);
      if (version === routeRequestVersion.current) {
        const rows = Array.isArray(res.data) ? res.data : [];
        setDestinations(rows);
        setDestinationLoadState(res.status === false ? "error" : "ready");
      }
    } catch {
      if (version === routeRequestVersion.current) {
        setDestinations([]);
        setDestinationLoadState("error");
      }
    }
  }

  async function loadRentalRoute(destId: string) {
    const version = ++routeRequestVersion.current;
    setDestinationId(destId);
    setRouteFeedback(null);
    clearRentalError();
    if (!pickupLocationId || !destId) return;
    try {
      const res = await apiPost<ApiResponse<RentalRoute>>("car/rental/search/for/route", {
        pickup_location_id: Number(pickupLocationId),
        destination_id: Number(destId),
      }, locale);
      if (version === routeRequestVersion.current) {
        const available = res.status !== false;
        setRouteFeedback({ available, route: res.data, message: available ? labels.routeAvailable : res.message || copy.messageError });
      }
    } catch (error) {
      if (version === routeRequestVersion.current) {
        setRouteFeedback({ available: false, message: messageFromError(error, copy.messageError) });
      }
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isCar && rentalSubmitLocked.current) return;
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const validationCopy = formValidationCopy(locale);
    const nextErrors: Record<string, string> = {};
    const requireField = (key: string, value: string, label: string, select = false) => {
      if (!value) {
        nextErrors[key] = interpolateFieldMessage(
          select ? validationCopy.selectField : validationCopy.enterField,
          { field: label },
        );
      }
    };
    const phoneInput = formElement.querySelector<HTMLInputElement>('[id="planner-phone"]');

    if (isCar) {
      const roundTrip = form.get("type") === "roundTrip";
      requireField("pickupLocationId", String(form.get("pickupLocationId") || ""), copy.pickupLocation || "Pickup Location", true);
      requireField("destinationId", String(form.get("destinationId") || ""), copy.dropoffLocation || "Destination / Dropoff", true);
      requireField("pickupDate", String(form.get("pickupDate") || ""), labels.pickupDate, true);
      requireField("pickupTime", String(form.get("pickupTime") || ""), labels.pickupTime);
      if (roundTrip) {
        requireField("returnDate", String(form.get("returnDate") || ""), labels.returnDate, true);
        requireField("returnTime", String(form.get("returnTime") || ""), labels.returnTime);
      }
    } else if (tripType === "exact_time") {
      requireField("startDate", String(form.get("startDate") || ""), labels.startDate, true);
      requireField("endDate", String(form.get("endDate") || ""), labels.endDate, true);
    } else if (tripType === "approx_time") {
      requireField("month", String(form.get("month") || ""), labels.expectedMonth, true);
      const days = Number(form.get("days"));
      if (!days || days < 1) {
        nextErrors.days = interpolateFieldMessage(validationCopy.minValue, { min: 1 });
      }
    } else {
      const days = Number(form.get("days"));
      if (!days || days < 1) {
        nextErrors.days = interpolateFieldMessage(validationCopy.minValue, { min: 1 });
      }
    }

    requireField("fullName", String(form.get("fullName") || "").trim(), copy.fullName || "Full Name");
    const email = String(form.get("email") || "").trim();
    if (!email) {
      nextErrors.email = interpolateFieldMessage(validationCopy.enterField, { field: copy.email || "Email Address" });
    } else if (!isValidEmailValue(email)) {
      nextErrors.email = validationCopy.invalidEmail;
    }
    const phoneValue = phoneInput ? phoneInput.value.trim() : String(form.get("phone") || "").trim();
    if (!phoneValue) {
      nextErrors.phone = interpolateFieldMessage(validationCopy.enterField, { field: copy.phone || "Phone Number" });
    } else if (phoneInput && !phoneInput.checkValidity()) {
      nextErrors.phone = copy.enterValidPhone;
    }
    requireField("nationality", String(form.get("nationality") || ""), copy.nationality || "Nationality", true);

    if (Object.keys(nextErrors).length > 0) {
      setPlannerErrors(nextErrors);
      const firstKey = Object.keys(nextErrors)[0];
      const firstId = {
        pickupLocationId: "planner-pickup-loc",
        destinationId: "planner-drop-loc",
        pickupDate: "planner-pickup-date",
        pickupTime: "planner-pickup-time",
        returnDate: "planner-return-date",
        returnTime: "planner-return-time",
        startDate: "planner-start-date",
        endDate: "planner-end-date",
        month: "planner-month",
        days: tripType === "not_sure" ? "planner-days-open" : "planner-days",
        fullName: "planner-fullname",
        email: "planner-email",
        phone: "planner-phone",
        nationality: "planner-nationality",
      }[firstKey];
      if (firstId) focusInvalidControl(formElement, firstId);
      return;
    }
    setPlannerErrors({});
    if (countryLoadState !== "ready") {
      const errMsg = copy.countryCodesUnavailable;
      setState("error");
      setMessage(errMsg);
      toast.error(errMsg);
      return;
    }
    if (isRentalOverCapacity) {
      const errMsg = rentalCapacityWarning(locale);
      setState("error");
      setMessage(errMsg);
      toast.error(errMsg);
      return;
    }
    setState("loading");
    setMessage("");
    if (isCar) rentalSubmitLocked.current = true;

    try {
      if (isCar) {
        if (!selected) {
          throw new Error(labels.rentalCurrencyUnavailable);
        }
        const pickupDate = String(form.get("pickupDate") || "");
        const pickupTime = String(form.get("pickupTime") || "");
        const returnDate = String(form.get("returnDate") || "");
        const returnTime = String(form.get("returnTime") || "");
        const roundTrip = form.get("type") === "roundTrip";
        if (roundTrip) {
          if (!returnDate || !returnTime) throw new Error(labels.returnRequired);
          if (returnDate < pickupDate || (returnDate === pickupDate && returnTime < pickupTime)) {
            throw new Error(labels.returnBeforePickup);
          }
        }
        const pickupId = String(form.get("pickupLocationId") || "");
        const dropId = String(form.get("destinationId") || "");
        const routeResult = await apiPost<ApiResponse>("car/rental/search/for/route", {
          pickup_location_id: Number(pickupId),
          destination_id: Number(dropId),
        }, locale);
        if (routeResult.status === false) throw new Error(routeResult.message || copy.messageError);
        const body: Record<string, unknown> = {
          pickup_location_id: pickupId,
          destination_id: dropId,
          pickup_date: pickupDate,
          pickup_time: pickupTime,
          oneway: !roundTrip,
          adults: Number(form.get("adults") || 1),
          children: Number(form.get("children") || 0),
          name: String(form.get("fullName") || ""),
          email: String(form.get("email") || ""),
          phone: String(form.get("phone") || ""),
          currency_id: selected.id,
          nationality: String(form.get("nationality") || ""),
          stops: [],
        };
        if (returnDate) {
          body.return_date = returnDate;
          body.return_time = returnTime;
        }
        const res = await apiPost<ApiResponse>("cart/rentals/append", body, locale, !!getCookie("sunpyramids-token"));
        if (res.status === false) throw new Error(res.message || copy.messageError);
        notifyCartChanged();
        // A rental quote has no confirmed price at request time, so the item
        // carries no monetary fields. `selected` is non-null here by contract:
        // the branch above throws before reaching this when currency is down.
        emitAddToCart([{ itemId: "car-rental", itemName: "Car rental", itemCategory: "rental" }], selected);
        setState("success");
        setMessage(res.message || "Rental added to cart.");
        toast.success(res.message || tCopy.rentalAddedToCart);
        router.push(withLocale("/cart", locale));
        return;
      }

      const submittedTripType = String(form.get("type") || "exact_time");
      const fullName = String(form.get("fullName") || "").trim();
      const [firstName = "", ...lastNameParts] = fullName.split(/\s+/).filter(Boolean);
      const body: Record<string, unknown> = {
        destination: "egypt",
        type: submittedTripType,
        name: fullName,
        first_name: firstName || fullName,
        last_name: lastNameParts.join(" ") || "none",
        phone_number: String(form.get("phone") || ""),
        email: String(form.get("email") || ""),
        adults: Number(form.get("adults") || 1),
        children: Number(form.get("children") || 0),
        infants: Number(form.get("infants") || 0),
        nationality: String(form.get("nationality") || ""),
        min_person_budget: Number(form.get("minBudget") || 1000),
        max_person_budget: Number(form.get("maxBudget") || 3000),
        flight_offer: form.get("flightOffer") === "on",
        additional_notes: String(form.get("note") || ""),
      };
      if (submittedTripType === "exact_time") {
        const startDate = String(form.get("startDate") || "");
        const endDate = String(form.get("endDate") || "");
        if (!startDate || !endDate) {
          throw new Error("Start and end dates are required for exact time trips.");
        }
        if (endDate < startDate) {
          throw new Error(labels.endDateBeforeStart);
        }
        body.start_date = startDate;
        body.end_date = endDate;
      } else if (submittedTripType === "approx_time") {
        const month = String(form.get("month") || "");
        const days = Number(form.get("days") || 0);
        if (!month) {
          throw new Error("Month is required for approximate time trips.");
        }
        if (!days || days < 1) {
          throw new Error("Days must be a valid number of days.");
        }
        body.month = month;
        body.days = days;
      } else {
        const days = Number(form.get("days") || 0);
        if (!days || days < 1) {
          throw new Error("Days must be a valid number of days.");
        }
        body.days = days;
      }
      const token = await generateRecaptchaToken("submit");
      if (token) body.recaptcha_token = token;
      const res = await apiPost<ApiResponse>("custom/trips", body, locale, !!getCookie("sunpyramids-token"));
      if (res.status === false) throw new Error(res.message || copy.messageError);
      emitGenerateLead("custom_trip");
      saveSensitiveHandoff(SENSITIVE_HANDOFF_KEYS.thankfulName, { text: boundedHandoffText(fullName) });
      setState("success");
      router.push(withLocale("/thankful", locale));
    } catch (error) {
      if (isCar) rentalSubmitLocked.current = false;
      const errMsg = error instanceof RecaptchaTimeoutError ? recaptchaTimeoutMessage[locale] : messageFromError(error, copy.messageError);
      setState("error");
      setMessage(errMsg);
      toast.error(errMsg);
    }
  }

  return (
    <form
      className="planner-form-card"
      onSubmit={submit}
      onChange={(event) => {
        handlePlannerChange(event);
        if (isCar) clearRentalError();
      }}
      noValidate
      aria-busy={state === "loading"}
    >
      <div className="planner-card-header">
        <h2>{isCar ? labels.rentalHeading : labels.planHeading}</h2>
        <p>
          {isCar
            ? labels.rentalIntro
            : labels.planIntro}
        </p>
      </div>

      {/* Step 1: Scheduling / Route Setup */}
      <fieldset className="planner-step-group">
        <legend>
          <span className="step-badge" aria-hidden="true">1</span>
          <span>{isCar ? labels.routeSchedule : labels.tripSchedule}</span>
        </legend>

        {isCar ? (
          <>
            <div className="planner-segmented-control" role="radiogroup" aria-label={labels.transferType}>
              <label className={`segmented-radio-label ${carType === "oneWay" ? "is-active" : ""}`}>
                <input
                  type="radio"
                  name="type"
                  value="oneWay"
                  checked={carType === "oneWay"}
                  onChange={() => {
                    setCarType("oneWay");
                    setRentalReturnDate("");
                  }}
                />
                <span className="option-title">{copy.oneWay || "One Way"}</span>
                <span className="option-caption">{labels.singleTransfer}</span>
              </label>

              <label className={`segmented-radio-label ${carType === "roundTrip" ? "is-active" : ""}`}>
                <input
                  type="radio"
                  name="type"
                  value="roundTrip"
                  checked={carType === "roundTrip"}
                  onChange={() => setCarType("roundTrip")}
                />
                <span className="option-title">{copy.roundTrip || "Round Trip"}</span>
                <span className="option-caption">{labels.returnService}</span>
              </label>
            </div>

            <div className="planner-input-grid">
              <div className={`planner-field${plannerErrors.pickupLocationId ? " is-invalid" : ""}`}>
                <label htmlFor="planner-pickup-loc">
                  <span>{copy.pickupLocation || "Pickup Location"}<span className="required-mark">*</span></span>
                </label>
                <div className="input-wrap">
                  <SearchSelectDropdown
                    id="planner-pickup-loc"
                    name="pickupLocationId"
                    required
                    value={pickupLocationId}
                    placeholder={copy.pickupLocation || "Choose Pickup City or Terminal"}
                    variant="boxed"
                    iconType="location"
                    menuTitle={copy.pickupLocation || "Pickup Location"}
                    options={locations.map((loc) => ({
                      value: String(loc.id),
                      label: String(loc.name),
                    }))}
                    onChange={(val) => {
                      clearPlannerError("pickupLocationId");
                      loadRentalDestinations(val);
                    }}
                    invalid={Boolean(plannerErrors.pickupLocationId)}
                    describedBy={plannerErrors.pickupLocationId ? "planner-pickup-loc-error" : undefined}
                  />
                </div>
                {plannerErrors.pickupLocationId ? (
                  <p id="planner-pickup-loc-error" className="field-inline-error" role="alert">
                    <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                    <span>{plannerErrors.pickupLocationId}</span>
                  </p>
                ) : null}
                {isCar && locationLoadState === "error" ? (
                  <p id="planner-locations-error" className="field-inline-error locations-unavailable" role="alert">
                    <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                    <span>{labels.locationsUnavailable}</span>
                  </p>
                ) : null}
              </div>

              <div className={`planner-field${plannerErrors.destinationId ? " is-invalid" : ""}`}>
                <label htmlFor="planner-drop-loc">
                  <span>{copy.dropoffLocation || "Destination / Dropoff"}<span className="required-mark">*</span></span>
                </label>
                <div className="input-wrap">
                  <SearchSelectDropdown
                    id="planner-drop-loc"
                    name="destinationId"
                    required
                    value={destinationId}
                    disabled={!pickupLocationId || destinations.length === 0}
                    placeholder={
                      !pickupLocationId
                        ? labels.selectPickupFirst
                        : destinationLoadState === "loading"
                        ? labels.loadingDestinations
                        : destinationLoadState === "error"
                        ? labels.destinationsUnavailable
                        : copy.dropoffLocation || "Choose Destination City"
                    }
                    variant="boxed"
                    iconType="location"
                    menuTitle={copy.dropoffLocation || "Dropoff Location"}
                    options={destinations.map((dest) => ({
                      value: String(dest.id),
                      label: String(dest.name),
                    }))}
                    onChange={(val) => {
                      clearPlannerError("destinationId");
                      loadRentalRoute(val);
                    }}
                    invalid={Boolean(plannerErrors.destinationId)}
                    describedBy={plannerErrors.destinationId ? "planner-drop-loc-error" : undefined}
                  />
                </div>
                {plannerErrors.destinationId ? (
                  <p id="planner-drop-loc-error" className="field-inline-error" role="alert">
                    <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                    <span>{plannerErrors.destinationId}</span>
                  </p>
                ) : null}
                {isCar && destinationLoadState === "error" ? (
                  <p id="planner-destinations-error" className="field-inline-error destinations-unavailable" role="alert">
                    <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                    <span>{labels.destinationsUnavailable}</span>
                  </p>
                ) : null}
                {routeFeedback && (
                  <p className={`route-feedback ${routeFeedback.available ? "is-available" : "is-unavailable"}`} role="status">
                    {routeFeedback.message}
                  </p>
                )}
              </div>
            </div>

            <div className="planner-input-grid" style={{ marginTop: "1.25rem" }}>
              <div className={`planner-field${plannerErrors.pickupDate ? " is-invalid" : ""}`}>
                <label htmlFor="planner-pickup-date">
                  <span>{labels.pickupDate}<span className="required-mark">*</span></span>
                </label>
                <div className="input-wrap">
                  <FlowbiteDatepicker
                    locale={locale}
                    id="planner-pickup-date"
                    name="pickupDate"
                    placeholder={labels.pickupDate}
                    value={rentalPickupDate}
                    onChange={(date) => {
                      setRentalPickupDate(date);
                      if (rentalReturnDate && date > rentalReturnDate) setRentalReturnDate("");
                      clearPlannerError("pickupDate");
                      clearRentalError();
                    }}
                    minDate={new Date().toISOString().split("T")[0]}
                    required
                    invalid={Boolean(plannerErrors.pickupDate)}
                    describedBy={plannerErrors.pickupDate ? "planner-pickup-date-error" : undefined}
                  />
                </div>
                {plannerErrors.pickupDate ? (
                  <p id="planner-pickup-date-error" className="field-inline-error" role="alert">
                    <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                    <span>{plannerErrors.pickupDate}</span>
                  </p>
                ) : null}
              </div>

              <div className={`planner-field${plannerErrors.pickupTime ? " is-invalid" : ""}`}>
                <label htmlFor="planner-pickup-time">
                  <span>{labels.pickupTime}<span className="required-mark">*</span></span>
                </label>
                <div className="input-wrap">
                  <input
                    id="planner-pickup-time"
                    name="pickupTime"
                    type="time"
                    value={rentalPickupTime}
                    onChange={(event) => {
                      setRentalPickupTime(event.target.value);
                      clearPlannerError("pickupTime");
                    }}
                    required
                    aria-invalid={Boolean(plannerErrors.pickupTime) || undefined}
                    aria-describedby={plannerErrors.pickupTime ? "planner-pickup-time-error" : undefined}
                    onClick={(e) => {
                      try {
                        e.currentTarget.showPicker?.();
                      } catch {}
                    }}
                  />
                </div>
                {plannerErrors.pickupTime ? (
                  <p id="planner-pickup-time-error" className="field-inline-error" role="alert">
                    <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                    <span>{plannerErrors.pickupTime}</span>
                  </p>
                ) : null}
              </div>
            </div>

            {carType === "roundTrip" && (
              <div className="planner-input-grid" style={{ marginTop: "1.25rem" }}>
                <div className={`planner-field${plannerErrors.returnDate ? " is-invalid" : ""}`}>
                  <label htmlFor="planner-return-date">
                    <span>{labels.returnDate}<span className="required-mark">*</span></span>
                  </label>
                  <div className="input-wrap">
                    <FlowbiteDatepicker
                      locale={locale}
                      id="planner-return-date"
                      name="returnDate"
                      placeholder={labels.returnDate}
                      value={rentalReturnDate}
                      onChange={(date) => {
                        setRentalReturnDate(date);
                        clearPlannerError("returnDate");
                        clearRentalError();
                      }}
                      minDate={rentalPickupDate || new Date().toISOString().split("T")[0]}
                      defaultViewDate={rentalPickupDate}
                      required
                      invalid={Boolean(plannerErrors.returnDate)}
                      describedBy={plannerErrors.returnDate ? "planner-return-date-error" : undefined}
                    />
                  </div>
                  {plannerErrors.returnDate ? (
                    <p id="planner-return-date-error" className="field-inline-error" role="alert">
                      <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                      <span>{plannerErrors.returnDate}</span>
                    </p>
                  ) : null}
                </div>

                <div className={`planner-field${plannerErrors.returnTime ? " is-invalid" : ""}`}>
                  <label htmlFor="planner-return-time">
                    <span>{labels.returnTime}<span className="required-mark">*</span></span>
                  </label>
                  <div className="input-wrap">
                    <input
                      id="planner-return-time"
                      name="returnTime"
                      type="time"
                      min={rentalReturnDate && rentalReturnDate === rentalPickupDate ? rentalPickupTime || undefined : undefined}
                      required
                      aria-invalid={Boolean(plannerErrors.returnTime) || undefined}
                      aria-describedby={plannerErrors.returnTime ? "planner-return-time-error" : undefined}
                      onClick={(e) => {
                        try {
                          e.currentTarget.showPicker?.();
                        } catch {}
                      }}
                    />
                  </div>
                  {plannerErrors.returnTime ? (
                    <p id="planner-return-time-error" className="field-inline-error" role="alert">
                      <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                      <span>{plannerErrors.returnTime}</span>
                    </p>
                  ) : null}
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="planner-segmented-control" role="radiogroup" aria-label={labels.timingPreference}>
              <label className={`segmented-radio-label ${tripType === "exact_time" ? "is-active" : ""}`}>
                <input
                  type="radio"
                  name="type"
                  value="exact_time"
                  checked={tripType === "exact_time"}
                  onChange={() => setTripType("exact_time")}
                />
                <span className="option-title">{labels.exactTime}</span>
                <span className="option-caption">{labels.confirmedDates}</span>
              </label>

              <label className={`segmented-radio-label ${tripType === "approx_time" ? "is-active" : ""}`}>
                <input
                  type="radio"
                  name="type"
                  value="approx_time"
                  checked={tripType === "approx_time"}
                  onChange={() => setTripType("approx_time")}
                />
                <span className="option-title">{labels.approximateTime}</span>
                <span className="option-caption">{labels.approximateWindow}</span>
              </label>

              <label className={`segmented-radio-label ${tripType === "not_sure" ? "is-active" : ""}`}>
                <input
                  type="radio"
                  name="type"
                  value="not_sure"
                  checked={tripType === "not_sure"}
                  onChange={() => setTripType("not_sure")}
                />
                <span className="option-title">{labels.notSure}</span>
                <span className="option-caption">{labels.stillExploring}</span>
              </label>
            </div>

            {tripType === "exact_time" && (
              <PlannerExactDates
                locale={locale}
                initialStartDate={initialTripTiming.type === "exact_time" ? initialTripTiming.startDate : undefined}
                initialEndDate={initialTripTiming.type === "exact_time" ? initialTripTiming.endDate : undefined}
                errors={plannerErrors}
                onClearError={clearPlannerError}
              />
            )}

            {tripType === "approx_time" && (
              <div className="planner-input-grid">
                <div className={`planner-field${plannerErrors.month ? " is-invalid" : ""}`}>
                  <label htmlFor="planner-month">
                    <span>{labels.expectedMonth}<span className="required-mark">*</span></span>
                  </label>
                  <div className="input-wrap">
                    <FlowbiteDatepicker
                      locale={locale}
                      id="planner-month"
                      name="month"
                      placeholder={labels.selectMonth}
                      defaultValue={initialTripTiming.type === "approx_time" ? initialTripTiming.month : undefined}
                      minDate={new Date().toISOString().split("T")[0]}
                      required
                      selectionMode="month"
                      invalid={Boolean(plannerErrors.month)}
                      describedBy={plannerErrors.month ? "planner-month-error" : undefined}
                    />
                  </div>
                  {plannerErrors.month ? (
                    <p id="planner-month-error" className="field-inline-error" role="alert">
                      <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                      <span>{plannerErrors.month}</span>
                    </p>
                  ) : null}
                </div>

                <div className={`planner-field${plannerErrors.days ? " is-invalid" : ""}`}>
                  <label htmlFor="planner-days">
                    <span>{labels.estimatedDuration}<span className="required-mark">*</span></span>
                  </label>
                  <div className="input-wrap">
                    <input
                      id="planner-days"
                      name="days"
                      type="number"
                      min={1}
                      placeholder="e.g. 10"
                      required
                      aria-invalid={Boolean(plannerErrors.days) || undefined}
                      aria-describedby={plannerErrors.days ? "planner-days-error" : undefined}
                    />
                  </div>
                  {plannerErrors.days ? (
                    <p id="planner-days-error" className="field-inline-error" role="alert">
                      <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                      <span>{plannerErrors.days}</span>
                    </p>
                  ) : null}
                </div>
              </div>
            )}

            {tripType === "not_sure" && (
              <div className="planner-input-grid planner-input-grid--single">
                <div className={`planner-field${plannerErrors.days ? " is-invalid" : ""}`}>
                  <label htmlFor="planner-days-open">
                    <span>{labels.desiredDuration}<span className="required-mark">*</span></span>
                  </label>
                  <div className="input-wrap">
                    <input
                      id="planner-days-open"
                      name="days"
                      type="number"
                      min={1}
                      defaultValue={initialTripTiming.type === "not_sure" ? initialTripTiming.days : undefined}
                      placeholder="e.g. 7, 10, or 14"
                      required
                      aria-invalid={Boolean(plannerErrors.days) || undefined}
                      aria-describedby={plannerErrors.days ? "planner-days-open-error" : undefined}
                    />
                  </div>
                  {plannerErrors.days ? (
                    <p id="planner-days-open-error" className="field-inline-error" role="alert">
                      <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                      <span>{plannerErrors.days}</span>
                    </p>
                  ) : null}
                </div>
              </div>
            )}
          </>
        )}
      </fieldset>

      {/* Step 2: Party & Budget Details */}
      <fieldset className="planner-step-group">
        <legend>
          <span className="step-badge" aria-hidden="true">2</span>
          <span>{isCar ? labels.capacity : labels.travelersAndBudget}</span>
        </legend>

        <div className="planner-travelers-card">
          <div className="traveler-counter-item">
            <div className="counter-info">
              <strong>{copy.adults}</strong>
              <span>{labels.age12}</span>
            </div>
            <div className="counter-actions">
              <button
                type="button"
                aria-label={travelerLabels.decrease.replace("{label}", copy.adults.toLocaleLowerCase(locale))}
                disabled={adults <= 1}
                onClick={() => {
                  setAdults((prev) => Math.max(1, prev - 1));
                  clearRentalError();
                }}
              >
                &minus;
              </button>
              <span className="count-display" aria-live="polite">{adults}</span>
              <button
                type="button"
                aria-label={travelerLabels.increase.replace("{label}", copy.adults.toLocaleLowerCase(locale))}
                onClick={() => {
                  setAdults((prev) => prev + 1);
                  clearRentalError();
                }}
              >
                +
              </button>
            </div>
          </div>

          <div className="traveler-counter-item">
            <div className="counter-info">
              <strong>{copy.children}</strong>
              <span>{labels.age2to11}</span>
            </div>
            <div className="counter-actions">
              <button
                type="button"
                aria-label={travelerLabels.decrease.replace("{label}", copy.children.toLocaleLowerCase(locale))}
                disabled={children <= 0}
                onClick={() => {
                  setChildren((prev) => Math.max(0, prev - 1));
                  clearRentalError();
                }}
              >
                &minus;
              </button>
              <span className="count-display" aria-live="polite">{children}</span>
              <button
                type="button"
                aria-label={travelerLabels.increase.replace("{label}", copy.children.toLocaleLowerCase(locale))}
                onClick={() => {
                  setChildren((prev) => prev + 1);
                  clearRentalError();
                }}
              >
                +
              </button>
            </div>
          </div>

          {!isCar && (
            <div className="traveler-counter-item">
              <div className="counter-info">
                <strong>{copy.infants}</strong>
                <span>{labels.under2}</span>
              </div>
              <div className="counter-actions">
                <button
                  type="button"
                  aria-label={travelerLabels.decrease.replace("{label}", copy.infants.toLocaleLowerCase(locale))}
                  disabled={infants <= 0}
                  onClick={() => setInfants((prev) => Math.max(0, prev - 1))}
                >
                  &minus;
                </button>
                <span className="count-display" aria-live="polite">{infants}</span>
                <button
                  type="button"
                  aria-label={travelerLabels.increase.replace("{label}", copy.infants.toLocaleLowerCase(locale))}
                  onClick={() => setInfants((prev) => prev + 1)}
                >
                  +
                </button>
              </div>
            </div>
          )}
        </div>

        {isCar && routeFeedback?.available && (
          <RentalEstimate
            route={routeFeedback.route}
            pickup={pickupLocationId}
            destination={destinationId}
            passengers={adults + children}
            roundTrip={carType === "roundTrip"}
            locale={locale}
          />
        )}

        {/* Hidden inputs to preserve FormData parity */}
        <input type="hidden" name="adults" value={adults} />
        <input type="hidden" name="children" value={children} />
        {!isCar && <input type="hidden" name="infants" value={infants} />}

        {!isCar && (
          <div className="planner-input-grid" style={{ marginTop: "1.25rem" }}>
            <div className="planner-field">
              <label htmlFor="planner-min-budget">
                <span>{labels.minBudget}</span>
              </label>
              <div className="input-wrap">
                <input
                  id="planner-min-budget"
                  name="minBudget"
                  type="number"
                  min={0}
                  defaultValue={1000}
                />
              </div>
            </div>

            <div className="planner-field">
              <label htmlFor="planner-max-budget">
                <span>{labels.maxBudget}</span>
              </label>
              <div className="input-wrap">
                <input
                  id="planner-max-budget"
                  name="maxBudget"
                  type="number"
                  min={0}
                  defaultValue={3000}
                />
              </div>
            </div>
          </div>
        )}

        {!isCar && (
          <label className="planner-checkbox-label" style={{ marginTop: "1rem" }}>
            <input name="flightOffer" type="checkbox" />
            <span>{labels.flightHelp}</span>
          </label>
        )}
      </fieldset>

      {/* Step 3: Contact & Special Requests */}
      <fieldset className="planner-step-group planner-contact-step">
        <legend>
          <span className="step-badge" aria-hidden="true">3</span>
          <span>{labels.leadGuest}</span>
        </legend>

        <div className="planner-input-grid">
          <div className={`planner-field${plannerErrors.fullName ? " is-invalid" : ""}`}>
            <label htmlFor="planner-fullname">
              <span>{copy.fullName || "Full Name"}<span className="required-mark">*</span></span>
            </label>
            <div className="input-wrap">
              <input
                id="planner-fullname"
                name="fullName"
                placeholder="Jane Doe"
                autoComplete="name"
                required
                aria-invalid={Boolean(plannerErrors.fullName) || undefined}
                aria-describedby={plannerErrors.fullName ? "planner-fullname-error" : undefined}
              />
            </div>
            {plannerErrors.fullName ? (
              <p id="planner-fullname-error" className="field-inline-error" role="alert">
                <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                <span>{plannerErrors.fullName}</span>
              </p>
            ) : null}
          </div>

          <div className={`planner-field${plannerErrors.email ? " is-invalid" : ""}`}>
            <label htmlFor="planner-email">
              <span>{copy.email || "Email Address"}<span className="required-mark">*</span></span>
            </label>
            <div className="input-wrap">
              <input
                id="planner-email"
                name="email"
                type="email"
                placeholder="jane@example.com"
                autoComplete="email"
                required
                aria-invalid={Boolean(plannerErrors.email) || undefined}
                aria-describedby={plannerErrors.email ? "planner-email-error" : undefined}
              />
            </div>
            {plannerErrors.email ? (
              <p id="planner-email-error" className="field-inline-error" role="alert">
                <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                <span>{plannerErrors.email}</span>
              </p>
            ) : null}
          </div>
        </div>

        <div className="planner-input-grid" style={{ marginTop: "1.25rem" }}>
          <div className={`planner-field${plannerErrors.phone ? " is-invalid" : ""}`}>
            <label htmlFor="planner-phone">
              <span>{copy.phone || "Phone Number"}<span className="required-mark">*</span></span>
            </label>
            <div className="input-wrap">
              <PhoneCountryInput
                id="planner-phone" name="phone"
                countries={countries} loadState={countryLoadState}
                copy={phoneCountryCopy(copy)} required
                invalid={Boolean(plannerErrors.phone)}
                describedBy={plannerErrors.phone ? "planner-phone-error" : undefined}
              />
            </div>
            {plannerErrors.phone ? (
              <p id="planner-phone-error" className="field-inline-error" role="alert">
                <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                <span>{plannerErrors.phone}</span>
              </p>
            ) : null}
          </div>

          <div className={`planner-field${plannerErrors.nationality ? " is-invalid" : ""}`}>
            <label htmlFor="planner-nationality">
              <span>{copy.nationality || "Nationality"}<span className="required-mark">*</span></span>
            </label>
            <div className="input-wrap">
              <SearchSelectDropdown
                id="planner-nationality"
                name="nationality"
                required
                defaultValue=""
                placeholder={copy.nationality || "Select your country"}
                variant="boxed"
                iconType="country"
                searchable
                menuTitle={copy.nationality || "Select Country / Nationality"}
                options={countries.map((country) => ({
                  value: String(country.name),
                  label: String(country.name),
                }))}
                onChange={() => clearPlannerError("nationality")}
                invalid={Boolean(plannerErrors.nationality)}
                describedBy={plannerErrors.nationality ? "planner-nationality-error" : undefined}
              />
            </div>
            {plannerErrors.nationality ? (
              <p id="planner-nationality-error" className="field-inline-error" role="alert">
                <AlertCircle size={14} className="field-error-icon" aria-hidden="true" />
                <span>{plannerErrors.nationality}</span>
              </p>
            ) : null}
          </div>
        </div>

        {!isCar && (
          <div className="planner-field" style={{ marginTop: "1.25rem" }}>
            <label htmlFor="planner-note">
              <span>{labels.requests}</span>
            </label>
            <div className="input-wrap">
              <textarea
                id="planner-note"
                name="note"
                placeholder={labels.requestsHint}
                rows={4}
              />
            </div>
          </div>
        )}
      </fieldset>

      {/* Submit Bar */}
      <div className="planner-submit-bar">
        <button
          className="btn-submit-planner"
          type="submit"
          disabled={state === "loading" || (isCar && state === "success") || countryLoadState !== "ready" || isRentalOverCapacity}
        >
          {state === "loading" ? (
            <span>{labels.working}</span>
          ) : (
            <>
              <span>{isCar ? (copy.addToCart || "Book Private Transfer") : labels.requestItinerary}</span>
              <ArrowRight aria-hidden="true" size={19} strokeWidth={2.25} />
            </>
          )}
        </button>

        {message && (
          <div
            className={`status-alert ${state === "error" ? "is-error" : "is-success"}`}
            role="alert"
            aria-live="polite"
          >
            {message}
          </div>
        )}
      </div>
    </form>
  );
}
