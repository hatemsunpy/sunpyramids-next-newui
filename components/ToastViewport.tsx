"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import {
  dismissToast,
  getToastsSnapshot,
  subscribeToasts,
  type ToastItem,
} from "@/lib/toast";
import { toastCopy } from "@/lib/toast-copy";
import { localeFromPathname } from "@/lib/locales";

const EMPTY_SERVER_SNAPSHOT: readonly ToastItem[] = [];

function getServerSnapshot(): readonly ToastItem[] {
  return EMPTY_SERVER_SNAPSHOT;
}

function variantIcon(variant: ToastItem["variant"]) {
  if (variant === "success") return <CheckCircle2 size={18} aria-hidden="true" />;
  if (variant === "error") return <AlertCircle size={18} aria-hidden="true" />;
  return <Info size={18} aria-hidden="true" />;
}

type PauseReason = "hover" | "focus";

function ToastCard({ item, dismissLabel }: { item: ToastItem; dismissLabel: string }) {
  const timeoutRef = useRef<number | null>(null);
  const remainingRef = useRef(item.duration);
  const startedAtRef = useRef(0);
  const pauseReasonsRef = useRef<Set<PauseReason>>(new Set());

  const clearTimer = useCallback(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const schedule = useCallback(
    (ms: number) => {
      if (ms <= 0 || item.exiting) return;
      startedAtRef.current = Date.now();
      timeoutRef.current = window.setTimeout(() => {
        timeoutRef.current = null;
        dismissToast(item.id);
      }, ms);
    },
    [item.exiting, item.id],
  );

  useEffect(() => {
    if (item.duration <= 0 || item.exiting) return;
    schedule(remainingRef.current);
    return clearTimer;
  }, [clearTimer, item.duration, item.exiting, schedule]);

  const pause = useCallback(
    (reason: PauseReason) => {
      if (item.duration <= 0 || item.exiting) return;
      pauseReasonsRef.current.add(reason);
      if (pauseReasonsRef.current.size > 1 || timeoutRef.current === null) return;
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
      remainingRef.current = Math.max(0, remainingRef.current - (Date.now() - startedAtRef.current));
    },
    [item.duration, item.exiting],
  );

  const resume = useCallback(
    (reason: PauseReason) => {
      if (!pauseReasonsRef.current.delete(reason)) return;
      if (item.exiting || pauseReasonsRef.current.size > 0) return;
      if (remainingRef.current <= 0) {
        dismissToast(item.id);
        return;
      }
      schedule(remainingRef.current);
    },
    [item.exiting, item.id, schedule],
  );

  function handleBlur(event: React.FocusEvent<HTMLDivElement>) {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    resume("focus");
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    dismissToast(item.id);
  }

  return (
    <div
      className={`spt-toast spt-toast--${item.variant}${item.exiting ? " is-exiting" : ""}`}
      role={item.variant === "error" ? "alert" : "status"}
      aria-live={item.variant === "error" ? "assertive" : "polite"}
      aria-atomic="true"
      onMouseEnter={() => pause("hover")}
      onMouseLeave={() => resume("hover")}
      onFocus={() => pause("focus")}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    >
      <span className="spt-toast__medallion" aria-hidden="true">
        {variantIcon(item.variant)}
      </span>
      <p className="spt-toast__message">{item.message}</p>
      <button
        type="button"
        className="spt-toast__close"
        aria-label={dismissLabel}
        onClick={() => dismissToast(item.id)}
      >
        <X size={15} aria-hidden="true" />
      </button>
      {item.duration > 0 ? (
        <span
          className="spt-toast__progress"
          aria-hidden="true"
          style={{ animationDuration: `${item.duration}ms` }}
        />
      ) : null}
    </div>
  );
}

export function ToastViewport() {
  const pathname = usePathname();
  const copy = toastCopy(localeFromPathname(pathname || "/"));
  const toasts = useSyncExternalStore(subscribeToasts, getToastsSnapshot, getServerSnapshot);

  return (
    <section className="spt-toast-viewport" aria-label={copy.regionLabel}>
      {toasts.map((item) => (
        <ToastCard key={item.id} item={item} dismissLabel={copy.dismiss} />
      ))}
    </section>
  );
}
