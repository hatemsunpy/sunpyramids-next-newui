"use client";

import { startTransition, useEffect } from "react";
import { getImageBlurBatch } from "@/app/actions/image-blur";
import { blurredImageBackground } from "@/lib/image-blur";

const cache = new Map<string, { image: string; expires: number }>();
const candidates = "img, [style*='background'], .home-help-panel, .page-hero, .landing-hero, .blogs-page-hero, .blog-post-hero, .need-help-band .container-shell, .tour-make-trip, .account-hero";
const CARD_PHOTO_ATTR = "data-tour-card-photo";

type PendingImage = {
  element: HTMLElement;
  source: string;
  isLoaded: () => boolean;
  readObjectFit: () => "contain" | "cover" | undefined;
  apply: (image: string, objectFit?: "contain" | "cover") => void;
  cleanup: () => void;
};

function applyDeferredCardPhoto(element: HTMLElement) {
  const photo = element.getAttribute(CARD_PHOTO_ATTR);
  if (!photo) return;
  element.style.setProperty("--tour-card-photo", `url(${JSON.stringify(photo)})`);
}

export function ImageBlurEffects() {
  useEffect(() => {
    let disposed = false;
    let busy = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tracked = new Map<HTMLElement, PendingImage>();
    const queued = new Set<PendingImage>();
    const observedCardPhotos = new Map<HTMLElement, string>();

    const cardPhotoObserver = typeof IntersectionObserver === "undefined"
      ? null
      : new IntersectionObserver((entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const element = entry.target as HTMLElement;
            cardPhotoObserver?.unobserve(element);
            applyDeferredCardPhoto(element);
          }
        }, { rootMargin: "600px 0px" });

    function observeCardPhoto(element: HTMLElement) {
      const photo = element.getAttribute(CARD_PHOTO_ATTR);
      if (!photo) return;
      if (observedCardPhotos.get(element) === photo) return;
      observedCardPhotos.set(element, photo);
      if (!cardPhotoObserver) {
        applyDeferredCardPhoto(element);
        return;
      }
      cardPhotoObserver.observe(element);
    }

    function schedule() {
      if (disposed || busy || timer) return;
      timer = setTimeout(() => {
        timer = undefined;
        for (const item of queued) if (item.isLoaded()) queued.delete(item);
        const batch = [...queued].slice(0, 16);
        batch.forEach((item) => queued.delete(item));
        if (!batch.length) return;
        busy = true;
        startTransition(async () => {
          try {
            const previews = await getImageBlurBatch([...new Set(batch.map((item) => item.source))]);
            if (disposed) return;
            // Read computed layout properties before any DOM writes to avoid forced synchronous reflow.
            const ready = batch
              .map((item) => {
                const preview = previews[item.source];
                if (!preview || tracked.get(item.element) !== item || item.isLoaded()) return null;
                return { item, preview, objectFit: item.readObjectFit() };
              })
              .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
            for (const { item, preview, objectFit } of ready) {
              if (cache.size >= 512) cache.delete(cache.keys().next().value!);
              cache.set(item.source, { image: preview, expires: Date.now() + 300_000 });
              item.apply(preview, objectFit);
            }
          } catch {
            // The original image continues loading when a preview is unavailable.
          } finally {
            busy = false;
            schedule();
          }
        });
      }, 30);
    }

    const visibility = new IntersectionObserver((entries) => {
      const cachedHits: Array<{ item: PendingImage; image: string; objectFit?: "contain" | "cover" }> = [];
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        visibility.unobserve(entry.target);
        const item = tracked.get(entry.target as HTMLElement);
        if (!item || item.isLoaded()) continue;
        const cached = cache.get(item.source);
        if (cached && cached.expires > Date.now()) {
          cachedHits.push({ item, image: cached.image, objectFit: item.readObjectFit() });
        } else {
          queued.add(item);
        }
      }
      for (const hit of cachedHits) {
        hit.item.apply(hit.image, hit.objectFit);
      }
      schedule();
    }, { rootMargin: "300px" });

    function track(element: HTMLElement) {
      const isImage = element instanceof HTMLImageElement;
      if (isImage && element.matches(".hero-media-slide[aria-hidden=\"true\"]")) return;
      const originalBackground = element.style.backgroundImage;
      const background = isImage ? "" : originalBackground || getComputedStyle(element).backgroundImage;
      const previous = tracked.get(element);
      // Server-rendered banners already include a preview before hydration.
      if (!isImage && element.hasAttribute("data-image-blur-preview")) {
        if (previous) { previous.cleanup(); queued.delete(previous); tracked.delete(element); }
        return;
      }
      const backgroundURL = background.match(/url\((?:"([^"]*)"|'([^']*)'|([^)]*))\)/);
      const source = isImage
        ? element.getAttribute("data-image-source") || element.src || element.currentSrc
        : backgroundURL?.[1] || backgroundURL?.[2] || backgroundURL?.[3]?.trim();
      if (!source || source.startsWith("data:") || source.startsWith("blob:")) return;
      if (previous && background.includes("data:image/svg+xml")) return;
      let url: URL;
      try { url = new URL(source, window.location.origin); } catch { return; }
      if (!/\.(avif|gif|jpe?g|png|svg|webp)$/i.test(url.pathname)) return;
      const requestSource = url.origin === window.location.origin ? `${url.pathname}${url.search}` : url.href;
      if (previous?.source === requestSource) return;
      if (previous) { previous.cleanup(); queued.delete(previous); tracked.delete(element); }
      const image = isImage ? element : new window.Image();
      if (isImage && image.complete && image.naturalWidth > 0) return;
      let finished = false;
      let appliedBackground = "";
      const restore = () => {
        finished = true;
        visibility.unobserve(element);
        element.classList.remove("site-image-loading");
        element.style.removeProperty("--site-image-blur");
        element.style.removeProperty("--site-image-blur-size");
        if (!isImage && element.style.backgroundImage === appliedBackground) {
          if (originalBackground) element.style.backgroundImage = originalBackground;
          else element.style.removeProperty("background-image");
        }
      };
      const item: PendingImage = {
        element,
        source: requestSource,
        isLoaded: () => finished || (image.complete && image.naturalWidth > 0),
        readObjectFit: () => (isImage ? (getComputedStyle(element).objectFit === "contain" ? "contain" : "cover") : undefined),
        apply: (preview, objectFit) => {
          if (isImage) {
            element.style.setProperty("--site-image-blur", blurredImageBackground(preview));
            element.style.setProperty("--site-image-blur-size", objectFit ?? "cover");
            element.classList.add("site-image-loading");
          } else {
            element.style.backgroundImage = `${background}, ${blurredImageBackground(preview)}`;
            appliedBackground = element.style.backgroundImage;
          }
        },
        cleanup: () => {
          image.removeEventListener("load", restore);
          image.removeEventListener("error", restore);
          restore();
        },
      };
      image.addEventListener("load", restore);
      image.addEventListener("error", restore);
      tracked.set(element, item);
      if (!isImage) image.src = source;
      visibility.observe(element);
    }

    function scan(root: ParentNode) {
      if (root instanceof HTMLElement) {
        if (root.hasAttribute(CARD_PHOTO_ATTR)) observeCardPhoto(root);
        if (root.matches(candidates)) track(root);
      }
      root.querySelectorAll<HTMLElement>(`[${CARD_PHOTO_ATTR}]`).forEach(observeCardPhoto);
      root.querySelectorAll<HTMLElement>(candidates).forEach(track);
    }

    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === "attributes" && record.target instanceof HTMLElement) {
          if (record.attributeName === CARD_PHOTO_ATTR) {
            observeCardPhoto(record.target);
            continue;
          }
          // Skip style writes on elements that can never be blur candidates
          // (e.g. button glass --button-glass-x/y vars). Same final blur
          // result; avoids getComputedStyle/layout work on every pointermove.
          if (!(record.target instanceof HTMLImageElement) && !record.target.matches(candidates)) continue;
          if (record.attributeName !== "style" || !(record.target instanceof HTMLImageElement)) track(record.target);
        }
        record.addedNodes.forEach((node) => { if (node instanceof HTMLElement) scan(node); });
      }
      for (const [element, item] of tracked) {
        if (!element.isConnected) { item.cleanup(); queued.delete(item); tracked.delete(element); }
      }
      for (const element of observedCardPhotos.keys()) {
        if (!element.isConnected) {
          cardPhotoObserver?.unobserve(element);
          observedCardPhotos.delete(element);
        }
      }
    });
    scan(document);
    mutations.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["src", "srcset", "style", "data-image-source", CARD_PHOTO_ATTR],
    });
    return () => {
      disposed = true;
      clearTimeout(timer);
      mutations.disconnect();
      visibility.disconnect();
      cardPhotoObserver?.disconnect();
      tracked.forEach((item) => item.cleanup());
      observedCardPhotos.clear();
      queued.clear();
    };
  }, []);
  return null;
}
