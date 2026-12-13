"use client";

import { useSyncExternalStore } from "react";
import { chapters, type ChapterSlug, type Lesson } from "@/content/chapters";

/** Result of a lesson's QCM. */
export type QuizResult = { last: number; best: number; total: number; at: number };

/** Progression saved in the browser (no backend). `done` holds lesson part ids, `quiz` the QCM results by lesson slug. */
export type ChapterProgress = { done: string[]; bestScore?: number; quiz?: Record<string, QuizResult> };
export type Progress = Partial<Record<ChapterSlug, ChapterProgress>>;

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

export function saveQuizResult(slug: ChapterSlug, lesson: string, score: number, total: number) {
  const p = read();
  const entry = p[slug] ?? { done: [] };
  const prev = entry.quiz?.[lesson];
  const result: QuizResult = { last: score, best: Math.max(score, prev?.best ?? 0), total, at: Date.now() };
  write({ ...p, [slug]: { ...entry, quiz: { ...entry.quiz, [lesson]: result } } });
}

export function quizResult(progress: Progress, slug: ChapterSlug, lesson: string): QuizResult | undefined {
  return progress[slug]?.quiz?.[lesson];
}

/** Done items / total items of a lesson: each part, plus the QCM. */
function lessonCounts(progress: Progress, slug: ChapterSlug, lesson: Lesson) {
  const done = progress[slug]?.done ?? [];
  const parts = lesson.parts.filter((p) => done.includes(p.id)).length;
  const quiz = lesson.qcm && quizResult(progress, slug, lesson.slug) ? 1 : 0;
  return { done: parts + quiz, total: lesson.parts.length + (lesson.qcm ? 1 : 0) };
}

export function lessonPercent(progress: Progress, slug: ChapterSlug, lesson: Lesson): number {
  const c = lessonCounts(progress, slug, lesson);
  return c.total ? Math.round((c.done / c.total) * 100) : 0;
}

/** A lesson with a QCM is done once the QCM is answered; otherwise when all its parts are done. */
export function isLessonDone(progress: Progress, slug: ChapterSlug, lesson: Lesson): boolean {
  if (lesson.qcm) return !!quizResult(progress, slug, lesson.slug);
  const done = progress[slug]?.done ?? [];
  return lesson.parts.every((p) => done.includes(p.id));
}

/** Percentage (0–100) of all the items (parts + QCM) of the chapter's lessons. */
export function chapterPercent(progress: Progress, slug: ChapterSlug): number {
  const chapter = chapters.find((c) => c.slug === slug);
  if (!chapter) return 0;
  let done = 0;
  let total = 0;
  for (const l of chapter.lessons) {
    const c = lessonCounts(progress, slug, l);
    done += c.done;
    total += c.total;
  }
  return total ? Math.round((done / total) * 100) : 0;
}

/** Number of finished lessons and number of lessons in the chapter. */
export function lessonsDone(progress: Progress, slug: ChapterSlug): { done: number; total: number } {
  const chapter = chapters.find((c) => c.slug === slug);
  if (!chapter) return { done: 0, total: 0 };
  return { done: chapter.lessons.filter((l) => isLessonDone(progress, slug, l)).length, total: chapter.lessons.length };
}
