"use client";

import { Check, X } from "lucide-react";
import type { Answer, ArrayQ, OrderQ, OutputQ, QcmQ } from "@/lib/quiz/types";
import { CodeText } from "@/components/ui/CodeText";
import { Rich } from "@/components/ui/Rich";

/** A row of array cells (compact enough for 7 cells inside an answer button at 360 px). */
export function Cells({ values, label }: { values: number[]; label?: string }) {
  return (
    <span className="flex flex-wrap gap-1" aria-label={label ?? `[${values.join(", ")}]`}>
      {values.map((v, k) => (
        <span key={k} aria-hidden className="grid size-8 place-items-center rounded-md border border-line bg-bg font-mono text-sm font-semibold sm:size-9">
          {v}
        </span>
      ))}
    </span>
  );
}

function StepText({ text, lang }: { text: string; lang?: "cpp" | "pseudo" }) {
  return lang ? (
    <span className="font-mono text-[13px]">
      <CodeText text={text} lang={lang} />
    </span>
  ) : (
    <span>
      <Rich text={text} />
    </span>
  );
}

const choiceCls = (reveal: boolean, isRight: boolean, isChosen: boolean) =>
  !reveal
    ? isChosen
      ? "border-fg bg-elev"
      : "border-line hover:border-muted"
    : isRight
      ? "border-ok bg-ok/15"
      : isChosen
        ? "border-swp bg-swp/15"
        : "border-line opacity-60";

/** QCM, "que va afficher ce code ?" and "état suivant du tableau": one full-width button per option. */
export function ChoiceItem({
  q,
  value,
  onChoose,
  reveal,
  disabled,
}: {
  q: QcmQ | OutputQ | ArrayQ;
  value: Answer | undefined;
  onChoose: (i: number) => void;
  reveal: boolean;
  disabled: boolean;
}) {
  const n = q.options.length;
  return (
    <div className="grid gap-2">
      {Array.from({ length: n }, (_, oi) => {
        const isRight = oi === q.answer;
        const isChosen = value === oi;
        return (
          <button
            key={oi}
            type="button"
            onClick={() => onChoose(oi)}
            disabled={disabled}
            aria-pressed={isChosen}
            className={`flex min-h-12 w-full min-w-0 items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left text-sm transition-colors sm:px-4 ${choiceCls(reveal, isRight, isChosen)}`}
          >
            <span className="min-w-0">
              {q.kind === "qcm" && <Rich text={q.options[oi]} />}
              {q.kind === "output" && (
                <span className="block font-mono text-[13px] leading-6">
                  {q.options[oi].map((l, k) => (
                    <span key={k} className="block whitespace-pre-wrap">
                      {l}
                    </span>
                  ))}
                </span>
              )}
              {q.kind === "array" && <Cells values={q.options[oi]} />}
            </span>
            {reveal && isRight && <Check className="size-4 shrink-0 text-ok" aria-label="bonne réponse" />}
            {reveal && !isRight && isChosen && <X className="size-4 shrink-0 text-swp" aria-label="ta réponse" />}
          </button>
        );
      })}
    </div>
  );
}

/** "Remets dans l'ordre": tap the steps in order; tap a chosen step to put it back. */
export function OrderItem({
  q,
  shuffle,
  value,
  onChange,
  reveal,
  disabled,
  right,
}: {
  q: OrderQ;
  /** Display order of the steps (a permutation of the step indices). */
  shuffle: number[];
  value: number[];
  onChange: (v: number[]) => void;
  reveal: boolean;
  disabled: boolean;
  right: boolean;
}) {
  const remaining = shuffle.filter((s) => !value.includes(s));
  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs text-muted">Ton ordre {value.length > 0 && !reveal && "· touche une étape pour la retirer"}</p>
        <ol className="mt-1.5 grid gap-1.5">
          {q.steps.map((_, k) => {
            const s = value[k];
            return (
              <li key={k} className="flex items-stretch gap-2">
                <span className="grid w-7 shrink-0 place-items-center font-mono text-sm text-muted">{k + 1}.</span>
                {s === undefined ? (
                  <span className="min-h-11 flex-1 rounded-lg border border-dashed border-line" />
                ) : (
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onChange(value.filter((x) => x !== s))}
                    className={`flex min-h-11 min-w-0 flex-1 items-center rounded-lg border px-3 py-2 text-left text-sm ${
                      reveal ? (right ? "border-ok bg-ok/10" : "border-swp bg-swp/10") : "border-fg/60 bg-elev hover:border-muted"
                    }`}
                  >
                    <StepText text={q.steps[s]} lang={q.lang} />
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      {!reveal && remaining.length > 0 && (
        <div>
          <p className="text-xs text-muted">Étapes · touche-les dans l&apos;ordre</p>
          <ul className="mt-1.5 grid gap-1.5">
            {remaining.map((s) => (
              <li key={s}>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onChange([...value, s])}
                  className="flex min-h-11 w-full min-w-0 items-center rounded-lg border border-line px-3 py-2 text-left text-sm hover:border-muted"
                >
                  <StepText text={q.steps[s]} lang={q.lang} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {reveal && !right && (
        <div>
          <p className="text-xs text-muted">Un ordre correct</p>
          <ol className="mt-1.5 grid gap-1">
            {q.steps.map((st, k) => (
              <li key={k} className="flex gap-2 text-sm">
                <span className="w-7 shrink-0 text-right font-mono text-muted">{k + 1}.</span>
                <StepText text={st} lang={q.lang} />
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

/** Typed integer answer. */
export function NumberItem({
  id,
  value,
  onChange,
  onSubmit,
  reveal,
  disabled,
  answer,
  right,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  reveal: boolean;
  disabled: boolean;
  answer: number;
  right: boolean;
}) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <label className="text-sm" htmlFor={id}>
        <span className="block text-xs text-muted">Ta réponse</span>
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onSubmit()}
          className={`mt-1 block min-h-12 w-36 rounded-lg border bg-bg px-3 font-mono text-lg ${
            reveal ? (right ? "border-ok" : "border-swp") : "border-line"
          }`}
        />
      </label>
      {reveal && !right && (
        <p className="pb-3 text-sm">
          Réponse : <span className="font-mono font-semibold text-ok">{answer}</span>
        </p>
      )}
    </div>
  );
}

