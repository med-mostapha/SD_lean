"use client";

import { useSyncExternalStore } from "react";
import type { ChapterSlug } from "@/content/chapters";
import type { QuizQuestion, QuizResultItem } from "@/lib/quiz/types";

/** Scores in percent. */
export type ChapterScore = { best: number; last: number; sessions: number };
export type ExamRecord = { at: number; score: number; total: number; minutes: number; chapters: ChapterSlug[] };
export type QuizStore = {
  chapters: Partial<Record<ChapterSlug, ChapterScore>>;
  /** The last 5 exams, most recent first. */
  exams: ExamRecord[];
  /** Questions answered wrong (most recent first, at most 20); removed once answered right. Stored whole, so generated ones can be replayed. */
  missed: QuizQuestion[];
};

const KEY = "sdlearn:quiz";
const EMPTY: QuizStore = { chapters: {}, exams: [], missed: [] };
const MAX_MISSED = 20;
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedValue: QuizStore = EMPTY;

function read(): QuizStore {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cachedRaw) return cachedValue;
  cachedRaw = raw;
  try {
    cachedValue = raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<QuizStore>) } : EMPTY;
  } catch {
    cachedValue = EMPTY;
  }
  return cachedValue;
}

function write(next: QuizStore) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage disabled: not saved */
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

export function useQuizStore(): QuizStore {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

const pct = (score: number, total: number) => (total ? Math.round((100 * score) / total) : 0);

/** Pure update of the mistakes list: wrong answers go first, right answers leave the list. */
export function updateMissed(missed: QuizQuestion[], results: QuizResultItem[]): QuizQuestion[] {
  const rightIds = new Set(results.filter((r) => r.right).map((r) => r.q.id));
  const wrong = results.filter((r) => !r.right && r.answer !== undefined).map((r) => r.q);
  const wrongIds = new Set(wrong.map((q) => q.id));
  return [...wrong, ...missed.filter((q) => !rightIds.has(q.id) && !wrongIds.has(q.id))].slice(0, MAX_MISSED);
}

/** Remember mistakes from any quiz (lesson QCM, training, exam, mistakes review). */
export function recordAnswers(results: QuizResultItem[]) {
  const s = read();
  write({ ...s, missed: updateMissed(s.missed, results) });
}

export function saveChapterScore(slug: ChapterSlug, score: number, total: number) {
  const s = read();
  const p = pct(score, total);
  const prev = s.chapters[slug];
  write({ ...s, chapters: { ...s.chapters, [slug]: { best: Math.max(p, prev?.best ?? 0), last: p, sessions: (prev?.sessions ?? 0) + 1 } } });
}

export function saveExam(rec: ExamRecord) {
  const s = read();
  write({ ...s, exams: [rec, ...s.exams].slice(0, 5) });
}
