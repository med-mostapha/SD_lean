import { useMemo, useSyncExternalStore } from "react";

/**
 * Work in progress for the browser tab (sessionStorage): a quiz being played, a mock exam
 * and its timer, the annales "mode devoir" and its drafts. Coming back to the page, after
 * a reload or after visiting other pages, picks up where the student was. Closing the tab
 * forgets it. A memory copy keeps it working when storage is disabled.
 */
const PREFIX = "sdlearn:run:";
const mem = new Map<string, string | null>();
const listeners = new Set<() => void>();

export function readRun(key: string): string | null {
  if (mem.has(key)) return mem.get(key)!;
  let raw: string | null = null;
  try {
    raw = window.sessionStorage.getItem(PREFIX + key);
  } catch {
    /* storage disabled */
  }
  mem.set(key, raw);
  return raw;
}

function write(key: string, raw: string | null) {
  mem.set(key, raw);
  try {
    if (raw === null) window.sessionStorage.removeItem(PREFIX + key);
    else window.sessionStorage.setItem(PREFIX + key, raw);
  } catch {
    /* storage full or disabled: kept in memory only */
  }
  listeners.forEach((l) => l());
}

export const saveRun = (key: string, value: unknown) => write(key, JSON.stringify(value));
export const clearRun = (key: string) => write(key, null);

/** Removes every saved run whose key starts with the prefix (e.g. all the runner states of a quiz). */
export function clearRuns(prefix: string) {
  const keys = new Set([...mem.keys()].filter((k) => k.startsWith(prefix)));
  try {
    for (let i = 0; i < window.sessionStorage.length; i++) {
      const k = window.sessionStorage.key(i);
      if (k?.startsWith(PREFIX + prefix)) keys.add(k.slice(PREFIX.length));
    }
  } catch {
    /* storage disabled */
  }
  keys.forEach((k) => write(k, null));
}

export function parseRun<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/** The saved run, or null; null during server rendering and hydration, then the saved value. */
export function useRun<T>(key: string, valid: (v: T) => boolean = () => true): T | null {
  const raw = useSyncExternalStore(subscribe, () => readRun(key), () => null);
  return useMemo(() => {
    const v = parseRun<T>(raw);
    return v !== null && valid(v) ? v : null;
    // `valid` is a pure check of the shape, only the stored text matters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raw]);
}
