import { RecaptchaTimeoutError } from "@/lib/recaptcha-timeout";

const RECAPTCHA_SITE_KEY = "6LeaVMEqAAAAANXKFLnQvxeAoWvTeEOUlatRYIFn";
const RECAPTCHA_SCRIPT_ID = "sunpyramids-recaptcha-enterprise";
const RECAPTCHA_TIMEOUT_MS = 8_000;

let scriptLoad: Promise<void> | undefined;

type GrecaptchaWindow = Window & {
  grecaptcha?: {
    enterprise?: {
      ready(callback: () => void): void;
      execute(siteKey: string, options: { action: string }): Promise<string>;
    };
  };
};

export async function generateRecaptchaToken(action = "submit") {
  if (typeof window === "undefined") return null;
  if (new URLSearchParams(window.location.search).get("no-third-party") === "1") return null;
  const deadline = Date.now() + RECAPTCHA_TIMEOUT_MS;

  try {
    await loadRecaptchaScript();
    const grecaptcha = (window as GrecaptchaWindow).grecaptcha?.enterprise;
    if (!grecaptcha) return null;

    const remainingMs = deadline - Date.now();
    if (remainingMs <= 0) throw new RecaptchaTimeoutError();
    return await withTimeout((signal) => new Promise<string>((resolve, reject) => {
      grecaptcha.ready(() => {
        if (signal.aborted) return;
        Promise.resolve().then(() => grecaptcha.execute(RECAPTCHA_SITE_KEY, { action })).then(resolve, reject);
      });
    }), remainingMs);
  } catch (error) {
    if (error instanceof RecaptchaTimeoutError) throw error;
    return null;
  }
}

function withTimeout<T>(work: (signal: AbortSignal) => Promise<T>, timeoutMs: number): Promise<T> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const expiry = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new RecaptchaTimeoutError());
    }, timeoutMs);
  });
  return Promise.race([work(controller.signal), expiry]).finally(() => clearTimeout(timer));
}

function loadRecaptchaScript() {
  if ((window as GrecaptchaWindow).grecaptcha?.enterprise) return Promise.resolve();

  scriptLoad ??= withTimeout((signal) => new Promise<void>((resolve) => {
    const existing = document.getElementById(RECAPTCHA_SCRIPT_ID) as HTMLScriptElement | null;
    const script = existing ?? document.createElement("script");
    function cleanup() {
      script.removeEventListener("load", loaded);
      script.removeEventListener("error", failed);
      signal.removeEventListener("abort", abandon);
    }
    function loaded() {
      cleanup();
      resolve();
    }
    function failed() {
      script.remove();
      loaded();
    }
    function abandon() {
      cleanup();
      script.remove();
    }
    script.addEventListener("load", loaded);
    script.addEventListener("error", failed);
    signal.addEventListener("abort", abandon);
    if (!existing) {
      script.id = RECAPTCHA_SCRIPT_ID;
      script.src = `https://www.google.com/recaptcha/enterprise.js?render=${RECAPTCHA_SITE_KEY}`;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
  }), RECAPTCHA_TIMEOUT_MS).finally(() => {
    scriptLoad = undefined;
  });
  return scriptLoad;
}
