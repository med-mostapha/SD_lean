import { chapters, type ChapterSlug } from "@/content/chapters";
import { cxLessons } from "@/content/complexite";
import { ptrLessons } from "@/content/pointeurs";
import { sortLessons, sortOrder, type QcmQuestion } from "@/content/tris";
import { lpLessons } from "@/content/listes";
import type { QuizQuestion } from "@/lib/quiz/types";
import { lessonQuestion } from "@/lib/quiz/lesson";
import { complexiteExtra } from "./complexite";
import { pointeursExtra } from "./pointeurs";
import { trisExtra } from "./tris";
import { listesExtra } from "./listes-piles";

const lessonQcms: Record<ChapterSlug, { lesson: string; qcm: QcmQuestion[] }[]> = {
  complexite: cxLessons.map((l) => ({ lesson: l.slug, qcm: l.qcm })),
  pointeurs: ptrLessons.map((l) => ({ lesson: l.slug, qcm: l.qcm })),
  tris: sortOrder.map((a) => ({ lesson: a, qcm: sortLessons[a].qcm })),
  "listes-piles": lpLessons.map((l) => ({ lesson: l.slug, qcm: l.qcm })),
};

const extra: Record<ChapterSlug, QuizQuestion[]> = {
  complexite: complexiteExtra,
  pointeurs: pointeursExtra,
  tris: trisExtra,
  "listes-piles": listesExtra,
};

/** Every fixed question of a chapter: the lesson QCMs, then the extra questions (order, output…). */
export function chapterBank(slug: ChapterSlug): QuizQuestion[] {
  const fromLessons = lessonQcms[slug].flatMap(({ lesson, qcm }) => qcm.map((q, i) => lessonQuestion(slug, lesson, q, i)));
  return [...fromLessons, ...extra[slug]];
}

export const bank: Record<ChapterSlug, QuizQuestion[]> = Object.fromEntries(chapters.map((c) => [c.slug, chapterBank(c.slug)])) as Record<
  ChapterSlug,
  QuizQuestion[]
>;

export { kindLabel } from "./labels";
