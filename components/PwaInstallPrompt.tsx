"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Download, Share, X } from "lucide-react";
import { localeFromPathname, stripLocale } from "@/lib/locales";
import type { Locale } from "@/types/api";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type PromptCopy = {
  title: string;
  bodyPrompt: string;
  bodyIos: string;
  install: string;
  dismiss: string;
  shareHint: string;
  dialogLabel: string;
};

const PROMPT_COPY: Record<Locale, PromptCopy> = {
  en: {
    title: "Install Sun Pyramids Tours",
    bodyPrompt: "Add our app to your device for faster access to your trips.",
    bodyIos: "Tap Share, then select \"Add to Home Screen\".",
    install: "Install",
    dismiss: "Dismiss install prompt",
    shareHint: "Share",
    dialogLabel: "Install Sun Pyramids Tours app",
  },
  fr: {
    title: "Installer Sun Pyramids Tours",
    bodyPrompt: "Ajoutez l'application sur votre appareil pour un accès rapide.",
    bodyIos: "Appuyez sur Partager, puis « Sur l'écran d'accueil ».",
    install: "Installer",
    dismiss: "Fermer l'invite d'installation",
    shareHint: "Partager",
    dialogLabel: "Installer l'application Sun Pyramids Tours",
  },
  de: {
    title: "Sun Pyramids Tours installieren",
    bodyPrompt: "Fügen Sie die App für schnelleren Zugriff auf Ihr Gerät hinzu.",
    bodyIos: "Tippen Sie auf Teilen und dann auf „Zum Home-Bildschirm“.",
    install: "Installieren",
    dismiss: "Installationshinweis schließen",
    shareHint: "Teilen",
    dialogLabel: "Sun Pyramids Tours App installieren",
  },
  it: {
    title: "Installa Sun Pyramids Tours",
    bodyPrompt: "Aggiungi l'app al tuo dispositivo per un accesso più rapido.",
    bodyIos: "Tocca Condividi, poi «Aggiungi alla schermata Home».",
    install: "Installa",
    dismiss: "Chiudi avviso di installazione",
    shareHint: "Condividi",
    dialogLabel: "Installa l'app Sun Pyramids Tours",
  },
  pt: {
    title: "Instalar Sun Pyramids Tours",
    bodyPrompt: "Adicione o app ao seu dispositivo para acesso mais rápido.",
    bodyIos: "Toque em Compartilhar e depois em «Adicionar à Tela de Início».",
    install: "Instalar",
    dismiss: "Fechar aviso de instalação",
    shareHint: "Compartilhar",
    dialogLabel: "Instalar o app Sun Pyramids Tours",
  },
  es: {
    title: "Instalar Sun Pyramids Tours",
    bodyPrompt: "Añade la app a tu dispositivo para un acceso más rápido.",
    bodyIos: "Toca Compartir y luego «Añadir a pantalla de inicio».",
    install: "Instalar",
    dismiss: "Cerrar aviso de instalación",
    shareHint: "Compartir",
    dialogLabel: "Instalar la app Sun Pyramids Tours",
  },
  zh: {
    title: "安装 Sun Pyramids Tours",
    bodyPrompt: "将应用添加到您的设备，以便更快速地访问。",
    bodyIos: "点击“共享”，然后选择“添加到主屏幕”。",
    install: "安装",
    dismiss: "关闭安装提示",
    shareHint: "共享",
    dialogLabel: "安装 Sun Pyramids Tours 应用",
  },
};

const DISMISS_STORAGE_KEY = "spt-pwa-install-dismissed-at";
const DISMISS_COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000;
const SHOW_DELAY_MS = 2500;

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

function isBlockedRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  const stripped = stripLocale(pathname);
  return /^\/(?:cart|auth|order\/payment|social-login)(?:\/|$)/i.test(stripped);
}

type PromptMode = "hidden" | "native" | "ios";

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
    (nextMode: Exclude<PromptMode, "hidden">) => {
      clearTimer();
      delayTimerRef.current = window.setTimeout(() => {
        delayTimerRef.current = null;
        if (!isStandaloneMode() && !isDismissedRecently()) {
          setMode(nextMode);
        }
      }, SHOW_DELAY_MS);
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
      deferredPromptRef.current = event as BeforeInstallPromptEvent;
      if (!isDismissedRecently()) {
        scheduleReveal("native");
      }
    };

    const handleAppInstalled = () => {
      clearTimer();
      deferredPromptRef.current = null;
      setMode("hidden");
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    if (isIosDevice()) {
      scheduleReveal("ios");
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
