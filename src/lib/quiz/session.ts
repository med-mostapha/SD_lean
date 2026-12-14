import type { ChapterSlug } from "@/content/chapters";
import { bank } from "@/content/quiz/bank";
import { generators, rngOf, shuffle, type Rng } from "./generate";
import type { QuizQuestion } from "./types";

/**
 * n questions of one chapter: about a third generated (when the chapter has generators), at least
 * two "interactive" bank questions (order / output…) when there are some, the rest from the lesson QCMs.
 */
export function chapterQuestions(rng: Rng, slug: ChapterSlug, n: number): QuizQuestion[] {
  const gens = generators[slug] ?? [];
  const nGen = gens.length ? Math.max(1, Math.round(n / 3)) : 0;
  const generated: QuizQuestion[] = [];
  const ids = new Set<string>();
  for (let t = 0; generated.length < nGen && t < 50; t++) {
    const q = gens[generated.length % gens.length](rng);
    if (ids.has(q.id)) continue;
    ids.add(q.id);
    generated.push(q);
  }
  const all = bank[slug];
  const interactive: QuizQuestion[] = shuffle(rng, all.filter((q) => q.kind !== "qcm"));
  const rest = n - generated.length;
  const nInter = Math.min(interactive.length, Math.max(2, Math.round(rest / 3)), rest);
  const chosen = interactive.slice(0, nInter);
  const others = shuffle(rng, all.filter((q) => !chosen.includes(q))).slice(0, rest - nInter);
  return shuffle(rng, [...generated, ...chosen, ...others]);
}

export function chapterSession(seed: number, slug: ChapterSlug, n = 10): QuizQuestion[] {
  return chapterQuestions(rngOf(seed), slug, n);
}

/** Mixed exam: the n questions are shared between the chapters as evenly as possible, then shuffled. */
export function examSession(seed: number, slugs: ChapterSlug[], n: number): QuizQuestion[] {
  const rng = rngOf(seed);
  const order = shuffle(rng, slugs);
  const per = order.map((_, k) => Math.floor(n / order.length) + (k < n % order.length ? 1 : 0));
  return shuffle(
    rng,
    order.flatMap((s, k) => (per[k] > 0 ? chapterQuestions(rng, s, per[k]) : [])),
  );
}
