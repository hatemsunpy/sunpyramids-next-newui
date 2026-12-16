"use client";

import { useEffect, useId, useState, type KeyboardEvent } from "react";
import { CheckCircle2, Eye, Glasses, Sparkles, SunMedium } from "lucide-react";
import type {
  EclipseFinishKey,
  EclipseModeKey,
  SolarEclipseFinishOption,
  SolarEclipseShowcaseMode,
} from "@/components/solar-eclipse-glasses-copy";
import styles from "@/styles/solar-eclipse-glasses.module.scss";

export const ECLIPSE_FINISH_EVENT = "spt:eclipse-finish-change";

export type EclipseFinishEventDetail = {
  finish: EclipseFinishKey;
  source: "showcase" | "form";
};

function ModeIcon({ id }: { id: EclipseModeKey }) {
  if (id === "eclipse") return <Sparkles size={16} aria-hidden="true" />;
  if (id === "daywear") return <SunMedium size={16} aria-hidden="true" />;
  return <Glasses size={16} aria-hidden="true" />;
}

export function SolarEclipseEyewearShowcase({
  eyebrow,
  title,
  intro,
  modes,
  flatlayCaption,
  finishesTitle,
  finishes,
  inBoxTitle,
  inBoxItems,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  modes: ReadonlyArray<SolarEclipseShowcaseMode>;
  flatlayCaption: string;
  finishesTitle: string;
  finishes: ReadonlyArray<SolarEclipseFinishOption>;
  inBoxTitle: string;
  inBoxItems: ReadonlyArray<string>;
}) {
  const baseId = useId();
  const [activeMode, setActiveMode] = useState<EclipseModeKey>("eclipse");
  const [selectedFinish, setSelectedFinish] = useState<EclipseFinishKey>("noir");

  useEffect(() => {
    function handleSync(event: Event) {
      const custom = event as CustomEvent<EclipseFinishEventDetail>;
      if (!custom.detail || custom.detail.source === "showcase") return;
      if (custom.detail.finish === "noir" || custom.detail.finish === "tortie") {
        setSelectedFinish(custom.detail.finish);
      }
    }
    window.addEventListener(ECLIPSE_FINISH_EVENT, handleSync);
    return () => window.removeEventListener(ECLIPSE_FINISH_EVENT, handleSync);
  }, []);

  function selectFinish(finish: EclipseFinishKey) {
    setSelectedFinish(finish);
    window.dispatchEvent(
      new CustomEvent<EclipseFinishEventDetail>(ECLIPSE_FINISH_EVENT, {
        detail: { finish, source: "showcase" },
      }),
    );
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % modes.length;
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + modes.length) % modes.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = modes.length - 1;

    if (nextIndex !== null) {
      event.preventDefault();
      const targetMode = modes[nextIndex];
      if (!targetMode) return;
      setActiveMode(targetMode.id);
      const nextBtn = document.getElementById(`${baseId}-tab-${targetMode.id}`);
      nextBtn?.focus();
    }
  }

  const currentMode = modes.find((m) => m.id === activeMode) ?? modes[0];

  return (
    <section className={styles.columnSection} aria-labelledby="eclipse-showcase-heading">
      <header className={styles.sectionHeading}>
        <p className={styles.sectionEyebrow}>{eyebrow}</p>
        <h2 id="eclipse-showcase-heading" className={styles.sectionTitle}>
          {title}
        </h2>
        <p className={styles.sectionIntro}>{intro}</p>
      </header>

      <div className={styles.showcaseTabs} role="tablist" aria-label={title}>
        {modes.map((mode, idx) => {
          const isSelected = mode.id === activeMode;
          return (
            <button
              key={mode.id}
              id={`${baseId}-tab-${mode.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`${baseId}-panel-${mode.id}`}
              tabIndex={isSelected ? 0 : -1}
              className={`${styles.showcaseTabBtn}${isSelected ? ` ${styles.showcaseTabBtnActive}` : ""}`}
              onClick={() => setActiveMode(mode.id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
            >
              <ModeIcon id={mode.id} />
              <span>{mode.title}</span>
            </button>
          );
        })}
      </div>

      <div className={styles.showcaseGrid}>
        {modes.map((mode) => {
          const isActive = mode.id === activeMode;
          return (
            <button
              key={mode.id}
              type="button"
              aria-pressed={isActive}
              className={`${styles.modeCard}${isActive ? ` ${styles.modeCardActive}` : ""}`}
              onClick={() => setActiveMode(mode.id)}
            >
              <div className={styles.modeImgWrap}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={mode.image}
                  alt={mode.title}
                  width={424}
                  height={336}
                  loading="lazy"
                />
              </div>
              <div className={styles.modeCardBody}>
                <div className={styles.modeCardHead}>
                  <ModeIcon id={mode.id} />
                  <strong>{mode.title}</strong>
                </div>
                <p className={styles.modeCardSub}>{mode.subtitle}</p>
                <span className={mode.isSafeForSun ? styles.pillSafe : styles.pillWarn}>
                  {mode.badge}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {currentMode && (
        <div
          id={`${baseId}-panel-${currentMode.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${currentMode.id}`}
          className={styles.modeActivePanel}
        >
          <div className={styles.modeActiveHead}>
            <span className={styles.modeActiveIcon}>
              <Eye size={18} aria-hidden="true" />
            </span>
            <div>
              <h3>
                {currentMode.title} — {currentMode.subtitle}
              </h3>
              <span className={currentMode.isSafeForSun ? styles.pillSafe : styles.pillWarn}>
                {currentMode.badge}
              </span>
            </div>
          </div>
          <p>{currentMode.detail}</p>
        </div>
      )}

      <figure className={styles.flatlayFigure}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/eclipse-eyewear/frame-flatlay.webp"
          alt={flatlayCaption}
          width={1386}
          height={274}
          loading="lazy"
        />
        <figcaption>{flatlayCaption}</figcaption>
      </figure>

      <div className={styles.showcaseSplitMeta}>
        <div className={styles.finishBox}>
          <h3 className={styles.subSectionTitle}>{finishesTitle}</h3>
          <div className={styles.finishGrid}>
            {finishes.map((finish) => {
              const pressed = selectedFinish === finish.id;
              return (
                <button
                  key={finish.id}
                  type="button"
                  aria-pressed={pressed}
                  className={`${styles.finishBtn}${pressed ? ` ${styles.finishBtnActive}` : ""}`}
                  onClick={() => selectFinish(finish.id)}
                >
                  <span
                    className={styles.finishSwatch}
                    style={{ backgroundColor: finish.swatch }}
                    aria-hidden="true"
                  />
                  <span className={styles.finishText}>
                    <strong>{finish.name}</strong>
                    <span>{finish.detail}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.inBoxPanel}>
          <h3 className={styles.subSectionTitle}>{inBoxTitle}</h3>
          <ul className={styles.inBoxGrid}>
            {inBoxItems.map((item) => (
              <li key={item}>
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

