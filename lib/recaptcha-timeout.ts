import type { Locale } from "@/types/api";

export const recaptchaTimeoutMessage: Record<Locale, string> = {
  en: "Verification took too long. Please try again.",
  fr: "La vérification a pris trop de temps. Veuillez réessayer.",
  de: "Die Überprüfung hat zu lange gedauert. Bitte versuchen Sie es erneut.",
  it: "La verifica ha richiesto troppo tempo. Riprova.",
  pt: "A verificação demorou demais. Tente novamente.",
  es: "La verificación tardó demasiado. Inténtalo de nuevo.",
  zh: "验证超时，请重试。",
};

export class RecaptchaTimeoutError extends Error {
  constructor() {
    super(recaptchaTimeoutMessage.en);
    this.name = "RecaptchaTimeoutError";
  }
}
