import type { ChapterSlug } from "@/content/chapters";

/** Where to review a question (a lesson page). */
export type Review = { href: string; label: string };

type Base = {
  /** Stable id: "chapitre:leçon:index" for the lesson QCMs, "chapitre:x:nom" for the bank, "gen:…" for generated ones. */
  id: string;
  chapter: ChapterSlug;
  q: string;
  explain: string;
  /** Code shown under the question. */
  code?: string;
  lang?: "cpp" | "pseudo";
  review?: Review;
};

export type QcmQ = Base & { kind: "qcm"; options: string[]; answer: number };
/** Put the steps in order. `steps` is a correct order. With `before`, any order respecting these pairs [a, b] (a before b) is right. */
export type OrderQ = Base & { kind: "order"; steps: string[]; before?: [number, number][] };
/** What does the code print? Each option is a list of printed lines. */
export type OutputQ = Base & { kind: "output"; options: string[][]; answer: number };
/** Next state of an array, drawn as cells. */
export type ArrayQ = Base & { kind: "array"; before: number[]; options: number[][]; answer: number };
/** Typed integer. */
export type NumberQ = Base & { kind: "number"; answer: number };

export type QuizQuestion = QcmQ | OrderQ | OutputQ | ArrayQ | NumberQ;

/** An answer: option index (qcm / output / array), step indices in the chosen order (order), typed text (number). */
export type Answer = number | number[] | string;

export const isComplete = (q: QuizQuestion, a: Answer | undefined): boolean => {
  if (a === undefined) return false;
  if (q.kind === "order") return Array.isArray(a) && a.length === q.steps.length;
  if (q.kind === "number") return typeof a === "string" && a.trim() !== "" && !Number.isNaN(Number(a.trim().replace(",", ".")));
  return typeof a === "number";
};

export function isCorrect(q: QuizQuestion, a: Answer | undefined): boolean {
  if (!isComplete(q, a)) return false;
  switch (q.kind) {
    case "order": {
      const order = a as number[];
      if (q.before) {
        const pos = new Map(order.map((s, k) => [s, k]));
        return new Set(order).size === q.steps.length && q.before.every(([x, y]) => pos.get(x)! < pos.get(y)!);
      }
      return order.every((s, k) => s === k);
    }
    case "number":
      return Number((a as string).trim().replace(",", ".")) === q.answer;
    default:
      return a === q.answer;
  }
}

export type QuizResultItem = { q: QuizQuestion; answer: Answer | undefined; right: boolean };
