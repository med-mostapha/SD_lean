"use client";

import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { locate } from "@/content/sitemap";
import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { chapters, type ChapterSlug } from "@/content/chapters";
import { examSession } from "@/lib/quiz/session";
import type { QuizQuestion } from "@/lib/quiz/types";
import { recordAnswers, saveExam } from "@/lib/quiz-progress";
import { QuizRunner } from "./QuizRunner";
import { clearRun, clearRuns, saveRun, useRun } from "@/lib/run-store";
import { EXAM_RUN, validExamRun, type ExamRun } from "@/lib/quiz/exam-run";
import { ExamHistory } from "./QuizHub";

const LENGTHS = [
  { n: 10, minutes: 15 },
  { n: 20, minutes: 30 },
] as const;

type Session = ExamRun & { questions: QuizQuestion[] };

/** /quiz/examen: choose the chapters and the length, then a timed mixed quiz with the correction at the end. */
export function ExamPage() {
  const ids = useId();
  const [slugs, setSlugs] = useState<ChapterSlug[]>(chapters.map((c) => c.slug));
  const [len, setLen] = useState(1);
  const run = useRun<ExamRun>(EXAM_RUN, validExamRun);
  const session = useMemo<Session | null>(() => (run ? { ...run, questions: examSession(run.seed, run.slugs, run.n) } : null), [run]);

  const start = () => {
    if (slugs.length === 0) return;
    const now = Date.now();
    const seed = now % 2_147_483_647;
    const { n, minutes } = LENGTHS[len];
    clearRuns(`${EXAM_RUN}:`);
    saveRun(EXAM_RUN, { seed, startedAt: now, minutes, n, slugs } satisfies ExamRun);
    window.scrollTo({ top: 0 });
  };
  const reset = () => {
    clearRuns(`${EXAM_RUN}:`);
    clearRun(EXAM_RUN);
  };
  const toggle = (s: ChapterSlug) => setSlugs((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : chapters.map((c) => c.slug).filter((x) => x === s || cur.includes(x))));

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
      <Breadcrumbs trail={locate("/quiz/examen").trail} />
      <header className="py-6">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Examen blanc</h1>
        <p className="mt-3 max-w-2xl text-muted sm:text-lg">
          Des questions de tous les chapitres choisis, mélangées, avec un temps limité. Tu peux changer tes réponses jusqu&apos;à « Terminer » ;
          la correction s&apos;affiche à la fin.
        </p>
      </header>

      {session ? (
        <QuizRunner
          key={session.seed}
          persist={`${EXAM_RUN}:${session.seed}`}
          questions={session.questions}
          seed={session.seed}
          mode="exam"
          exam={{ minutes: session.minutes, startedAt: session.startedAt }}
          onFinish={(res) => {
            saveExam({
              at: Date.now(),
              score: res.filter((r) => r.right).length,
              total: res.length,
              // Capped: an exam left open in a tab ends at its time limit.
              minutes: Math.min(session.minutes, Math.max(1, Math.round((Date.now() - session.startedAt) / 60_000))),
              chapters: session.slugs,
            });
            recordAnswers(res);
          }}
          onRestart={reset}
          restartLabel="Nouvel examen"
          resultExtra={
            <Link href="/quiz" className="inline-flex min-h-11 items-center rounded-lg border border-line px-4 text-sm font-medium hover:border-muted">
              Retour aux quiz
            </Link>
          }
        />
      ) : (
        <div className="glass max-w-3xl space-y-5 rounded-xl p-4 sm:p-5">
          <fieldset>
            <legend className="font-semibold">Chapitres</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {chapters.map((c) => (
                <label key={c.slug} htmlFor={`${ids}-${c.slug}`} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-line px-3 hover:border-muted">
                  <input id={`${ids}-${c.slug}`} type="checkbox" className="size-4 accent-[var(--fg)]" checked={slugs.includes(c.slug)} onChange={() => toggle(c.slug)} />
                  <span className="text-sm">{c.title}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="font-semibold">Durée</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {LENGTHS.map((l, k) => (
                <label key={l.n} htmlFor={`${ids}-len-${k}`} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-line px-3 hover:border-muted">
                  <input id={`${ids}-len-${k}`} type="radio" name={`${ids}-len`} className="size-4 accent-[var(--fg)]" checked={len === k} onChange={() => setLen(k)} />
                  <span className="text-sm">
                    {l.n} questions · {l.minutes} min
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={start} disabled={slugs.length === 0} className="min-h-12 rounded-xl bg-fg px-6 font-semibold text-bg hover:opacity-90 disabled:opacity-40">
              Commencer l&apos;examen
            </button>
            {slugs.length === 0 && <p className="text-sm text-swp">Choisis au moins un chapitre.</p>}
          </div>
        </div>
      )}

      {!session && (
        <section aria-labelledby="historique" className="mt-10 max-w-3xl">
          <h2 id="historique" className="font-semibold">
            Derniers examens
          </h2>
          <ExamHistory />
        </section>
      )}
    </div>
  );
}
