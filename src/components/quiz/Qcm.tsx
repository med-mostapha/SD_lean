"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import type { QcmQuestion } from "@/content/tris";

/** Short multiple-choice quiz at the end of a lesson: feedback after each answer, score at the end. */
export function Qcm({ questions, onComplete }: { questions: QcmQuestion[]; onComplete?: (score: number) => void }) {
  const [answers, setAnswers] = useState<(number | undefined)[]>(() => questions.map(() => undefined));
  const done = answers.every((a) => a !== undefined);
  const score = answers.filter((a, k) => a === questions[k].answer).length;

  const choose = (qi: number, oi: number) => {
    if (answers[qi] !== undefined) return;
    const next = answers.map((a, k) => (k === qi ? oi : a));
    setAnswers(next);
    if (next.every((a) => a !== undefined)) {
      onComplete?.(next.filter((a, k) => a === questions[k].answer).length);
    }
  };

  return (
    <div className="space-y-6">
      <ol className="space-y-6">
        {questions.map((q, qi) => {
          const chosen = answers[qi];
          const answered = chosen !== undefined;
          return (
            <li key={q.q} className="glass rounded-xl p-4 sm:p-5">
              <p className="font-medium">
                <span className="mr-2 font-mono text-sm text-muted">{qi + 1}.</span>
                {q.q}
              </p>
              <div className="mt-3 grid gap-2">
                {q.options.map((o, oi) => {
                  const isRight = oi === q.answer;
                  const cls = !answered
                    ? "border-line hover:border-muted"
                    : isRight
                      ? "border-ok bg-ok/15"
                      : oi === chosen
                        ? "border-swp bg-swp/15"
                        : "border-line opacity-60";
                  return (
                    <button
                      key={o}
                      type="button"
                      onClick={() => choose(qi, oi)}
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
                  <span className={chosen === q.answer ? "font-semibold text-ok" : "font-semibold text-swp"}>
                    {chosen === q.answer ? "Correct. " : "Faux. "}
                  </span>
                  {q.explain}
                </p>
              )}
            </li>
          );
        })}
      </ol>
      {done && (
        <div className="flex flex-col gap-3 rounded-xl border border-line p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-semibold">
            Score : {score} / {questions.length}
            <span className="ml-2 font-normal text-muted">
              {score === questions.length ? "Parfait !" : score >= questions.length / 2 ? "Bien, relis les explications des erreurs." : "Revois l'animation puis réessaie."}
            </span>
          </p>
          <button
            type="button"
            onClick={() => setAnswers(questions.map(() => undefined))}
            className="min-h-11 rounded-lg border border-line px-4 text-sm font-semibold hover:border-muted"
          >
            Recommencer
          </button>
        </div>
      )}
    </div>
  );
}
