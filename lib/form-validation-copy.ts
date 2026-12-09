import type { Locale } from "@/types/api";

export type FormValidationCopy = {
  enterField: string;
  selectField: string;
  invalidEmail: string;
  minValue: string;
  fixHighlighted: string;
};

const copies: Record<Locale, FormValidationCopy> = {
  en: {
    enterField: "Please enter {field}.",
    selectField: "Please select {field}.",
    invalidEmail: "Please enter a valid email address.",
    minValue: "Please enter {min} or more.",
    fixHighlighted: "Please complete the highlighted fields to continue.",
  },
  fr: {
    enterField: "Veuillez renseigner : {field}.",
    selectField: "Veuillez sélectionner : {field}.",
    invalidEmail: "Veuillez saisir une adresse e-mail valide.",
    minValue: "Veuillez saisir {min} ou plus.",
    fixHighlighted: "Veuillez compléter les champs en surbrillance pour continuer.",
  },
  de: {
    enterField: "Bitte geben Sie {field} ein.",
    selectField: "Bitte wählen Sie {field} aus.",
    invalidEmail: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
    minValue: "Bitte geben Sie mindestens {min} ein.",
    fixHighlighted: "Bitte füllen Sie die markierten Felder aus, um fortzufahren.",
  },
  it: {
    enterField: "Inserisci {field}.",
    selectField: "Seleziona {field}.",
    invalidEmail: "Inserisci un indirizzo email valido.",
    minValue: "Inserisci almeno {min}.",
    fixHighlighted: "Completa i campi evidenziati per continuare.",
  },
  pt: {
    enterField: "Informe {field}.",
    selectField: "Selecione {field}.",
    invalidEmail: "Informe um endereço de e-mail válido.",
    minValue: "Informe {min} ou mais.",
    fixHighlighted: "Preencha os campos destacados para continuar.",
  },
  es: {
    enterField: "Introduce {field}.",
    selectField: "Selecciona {field}.",
    invalidEmail: "Introduce una dirección de correo válida.",
    minValue: "Introduce {min} o más.",
    fixHighlighted: "Completa los campos marcados para continuar.",
  },
  zh: {
    enterField: "请填写{field}。",
    selectField: "请选择{field}。",
    invalidEmail: "请输入有效的电子邮箱地址。",
    minValue: "请输入不小于 {min} 的数值。",
    fixHighlighted: "请先完善标红的必填项再继续。",
  },
};

export function formValidationCopy(locale: Locale): FormValidationCopy {
  return copies[locale] ?? copies.en;
}

export function interpolateFieldMessage(
  template: string,
  values: Record<string, string | number>,
): string {
  return Object.entries(values).reduce(
    (message, [key, value]) => message.split(`{${key}}`).join(String(value)),
    template,
  );
}

export function isValidEmailValue(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function escapeCssId(id: string): string {
  if (typeof CSS !== "undefined" && typeof CSS.escape === "function") {
    return CSS.escape(id);
  }
  return id.replace(/([^\w-])/g, "\\$1");
}

/**
 * Scrolls to and focuses the first invalid control inside a form. When the
 * target is the visually-hidden native select used by SearchSelectDropdown,
 * its visible trigger button is focused instead.
 */
export function focusInvalidControl(container: ParentNode | null, fieldId: string): void {
  if (!container) return;

  const element = container.querySelector<HTMLElement>(`#${escapeCssId(fieldId)}`);
  if (!element) return;

  let target: HTMLElement = element;
  if (
    element.tagName === "SELECT" &&
    element.classList.contains("search-select-native-accessible")
  ) {
    const wrapper = element.closest(".search-select-dropdown-container");
    const trigger = wrapper?.querySelector<HTMLElement>(".search-select-trigger");
    if (trigger) target = trigger;
  }

  const reduceMotion =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  target.scrollIntoView?.({
    behavior: reduceMotion ? "auto" : "smooth",
    block: "center",
  });
  target.focus?.();
}
