"use client";

import Image from "@/components/ResponsiveImage";
import { HOME_HERO_MOBILE, remoteImageURL, responsiveImageSource } from "@/lib/responsive-image";
import { useEffect, useReducer } from "react";

const SLIDE_DURATION_MS = 5000;
const NEXT_SLIDE_LEAD_MS = 2000;
const MOBILE_HERO_WIDTHS = [384, 640, 750, 828, 1080, 1200];

export type HomeHeroCopySlide = {
  title: string;
  accent: string;
  description: string;
};

type ImageStatus = "loading" | "ready" | "failed";
type ImageStatuses = Partial<Record<number, ImageStatus>>;

type CarouselState = {
  active: number;
  pending: number | null;
  statuses: ImageStatuses;
};

type CarouselAction =
  | { type: "prepare" | "select"; index: number }
  | { type: "settle"; index: number; status: "ready" | "failed" };

function carouselReducer(state: CarouselState, action: CarouselAction): CarouselState {
  const { index } = action;
  const status = state.statuses[index];

  switch (action.type) {
    case "prepare":
      if (status) return state;
      return { ...state, statuses: { ...state.statuses, [index]: "loading" } };
    case "select":
      if (status === "failed") return state;
      if (index === state.active || status === "ready") return { ...state, active: index, pending: null };
      return { ...state, pending: index, statuses: { ...state.statuses, [index]: "loading" } };
    case "settle":
      if (status === action.status) return state;
      return {
        statuses: { ...state.statuses, [index]: action.status },
        active: state.pending === index && action.status === "ready" ? index : state.active,
        pending: state.pending === index ? null : state.pending,
      };
  }
}

function adjacentSlide(from: number, step: 1 | -1, count: number, statuses: ImageStatuses): number {
  for (let offset = 1; offset < count; offset++) {
    const index = (from + step * offset + count) % count;
    if (statuses[index] !== "failed") return index;
  }
  return from;
}

export function HomeHeroScene({
  images,
  alt,
  slides,
}: {
  images: string[];
  alt: string;
  slides: HomeHeroCopySlide[];
}) {
  const [{ active, pending, statuses }, dispatch] = useReducer(carouselReducer, {
    active: 0,
    pending: null,
    statuses: { 0: "loading" },
  });
  const count = images.length;
  const activeStatus = statuses[active];
  const next = adjacentSlide(active, 1, count, statuses);

  const goTo = (index: number) => dispatch({ type: "select", index });

  useEffect(() => {
    if (next === active || activeStatus === "loading" || pending !== null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const preload = window.setTimeout(() => {
      dispatch({ type: "prepare", index: next });
    }, SLIDE_DURATION_MS - NEXT_SLIDE_LEAD_MS);
    const transition = window.setTimeout(() => {
      dispatch({ type: "select", index: next });
    }, SLIDE_DURATION_MS);
    return () => {
      window.clearTimeout(preload);
      window.clearTimeout(transition);
    };
  }, [active, activeStatus, next, pending]);

  const copy = slides.length ? slides[active % slides.length] : null;
  const TitleTag = copy && active % slides.length === 0 ? "h1" : "h2";

  return (
    <>
      <div className="home-hero-v2__media">
        {images.map((image, index) => statuses[index] ? (
          <picture key={`${index}:${image}`}>
            {remoteImageURL(image) && (
              <source
                media="(max-width: 640px)"
                sizes="420px"
                srcSet={MOBILE_HERO_WIDTHS.map(width => `${responsiveImageSource(image, width, HOME_HERO_MOBILE)} ${width}w`).join(", ")}
              />
            )}
            <Image
              ref={(element) => {
                if (!element) return;
                // Keep Next Image from restarting the request to replay an error during hydration.
                const onError = () => dispatch({ type: "settle", index, status: "failed" });
                element.addEventListener("error", onError);
                return () => element.removeEventListener("error", onError);
              }}
              onLoad={({ currentTarget }) => dispatch({
                type: "settle",
                index,
                status: currentTarget.naturalWidth > 0 ? "ready" : "failed",
              })}
              src={image}
              alt={alt}
              fill
              loading={index === active || index === pending ? "eager" : "lazy"}
              fetchPriority={index === active || index === pending ? "high" : "low"}
              sizes="(max-width: 640px) 680px, (max-width: 1180px) max(100vw, 1680px), 100vw"
              className="hero-media-slide"
              style={{ opacity: index === active ? 1 : 0 }}
              aria-hidden={index !== active}
            />
          </picture>
        ) : null)}
        {count > 1 && (
          <>
            <button type="button" className="hero-arrow hero-arrow-prev" aria-label="Previous slide" onClick={() => goTo(adjacentSlide(pending ?? active, -1, count, statuses))}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
            </button>
            <button type="button" className="hero-arrow hero-arrow-next" aria-label="Next slide" onClick={() => goTo(adjacentSlide(pending ?? active, 1, count, statuses))}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
            </button>
            <div className="hero-dots">
              {images.map((image, index) => (
                <button
                  key={`${index}:${image}`}
                  type="button"
                  className={index === active ? "hero-dot hero-dot-active" : "hero-dot"}
                  aria-label={`Go to slide ${index + 1}`}
                  aria-current={index === active ? "true" : undefined}
                  onClick={() => goTo(index)}
                />
              ))}
            </div>
          </>
        )}
      </div>
      <div className="home-hero-v2__veil" />
      <div className="home-hero-v2__inner">
        {copy && (
          <div className={`home-hero-v2__copy${active === 0 ? "" : " home-hero-v2__copy--transition"}`} key={active}>
            <TitleTag>
              <span className="home-hero-v2__title-row">{copy.title}</span>{" "}
              <span className="home-hero-v2__title-row home-hero-v2__title-row--accent">
                <span className="home-hero-v2__title-accent">{copy.accent}</span>
              </span>
            </TitleTag>
            <p>{copy.description}</p>
          </div>
        )}
      </div>
    </>
  );
}
