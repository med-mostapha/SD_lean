"use client";

import { useSyncExternalStore } from "react";
import { chapters, type ChapterSlug } from "@/content/chapters";

/** Progression saved in the browser (no backend). */
export type Progress = Partial<
  Record<ChapterSlug, { done: string[]; bestScore?: number }>
>;

const KEY = "sdlearn:progress";
const EMPTY: Progress = {};
const listeners = new Set<() => void>();

let cachedRaw: string | null = null;
let cachedValue: Progress = EMPTY;

function read(): Progress {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cachedRaw) return cachedValue;
  cachedRaw = raw;
  try {
    cachedValue = raw ? (JSON.parse(raw) as Progress) : EMPTY;
  } catch {
    cachedValue = EMPTY;
  }
  return cachedValue;
}

function write(next: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full or disabled: progress is simply not saved */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => e.key === KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function markSectionDone(slug: ChapterSlug, sectionId: string) {
  const p = read();
  const entry = p[slug] ?? { done: [] };
  if (entry.done.includes(sectionId)) return;
  write({ ...p, [slug]: { ...entry, done: [...entry.done, sectionId] } });
}

export function saveBestScore(slug: ChapterSlug, score: number) {
  const p = read();
  const entry = p[slug] ?? { done: [] };
  if ((entry.bestScore ?? -1) >= score) return;
  write({ ...p, [slug]: { ...entry, bestScore: score } });
}

/** Percentage (0–100) of the chapter's sections marked as done. */
export function chapterPercent(progress: Progress, slug: ChapterSlug): number {
  const chapter = chapters.find((c) => c.slug === slug);
  if (!chapter) return 0;
  const done = progress[slug]?.done.filter((id) =>
    chapter.sections.some((s) => s.id === id),
  ).length;
  return Math.round(((done ?? 0) / chapter.sections.length) * 100);
}
