import { chapters, type ChapterSlug } from "@/content/chapters";

/** The mock exam in progress, saved for the tab (run-store): the questions are rebuilt from the seed. */
export type ExamRun = { seed: number; startedAt: number; minutes: number; n: number; slugs: ChapterSlug[] };

/** run-store key of the exam; the runner's answers are under `${EXAM_RUN}:${seed}`. */
export const EXAM_RUN = "examen";

export const validExamRun = (r: ExamRun) =>
  Number.isFinite(r.seed) &&
  Number.isFinite(r.startedAt) &&
  r.n > 0 &&
  Array.isArray(r.slugs) &&
  r.slugs.length > 0 &&
  r.slugs.every((s) => chapters.some((c) => c.slug === s));
