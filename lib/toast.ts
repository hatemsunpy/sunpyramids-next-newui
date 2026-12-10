export type ToastVariant = "success" | "error" | "info";

export type ToastItem = {
  id: string;
  variant: ToastVariant;
  message: string;
  duration: number;
  createdAt: number;
  exiting?: boolean;
};

export type ToastOptions = {
  duration?: number;
  id?: string;
};

const DEFAULT_DURATIONS: Record<ToastVariant, number> = {
  success: 3500,
  error: 4500,
  info: 3500,
};

const DEDUPE_WINDOW_MS = 400;
const STACK_LIMIT = 4;
const EXIT_DURATION_MS = 180;

// Referentially stable empty snapshot shared by the client store and the
// server snapshot, so useSyncExternalStore never loops on a fresh [].
const EMPTY_SNAPSHOT: readonly ToastItem[] = [];

let items: ToastItem[] = [];
let snapshot: readonly ToastItem[] = EMPTY_SNAPSHOT;
const listeners = new Set<() => void>();
const exitTimers = new Map<string, number>();
let idCounter = 0;

function emit() {
  snapshot = items;
  for (const listener of listeners) listener();
}

function commit(next: ToastItem[]) {
  items = next;
  emit();
}

function createId() {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
  } catch {
    // Older browsers without crypto.randomUUID fall back to a counter.
  }
  idCounter += 1;
  return `toast-${Date.now()}-${idCounter}`;
}

function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
}

function resolveDuration(variant: ToastVariant, options?: ToastOptions) {
  const requested = options?.duration;
  if (typeof requested === "number" && Number.isFinite(requested)) {
    return Math.max(0, Math.round(requested));
  }
  return DEFAULT_DURATIONS[variant];
}

function addToast(variant: ToastVariant, message: string, options?: ToastOptions): string | null {
  if (typeof window === "undefined") return null;
  const trimmed = message.trim();
  if (!trimmed) return null;

  const now = Date.now();
  const duplicate = items.find(
    (item) =>
      !item.exiting &&
      item.variant === variant &&
      now - item.createdAt <= DEDUPE_WINDOW_MS &&
      item.message === trimmed,
  );
  if (duplicate) return duplicate.id;

  if (options?.id) {
    const existingId = items.find((item) => item.id === options.id);
    if (existingId) return existingId.id;
  }

  const next: ToastItem = {
    id: options?.id || createId(),
    variant,
    message: trimmed,
    duration: resolveDuration(variant, options),
    createdAt: now,
  };

  const withRoom = items.length >= STACK_LIMIT ? items.slice(items.length - STACK_LIMIT + 1) : items;
  commit([...withRoom, next]);
  return next.id;
}

export const toast = {
  success(message: string, options?: ToastOptions): string | null {
    return addToast("success", message, options);
  },
  error(message: string, options?: ToastOptions): string | null {
    return addToast("error", message, options);
  },
  info(message: string, options?: ToastOptions): string | null {
    return addToast("info", message, options);
  },
};

export function removeToastImmediately(id: string): void {
  if (typeof window === "undefined") return;
  const timer = exitTimers.get(id);
  if (timer !== undefined) {
    window.clearTimeout(timer);
    exitTimers.delete(id);
  }
  if (!items.some((item) => item.id === id)) return;
  commit(items.filter((item) => item.id !== id));
}

export function dismissToast(id: string): void {
  if (typeof window === "undefined") return;
  const target = items.find((item) => item.id === id);
  if (!target || target.exiting) return;

  if (prefersReducedMotion()) {
    removeToastImmediately(id);
    return;
  }

  commit(items.map((item) => (item.id === id ? { ...item, exiting: true } : item)));
  if (exitTimers.has(id)) return;
  const timer = window.setTimeout(() => {
    exitTimers.delete(id);
    removeToastImmediately(id);
  }, EXIT_DURATION_MS);
  exitTimers.set(id, timer);
}

export function clearToasts(): void {
  if (typeof window === "undefined") return;
  for (const timer of exitTimers.values()) {
    window.clearTimeout(timer);
  }
  exitTimers.clear();
  if (items.length === 0) return;
  commit([]);
}

export function subscribeToasts(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getToastsSnapshot(): readonly ToastItem[] {
  return snapshot;
}
