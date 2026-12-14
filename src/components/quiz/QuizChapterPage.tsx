"use client";

import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { locate } from "@/content/sitemap";
import Link from "next/link";
import { useMemo } from "react";
import { chapter, type ChapterSlug } from "@/content/chapters";
import { bank } from "@/content/quiz/bank";
import { codePreview, kindLabel } from "@/content/quiz/labels";
import { chapterSession } from "@/lib/quiz/session";
import type { QuizQuestion } from "@/lib/quiz/types";
import { recordAnswers, saveChapterScore, useQuizStore } from "@/lib/quiz-progress";
import { Code } from "@/components/ui/Lesson";
import { Rich } from "@/components/ui/Rich";
import { QuizRunner } from "./QuizRunner";
import { clearRuns, saveRun, useRun } from "@/lib/run-store";

const SIZE = 10;

function AnswerOf({ q }: { q: QuizQuestion }) {
  switch (q.kind) {
    case "qcm":
      return <p className="font-medium text-ok">{q.options[q.answer]}</p>;
    case "output":
      return (
        <pre className="font-mono text-[13px] text-ok">
          {q.options[q.answer].map((l, k) => (
            <span key={k} className="block">
              {l}
            </span>
          ))}
        </pre>
      );
    case "order":
      return (
        <ol className="list-decimal space-y-0.5 pl-5">
          {q.steps.map((s) => (
            <li key={s} className={q.lang ? "font-mono text-[13px]" : ""}>
              {s}
            </li>
          ))}
        </ol>
      );
    case "number":
      return <p className="font-mono font-semibold text-ok">{q.answer}</p>;
    case "array":
      return <p className="font-mono text-ok">[{q.options[q.answer].join(", ")}]</p>;
  }
}

/** /quiz/<chapitre>: a 10-question training session, and every fixed question with its answer. */
export function QuizChapterPage({ slug }: { slug: ChapterSlug }) {
  const ch = chapter(slug);
  const store = useQuizStore();
  const score = store.chapters[slug];
  // The game in progress is saved for the tab (seed only: the questions are rebuilt from it).
  const runKey = `quiz:${slug}`;
  const run = useRun<{ seed: number }>(runKey, (r) => Number.isFinite(r.seed));
  const session = useMemo(() => (run ? { seed: run.seed, questions: chapterSession(run.seed, slug, SIZE) } : null), [run, slug]);
  const all = bank[slug];

  const start = () => {
    const seed = Date.now() % 2_147_483_647;
    clearRuns(`${runKey}:`);
    saveRun(runKey, { seed });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
      <Breadcrumbs trail={locate(`/quiz/${slug}`).trail} />
      <header className="py-6">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Quiz · {ch.title}</h1>
        <p className="mt-3 max-w-2xl text-muted sm:text-lg">
          {SIZE} questions tirées au hasard : les QCM des leçons, des questions « remettre dans l&apos;ordre » et « que va afficher ce code ? », et des questions générées à chaque partie (nouveaux nombres, nouveaux tableaux).
        </p>
        <p className="mt-3 text-sm text-muted">
          {score ? (
            <>
              Meilleur score <span className="font-semibold text-fg">{score.best} %</span> · dernier {score.last} % · {score.sessions} partie{score.sessions > 1 ? "s" : ""}
            </>
          ) : (
            "Pas encore de partie."
          )}
        </p>
      </header>

      <section aria-label="Entraînement" className="pb-10">
        {session ? (
          <QuizRunner
            key={session.seed}
            persist={`${runKey}:${session.seed}`}
            questions={session.questions}
            seed={session.seed}
            mode="practice"
            onFinish={(res) => {
              saveChapterScore(slug, res.filter((r) => r.right).length, res.length);
              recordAnswers(res);
            }}
            onRestart={start}
            restartLabel="Nouvelle partie"
            resultExtra={
              <Link href="/quiz" className="inline-flex min-h-11 items-center rounded-lg border border-line px-4 text-sm font-medium hover:border-muted">
                Retour aux quiz
              </Link>
            }
          />
        ) : (
          <button type="button" onClick={start} className="min-h-12 rounded-xl bg-fg px-6 font-semibold text-bg hover:opacity-90">
            Commencer ({SIZE} questions)
          </button>
        )}
      </section>

      <section aria-labelledby="toutes" className="border-t border-line py-10">
        <h2 id="toutes" className="text-xl font-bold tracking-tight sm:text-2xl">
          Toutes les questions du chapitre
        </h2>
        <p className="mt-2 text-sm text-muted">{all.length} questions fixes, avec leur réponse. Les questions générées changent à chaque partie.</p>
        <ol className="mt-4 grid max-w-3xl gap-2">
          {all.map((q, i) => (
            <li key={q.id}>
              <details className="group rounded-xl border border-line">
                <summary className="flex min-h-12 cursor-pointer list-none items-start gap-2 px-4 py-3 text-sm">
                  <span className="font-mono text-muted">{i + 1}.</span>
                  <span className="min-w-0 flex-1">
                    <Rich text={q.q} />
                    <span className="ml-1.5 text-xs text-muted">· {kindLabel[q.kind]}</span>
                    {codePreview(q) && <span className="mt-0.5 block truncate font-mono text-xs text-muted">{codePreview(q)}</span>}
                  </span>
                  <span aria-hidden className="text-muted transition-transform group-open:rotate-90">
                    ›
                  </span>
                </summary>
                <div className="space-y-3 border-t border-line px-4 py-3 text-sm">
                  {q.code && <Code lang={q.lang ?? "cpp"}>{q.code}</Code>}
                  {q.kind === "qcm" && (
                    <ul className="space-y-1 text-muted">
                      {q.options.map((o, k) => (
                        <li key={o} className={k === q.answer ? "text-fg" : ""}>
                          {k === q.answer ? "✓ " : "· "}
                          <Rich text={o} />
                        </li>
                      ))}
                    </ul>
                  )}
                  {q.kind !== "qcm" && <AnswerOf q={q} />}
                  <p className="text-muted">
                    <Rich text={q.explain} />
                  </p>
                  {q.review && (
                    <Link href={q.review.href} className="inline-flex min-h-11 items-center text-fg underline underline-offset-4 hover:no-underline">
                      Revoir : {q.review.label}
                    </Link>
                  )}
                </div>
              </details>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
