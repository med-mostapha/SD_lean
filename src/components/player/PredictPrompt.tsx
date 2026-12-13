"use client";

import { Check, X } from "lucide-react";
import { useId } from "react";
import type { StepPlayer } from "./useStepPlayer";

/** Asks the "predict the next step" question of the current frame. */
export function PredictPrompt({ p }: { p: StepPlayer }) {
  const qid = useId();
  if (p.asking === null) return null;
  const q = p.frames[p.asking].question!;
  const chosen = p.answers[p.asking];
  const answered = chosen !== undefined;
  const right = chosen === q.answer;

  return (
    <div className="rounded-xl border-2 border-ptr bg-elev p-4" role="group" aria-labelledby={qid}>
      <p className="text-xs font-semibold uppercase tracking-wide text-ptr">Prédis l&apos;étape</p>
      <p id={qid} className="mt-1 font-medium">
        {q.prompt}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {q.options.map((o, k) => {
          const state = !answered ? "" : k === q.answer ? "border-ok bg-ok text-bg" : k === chosen ? "border-swp bg-swp text-bg" : "opacity-50";
          return (
            <button
              key={o}
              type="button"
              disabled={answered}
              onClick={() => p.answer(k)}
              className={`min-h-11 min-w-11 rounded-lg border border-line px-3 font-mono text-sm transition-colors enabled:hover:border-muted ${state}`}
            >
              {o}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className="mt-3" aria-live="polite">
          <p className={`flex items-center gap-1.5 font-semibold ${right ? "text-ok" : "text-swp"}`}>
            {right ? <Check className="size-4" /> : <X className="size-4" />}
            {right ? "Bonne réponse !" : `Non, la réponse est ${q.options[q.answer]}.`}
          </p>
          <p className="mt-1 text-sm text-muted">{q.explain}</p>
          <button
            type="button"
            onClick={p.resume}
            autoFocus
            className="mt-3 min-h-11 rounded-lg bg-fg px-4 text-sm font-semibold text-bg"
          >
            Continuer
          </button>
        </div>
      )}
    </div>
  );
}
