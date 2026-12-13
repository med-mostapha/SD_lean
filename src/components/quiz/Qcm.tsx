"use client";

import { Check, ChevronLeft, ChevronRight, RotateCcw, X } from "lucide-react";
import { useState } from "react";
import type { ChapterSlug } from "@/content/chapters";
import type { QcmQuestion } from "@/content/tris";
import { quizResult, saveQuizResult, useProgress } from "@/lib/progress";

type Phase = "idle" | "quiz" | "result";

const verdict = (score: number, total: number) =>
  score === total ? "Parfait !" : score >= total / 2 ? "Bien. Relis les explications de tes erreurs." : "Revois l'animation de la leçon puis réessaie.";

const navBtn =
  "grid size-11 shrink-0 place-items-center rounded-xl border border-line transition-colors hover:border-muted disabled:opacity-35 disabled:hover:border-line";

/**
 * The lesson's QCM in one card: one question at a time, ‹ › to move, "Suivant" after each answer,
 * then the result, saved in localStorage (shown on the lesson card).
 */
export function Qcm({ questions, chapter, lesson }: { questions: QcmQuestion[]; chapter: ChapterSlug; lesson: string }) {
  const progress = useProgress();
  const stored = quizResult(progress, chapter, lesson);
  const [phase, setPhase] = useState<Phase>("idle");
  const [answers, setAnswers] = useState<(number | undefined)[]>(() => questions.map(() => undefined));
  const [k, setK] = useState(0);

  const n = questions.length;
  const score = answers.filter((a, i) => a === questions[i].answer).length;
  const allAnswered = answers.every((a) => a !== undefined);

  const restart = () => {
    setAnswers(questions.map(() => undefined));
    setK(0);
    setPhase("quiz");
  };

  const showResult = () => {
    if (phase !== "result") saveQuizResult(chapter, lesson, score, n);
    setPhase("result");
  };

  // Summary of a previous attempt.
  if (phase === "idle" && stored) {
    return (
      <div className="glass max-w-3xl rounded-xl p-5">
        <p className="flex items-center gap-2 font-semibold text-ok">
          <Check className="size-5" aria-hidden /> QCM déjà fait
        </p>
        <p className="mt-2 text-2xl font-bold">
          {stored.last} / {stored.total}
          <span className="ml-3 text-sm font-normal text-muted">
            dernier résultat{stored.best > stored.last ? ` · meilleur ${stored.best}/${stored.total}` : ""}
          </span>
        </p>
        <p className="mt-1 text-sm text-muted">{verdict(stored.last, stored.total)}</p>
        <button type="button" onClick={restart} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg bg-fg px-4 text-sm font-semibold text-bg">
          <RotateCcw className="size-4" /> Refaire le QCM
        </button>
      </div>
    );
  }

  if (phase === "result") {
    return (
      <div className="glass max-w-3xl rounded-xl p-5" aria-live="polite">
        <p className="text-sm text-muted">Résultat</p>
        <p className="mt-1 text-3xl font-bold">
          {score} / {n}
        </p>
        <p className="mt-1 text-sm text-muted">{verdict(score, n)}</p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-ok" style={{ width: `${(score / n) * 100}%` }} />
        </div>
        <p className="mt-5 text-sm text-muted">Clique sur une question pour revoir l&apos;explication.</p>
        <ol className="mt-2 grid gap-2">
          {questions.map((q, i) => {
            const right = answers[i] === q.answer;
            return (
              <li key={q.q}>
                <button
                  type="button"
                  onClick={() => {
                    setK(i);
                    setPhase("quiz");
                  }}
                  className="flex min-h-11 w-full items-start gap-2 rounded-lg border border-line px-3 py-2 text-left text-sm hover:border-muted"
                >
                  {right ? <Check className="mt-0.5 size-4 shrink-0 text-ok" aria-label="juste" /> : <X className="mt-0.5 size-4 shrink-0 text-swp" aria-label="faux" />}
                  <span>
                    <span className="mr-1 font-mono text-muted">{i + 1}.</span>
                    {q.q}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <button type="button" onClick={restart} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-fg px-4 text-sm font-semibold text-bg">
          <RotateCcw className="size-4" /> Refaire le QCM
        </button>
      </div>
    );
  }

  const q = questions[k];
  const chosen = answers[k];
  const answered = chosen !== undefined;
  const right = chosen === q.answer;

  const choose = (oi: number) => {
    if (answered) return;
    setAnswers((a) => a.map((x, i) => (i === k ? oi : x)));
  };
  // Next unanswered question after the current one (wrapping), or null.
  const nextUnanswered = () => {
    for (let d = 1; d <= n; d++) {
      const i = (k + d) % n;
      if (answers[i] === undefined) return i;
    }
    return null;
  };

  return (
    <div className="glass max-w-3xl rounded-xl p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium">
          Question {k + 1} <span className="text-muted">/ {n}</span>
        </p>
        <p className="text-xs text-muted">
          {answers.filter((a) => a !== undefined).length} répondue{answers.filter((a) => a !== undefined).length > 1 ? "s" : ""}
        </p>
      </div>
      <div className="mt-2 flex flex-wrap gap-1" role="tablist" aria-label="Questions">
        {questions.map((qq, i) => {
          const a = answers[i];
          const state = a === undefined ? "bg-line" : a === qq.answer ? "bg-ok" : "bg-swp";
          return (
            <button
              key={qq.q}
              type="button"
              role="tab"
              aria-selected={i === k}
              aria-label={`Question ${i + 1}${a === undefined ? "" : a === qq.answer ? ", juste" : ", fausse"}`}
              onClick={() => setK(i)}
              className="grid h-8 min-w-8 flex-1 place-items-center"
            >
              <span className={`h-1.5 w-full rounded-full ${state} ${i === k ? "outline-2 outline-offset-2 outline-fg/60" : ""}`} />
            </button>
          );
        })}
      </div>

      <p className="mt-4 font-medium leading-relaxed">{q.q}</p>
      <div className="mt-3 grid gap-2">
        {q.options.map((o, oi) => {
          const isRight = oi === q.answer;
          const cls = !answered ? "border-line hover:border-muted" : isRight ? "border-ok bg-ok/15" : oi === chosen ? "border-swp bg-swp/15" : "border-line opacity-60";
          return (
            <button
              key={o}
              type="button"
              onClick={() => choose(oi)}
              disabled={answered}
              aria-pressed={chosen === oi}
              className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-lg border px-4 py-2 text-left text-sm transition-colors ${cls}`}
            >
              <span>{o}</span>
              {answered && isRight && <Check className="size-4 shrink-0 text-ok" aria-label="bonne réponse" />}
              {answered && !isRight && oi === chosen && <X className="size-4 shrink-0 text-swp" aria-label="ta réponse" />}
            </button>
          );
        })}
      </div>
      {answered && (
        <p className="mt-3 text-sm text-muted" aria-live="polite">
          <span className={right ? "font-semibold text-ok" : "font-semibold text-swp"}>{right ? "Correct. " : "Faux. "}</span>
          {q.explain}
        </p>
      )}

      <div className="mt-5 flex items-center gap-2 border-t border-line pt-4">
        <button type="button" className={navBtn} onClick={() => setK(k - 1)} disabled={k === 0} aria-label="Question précédente">
          <ChevronLeft className="size-5" />
        </button>
        <button type="button" className={navBtn} onClick={() => setK(k + 1)} disabled={k === n - 1} aria-label="Question suivante">
          <ChevronRight className="size-5" />
        </button>
        <div className="ml-auto">
          {answered &&
            (allAnswered ? (
              <button type="button" onClick={showResult} className="min-h-11 rounded-lg bg-fg px-4 text-sm font-semibold text-bg">
                Voir le résultat
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setK(nextUnanswered() ?? k)}
                className="inline-flex min-h-11 items-center gap-1 rounded-lg bg-fg px-4 text-sm font-semibold text-bg"
              >
                Suivant <ChevronRight className="size-4" />
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}
