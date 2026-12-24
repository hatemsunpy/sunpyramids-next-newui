"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Download, MonitorDown, Share, X } from "lucide-react";
import { localeFromPathname, stripLocale } from "@/lib/locales";
import type { Locale } from "@/types/api";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

declare global {
  interface Window {
    __sptDeferredInstallPrompt?: BeforeInstallPromptEvent | null;
  }
}

type PromptCopy = {
  title: string;
  bodyPrompt: string;
  bodyIos: string;
  bodyDesktopChromium: string;
  bodyDesktopSafari: string;
  install: string;
  dismiss: string;
  dialogLabel: string;
};

const PROMPT_COPY: Record<Locale, PromptCopy> = {
  en: {
    title: "Install Sun Pyramids Tours",
    bodyPrompt: "Add our app to your device for faster access to your trips.",
    bodyIos: "Tap Share in your browser bar, choose \"Add to Home Screen\", then tap Add.",
    bodyDesktopChromium: "Click the Install icon in the address bar (or menu → Install app).",
    bodyDesktopSafari: "Click Share or File in Safari, then choose \"Add to Dock\".",
    install: "Install",
    dismiss: "Dismiss install prompt",
    dialogLabel: "Install Sun Pyramids Tours app",
  },
  fr: {
    title: "Installer Sun Pyramids Tours",
    bodyPrompt: "Ajoutez l'application sur votre appareil pour un accès rapide.",
    bodyIos: "Appuyez sur Partager, choisissez « Sur l'écran d'accueil », puis Ajouter.",
    bodyDesktopChromium: "Cliquez sur l'icône Installer dans la barre d'adresse (ou menu → Installer l'application).",
    bodyDesktopSafari: "Cliquez sur Partager ou Fichier dans Safari, puis « Ajouter au Dock ».",
    install: "Installer",
    dismiss: "Fermer l'invite d'installation",
    dialogLabel: "Installer l'application Sun Pyramids Tours",
  },
  de: {
    title: "Sun Pyramids Tours installieren",
    bodyPrompt: "Fügen Sie die App für schnelleren Zugriff auf Ihr Gerät hinzu.",
    bodyIos: "Tippen Sie auf Teilen, wählen Sie „Zum Home-Bildschirm“ und dann Hinzufügen.",
    bodyDesktopChromium: "Klicken Sie auf das Installieren-Symbol in der Adressleiste (oder Menü → App installieren).",
    bodyDesktopSafari: "Klicken Sie in Safari auf Teilen oder Ablage, dann „Zum Dock hinzufügen“.",
    install: "Installieren",
    dismiss: "Installationshinweis schließen",
    dialogLabel: "Sun Pyramids Tours App installieren",
  },
  it: {
    title: "Installa Sun Pyramids Tours",
    bodyPrompt: "Aggiungi l'app al tuo dispositivo per un accesso più rapido.",
    bodyIos: "Tocca Condividi, scegli «Aggiungi alla schermata Home», poi Aggiungi.",
    bodyDesktopChromium: "Fai clic sull'icona Installa nella barra degli indirizzi (o menu → Installa app).",
    bodyDesktopSafari: "Fai clic su Condividi o File in Safari, poi «Aggiungi al Dock».",
    install: "Installa",
    dismiss: "Chiudi avviso di installazione",
    dialogLabel: "Installa l'app Sun Pyramids Tours",
  },
  pt: {
    title: "Instalar Sun Pyramids Tours",
    bodyPrompt: "Adicione o app ao seu dispositivo para acesso mais rápido.",
    bodyIos: "Toque em Compartilhar, escolha «Adicionar à Tela de Início» e depois Adicionar.",
    bodyDesktopChromium: "Clique no ícone Instalar na barra de endereços (ou menu → Instalar app).",
    bodyDesktopSafari: "Clique em Compartilhar ou Arquivo no Safari e depois «Adicionar ao Dock».",
    install: "Instalar",
    dismiss: "Fechar aviso de instalação",
    dialogLabel: "Instalar o app Sun Pyramids Tours",
  },
  es: {
    title: "Instalar Sun Pyramids Tours",
    bodyPrompt: "Añade la app a tu dispositivo para un acceso más rápido.",
    bodyIos: "Toca Compartir, elige «Añadir a pantalla de inicio» y luego Añadir.",
    bodyDesktopChromium: "Haz clic en el icono Instalar en la barra de direcciones (o menú → Instalar app).",
    bodyDesktopSafari: "Haz clic en Compartir o Archivo en Safari y luego «Añadir al Dock».",
    install: "Instalar",
    dismiss: "Cerrar aviso de instalación",
    dialogLabel: "Instalar la app Sun Pyramids Tours",
  },
  zh: {
    title: "安装 Sun Pyramids Tours",
    bodyPrompt: "将应用添加到您的设备，以便更快速地访问。",
    bodyIos: "点击浏览器栏中的“共享”，选择“添加到主屏幕”，然后点击“添加”。",
    bodyDesktopChromium: "点击地址栏中的“安装”图标（或菜单 → 安装应用）。",
    bodyDesktopSafari: "在 Safari 中点击“共享”或“文件”，然后选择“添加到程序坞”。",
    install: "安装",
    dismiss: "关闭安装提示",
    dialogLabel: "安装 Sun Pyramids Tours 应用",
  },
};

const DISMISS_STORAGE_KEY = "spt-pwa-install-dismissed-at";
const DISMISS_COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000;
const SHOW_DELAY_MS = 2500;
const DESKTOP_FALLBACK_DELAY_MS = 3500;

function isDismissedRecently(): boolean {
  try {
    const raw = window.localStorage.getItem(DISMISS_STORAGE_KEY);
    if (!raw) return false;
    const dismissedAt = Number(raw);
    return Number.isFinite(dismissedAt) && Date.now() - dismissedAt < DISMISS_COOLDOWN_MS;
  } catch {
    return false;
  }
}

function persistDismissal(): void {
  try {
    window.localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
  } catch {
    // Ignore storage failures (e.g., private browsing).
  }
}

function isStandaloneMode(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia?.("(display-mode: standalone)").matches === true ||
    nav.standalone === true
  );
}

function isIosDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/i.test(ua)) return true;
  // iPadOS 13+ reports MacIntel with touch points.
  return navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
}

function isDesktopChromium(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  if (/Android|iPhone|iPad|iPod|Mobile/i.test(ua)) return false;
  return /(Chrome|Chromium|Edg|OPR|Brave)\//i.test(ua);
}

function isDesktopSafari(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  if (/Android|iPhone|iPad|iPod|Mobile/i.test(ua)) return false;
  if (!/Macintosh|Mac OS X/i.test(ua)) return false;
  return /Safari\//i.test(ua) && !/(Chrome|Chromium|Edg|OPR|Firefox|CriOS|FxiOS)\//i.test(ua);
}

function isBlockedRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  const stripped = stripLocale(pathname);
  return /^\/(?:cart|auth|order\/payment|social-login)(?:\/|$)/i.test(stripped);
}

type PromptMode = "hidden" | "native" | "ios" | "desktop-chromium" | "desktop-safari";

export function PwaInstallPrompt() {
  const pathname = usePathname() || "/";
  const locale = localeFromPathname(pathname);
  const copy = PROMPT_COPY[locale];

  const [mode, setMode] = useState<PromptMode>("hidden");
  const [installing, setInstalling] = useState(false);
  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const delayTimerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (delayTimerRef.current !== null) {
      window.clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
  }, []);

  const scheduleReveal = useCallback(
    (nextMode: Exclude<PromptMode, "hidden">, delayMs = SHOW_DELAY_MS) => {
      clearTimer();
      delayTimerRef.current = window.setTimeout(() => {
        delayTimerRef.current = null;
        if (!isStandaloneMode() && !isDismissedRecently()) {
          setMode((current) => (current === "native" ? current : nextMode));
        }
      }, delayMs);
    },
    [clearTimer],
  );

  useEffect(() => {
    if (typeof window === "undefined") return;

    if ("serviceWorker" in navigator && window.isSecureContext) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => {
          // Registration failure must never break the storefront.
        });
    }

    if (isStandaloneMode() || isDismissedRecently()) return;

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      const promptEvent = event as BeforeInstallPromptEvent;
      deferredPromptRef.current = promptEvent;
      window.__sptDeferredInstallPrompt = promptEvent;
      if (!isDismissedRecently()) {
        clearTimer();
        setMode("native");
      }
    };

    const handleAppInstalled = () => {
      clearTimer();
      deferredPromptRef.current = null;
      window.__sptDeferredInstallPrompt = null;
      setMode("hidden");
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    // Recover any beforeinstallprompt fired before React hydration.
    if (window.__sptDeferredInstallPrompt) {
      deferredPromptRef.current = window.__sptDeferredInstallPrompt;
      scheduleReveal("native", SHOW_DELAY_MS);
    } else if (isIosDevice()) {
      scheduleReveal("ios", SHOW_DELAY_MS);
    } else if (isDesktopChromium()) {
      scheduleReveal("desktop-chromium", DESKTOP_FALLBACK_DELAY_MS);
    } else if (isDesktopSafari()) {
      scheduleReveal("desktop-safari", SHOW_DELAY_MS);
    }

    return () => {
      clearTimer();
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, [clearTimer, scheduleReveal]);

  const handleDismiss = useCallback(() => {
    clearTimer();
    persistDismissal();
    deferredPromptRef.current = null;
    window.__sptDeferredInstallPrompt = null;
    setMode("hidden");
  }, [clearTimer]);

  const handleInstall = useCallback(async () => {
    const promptEvent = deferredPromptRef.current;
    if (!promptEvent || installing) return;
    setInstalling(true);
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      deferredPromptRef.current = null;
      window.__sptDeferredInstallPrompt = null;
      if (choice.outcome === "dismissed") {
        persistDismissal();
      }
      setMode("hidden");
    } catch {
      setMode("hidden");
    } finally {
      setInstalling(false);
    }
  }, [installing]);

  useEffect(() => {
    if (mode === "hidden") return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleDismiss();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleDismiss, mode]);

  if (mode === "hidden" || isBlockedRoute(pathname)) return null;

  return (
    <aside
      className="spt-pwa-banner"
      role="region"
      aria-label={copy.dialogLabel}
    >
      <div className="spt-pwa-banner__icon" aria-hidden="true">
        {/* Local 192px app icon served directly from public/ without /media/image proxy overhead */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/icon-192x192.png"
          alt=""
          width={40}
          height={40}
          decoding="async"
        />
      </div>

      <div className="spt-pwa-banner__content">
        <p className="spt-pwa-banner__title">{copy.title}</p>
        {mode === "ios" ? (
          <p className="spt-pwa-banner__body">
            <Share size={13} className="spt-pwa-banner__inline-icon" aria-hidden="true" />
            <span>{copy.bodyIos}</span>
          </p>
        ) : mode === "desktop-chromium" ? (
          <p className="spt-pwa-banner__body">
            <MonitorDown size={13} className="spt-pwa-banner__inline-icon" aria-hidden="true" />
            <span>{copy.bodyDesktopChromium}</span>
          </p>
        ) : mode === "desktop-safari" ? (
          <p className="spt-pwa-banner__body">
            <Share size={13} className="spt-pwa-banner__inline-icon" aria-hidden="true" />
            <span>{copy.bodyDesktopSafari}</span>
          </p>
        ) : (
          <p className="spt-pwa-banner__body">{copy.bodyPrompt}</p>
        )}
      </div>

      <div className="spt-pwa-banner__actions">
        {mode === "native" ? (
          <button
            type="button"
            className="spt-pwa-banner__install"
            onClick={handleInstall}
            disabled={installing}
          >
            <Download size={14} aria-hidden="true" />
            <span>{copy.install}</span>
          </button>
        ) : null}
        <button
          type="button"
          className="spt-pwa-banner__close"
          onClick={handleDismiss}
          aria-label={copy.dismiss}
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
