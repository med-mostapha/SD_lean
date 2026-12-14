import { lessonOf, type ChapterSlug } from "@/content/chapters";
import type { QcmQuestion } from "@/content/tris";
import type { QcmQ } from "./types";

/** A lesson QCM as a quiz question; the id is the same everywhere (lesson page, quiz, mistakes). */
export function lessonQuestion(chapter: ChapterSlug, lesson: string, q: QcmQuestion, index: number): QcmQ {
  const l = lessonOf(chapter, lesson);
  return {
    kind: "qcm",
    id: `${chapter}:${lesson}:${index}`,
    chapter,
    q: q.q,
    options: q.options,
    answer: q.answer,
    explain: q.explain,
    review: l ? { href: l.href, label: l.title } : undefined,
  };
}
