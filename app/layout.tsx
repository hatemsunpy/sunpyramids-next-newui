import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { headers } from "next/headers";
import { HtmlLangSynchronizer } from "@/components/HtmlLangSynchronizer";
import { RouteAnalytics } from "@/components/RouteAnalytics";
import { ThirdPartyScripts } from "@/components/ThirdPartyScripts";
import { DatePickerEnhancer } from "@/components/DatePickerEnhancer";
import { ButtonGlassEffects } from "@/components/ButtonGlassEffects";
import { ImageBlurEffects } from "@/components/ImageBlurEffects";
import { NavigationLoadingBar } from "@/components/NavigationLoadingBar";
import { ToastViewport } from "@/components/ToastViewport";
import { PwaInstallPrompt } from "@/components/PwaInstallPrompt";
import { isLocale } from "@/lib/locales";
import "./globals.scss";

const themeScript = `(() => {
  let saved;
  try {
    saved = localStorage.getItem("sunpyramids-theme");
  } catch {}
  const theme = saved === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
})();`;

const installPromptCaptureScript = `(() => {
  window.__sptDeferredInstallPrompt = null;
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    window.__sptDeferredInstallPrompt = event;
  });
  window.addEventListener("appinstalled", () => {
    window.__sptDeferredInstallPrompt = null;
  });
})();`;

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://sunpyramidstours.com"),
  title: {
    default: "Sun Pyramids Tours",
    template: "%s | Sun Pyramids Tours",
  },
  description: "Sun Pyramids Tours offers Egypt tours, Nile cruises, day tours, and vacation packages.",
  applicationName: "Sun Pyramids Tours",
  appleWebApp: {
    capable: true,
    title: "Sun Pyramids",
    statusBarStyle: "default",
  },
  icons: {
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#163a96",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const routeLocale = (await headers()).get("x-sunpyramids-route-locale") || "en";
  const lang = isLocale(routeLocale) ? routeLocale : "en";
  return (
    <html lang={lang} data-theme="light" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/TripSans-Regular.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/TripSans-Bold.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: installPromptCaptureScript }} />
      </head>
      <body>
        <Suspense fallback={null}><NavigationLoadingBar /></Suspense>
        <Suspense fallback={null}><ToastViewport /></Suspense>
        <HtmlLangSynchronizer />
        <DatePickerEnhancer />
        <ButtonGlassEffects />
        <ImageBlurEffects />
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-KDF33T7"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        {children}
        <Suspense fallback={null}><RouteAnalytics /></Suspense>
        <Suspense fallback={null}><PwaInstallPrompt /></Suspense>
        <ThirdPartyScripts />
      </body>
    </html>
  );
}
