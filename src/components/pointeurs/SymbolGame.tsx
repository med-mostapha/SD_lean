"use client";

import { Check, RotateCcw, X } from "lucide-react";
import { useState } from "react";
import { symbolItems, symbolMeanings } from "@/content/pointeurs";
import { markSectionDone } from "@/lib/progress";
import { CodeText } from "@/components/ui/CodeText";

/** Slide 16 as a game: for each highlighted & or *, choose what it means. */
export function SymbolGame() {
  const [k, setK] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const finished = k >= symbolItems.length;

  const choose = (i: number) => {
    if (chosen !== null) return;
    setChosen(i);
    const right = i === symbolItems[k].answer;
    if (right) setScore((s) => s + 1);
    if (k === symbolItems.length - 1) markSectionDone("pointeurs", "et-etoile");
  };
  const next = () => {
    setChosen(null);
    setK((x) => x + 1);
  };
  const restart = () => {
    setK(0);
    setChosen(null);
    setScore(0);
  };

  if (finished) {
    return (
      <div className="glass rounded-xl p-5">
        <p className="text-lg font-semibold">
          Score : {score} / {symbolItems.length}
        </p>
        <p className="mt-1 text-sm text-muted">
          {score === symbolItems.length
            ? "Parfait : tu sais lire & et * dans tous les cas."
            : "Relis le tableau au-dessus : tout dépend de si le symbole est dans une déclaration (avec un type) ou dans une expression."}
        </p>
        <button type="button" onClick={restart} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-4 text-sm hover:border-muted">
          <RotateCcw className="size-4" /> Recommencer
        </button>
      </div>
    );
  }

  const item = symbolItems[k];
  const answered = chosen !== null;
  const right = chosen === item.answer;

  return (
    <div className="glass rounded-xl p-4 sm:p-5">
      <div className="flex items-center justify-between text-xs text-muted">
        <span>
          Question {k + 1} / {symbolItems.length}
        </span>
        <span>Score : {score}</span>
      </div>
      <div className="mt-1 h-1 overflow-hidden rounded-full bg-line">
        <div className="h-full bg-fg transition-all" style={{ width: `${(k / symbolItems.length) * 100}%` }} />
      </div>
      <p className="mt-4 text-sm text-muted">Que signifie le symbole surligné ?</p>
      <pre className="mt-2 overflow-x-auto rounded-lg border border-line bg-bg px-3 py-3 font-mono text-base sm:text-lg">
        <CodeText text={item.code[0]} />
        <mark className="rounded bg-ptr/25 px-0.5 font-bold text-ptr">{item.code[1]}</mark>
        <CodeText text={item.code[2]} />
      </pre>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {symbolMeanings.map((m, i) => {
          const cls = !answered
            ? "border-line hover:border-muted"
            : i === item.answer
              ? "border-ok bg-ok/15"
              : i === chosen
                ? "border-swp bg-swp/15"
                : "border-line opacity-50";
          return (
            <button
              key={m}
              type="button"
              disabled={answered}
              onClick={() => choose(i)}
              className={`min-h-12 rounded-lg border px-4 text-left transition-colors ${cls}`}
            >
              {m}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className="mt-4" aria-live="polite">
          <p className={`flex items-center gap-1.5 font-semibold ${right ? "text-ok" : "text-swp"}`}>
            {right ? <Check className="size-4" /> : <X className="size-4" />}
            {right ? "Bonne réponse" : `Non : ${symbolMeanings[item.answer]}`}
          </p>
          <p className="mt-1 text-sm text-muted">{item.explain}</p>
          <button type="button" onClick={next} autoFocus className="mt-3 min-h-11 rounded-lg bg-fg px-4 text-sm font-semibold text-bg">
            {k === symbolItems.length - 1 ? "Voir le score" : "Suivant"}
          </button>
        </div>
      )}
    </div>
  );
}
