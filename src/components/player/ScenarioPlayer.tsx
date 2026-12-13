"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import type { ChapterSlug } from "@/content/chapters";
import { markSectionDone } from "@/lib/progress";
import { Toggle } from "@/components/ui/Toggle";
import type { CodeLang } from "@/lib/highlight";
import { CodeBlock, type CodeLineSpec } from "./CodeBlock";
import { PlayerControls } from "./PlayerControls";
import { PredictPrompt } from "./PredictPrompt";
import { usePlayerKeys, useStepPlayer, type StepFrame } from "./useStepPlayer";
import { useSwipe } from "./useSwipe";

export type ScenarioFrame = StepFrame & {
  line: number | string | null;
  message: string;
  output?: string[];
  expr?: { text: string; value: string };
};

type Props<F extends ScenarioFrame> = {
  frames: F[];
  code: CodeLineSpec[];
  /** Language of the listing (C++ by default, or the course pseudo-code). */
  lang?: CodeLang;
  codeTitle?: string;
  render: (frame: F) => React.ReactNode;
  legend?: React.ReactNode;
  /** Progress: section marked as done when the last step is reached. */
  done?: { chapter: ChapterSlug; section: string };
  /** Show the console (cout) box. */
  console?: boolean;
  /** Global keyboard shortcuts (only one player per page should own them). Without it, ← / → work while focus is inside the player. */
  keys?: boolean;
  /** Start playing as soon as it is mounted. */
  autoplay?: boolean;
};

function Console({ lines }: { lines: string[] }) {
  return (
    <div className="rounded-xl border border-line bg-bg p-3 font-mono text-sm">
      <p className="mb-1 font-sans text-xs text-muted">Sortie (cout)</p>
      {lines.length === 0 ? (
        <p className="text-muted opacity-60">—</p>
      ) : (
        <AnimatePresence initial={false}>
          {lines.map((l, k) => (
            <motion.p key={k} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}>
              {l}
            </motion.p>
          ))}
        </AnimatePresence>
      )}
    </div>
  );
}

function Inner<F extends ScenarioFrame>({ frames, code, lang, codeTitle, render, legend, done, console: showConsole = true, keys, autoplay, predict }: Props<F> & { predict: boolean }) {
  const p = useStepPlayer(frames, { predict, autoplay });
  const f = p.frame;
  const swipe = useSwipe(p.next, p.prev);
  usePlayerKeys(p, !!keys);
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (keys || e.altKey || e.ctrlKey || e.metaKey) return;
    const el = e.target as HTMLElement;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName)) return;
    if (e.key === "ArrowRight") p.next();
    else if (e.key === "ArrowLeft") p.prev();
  };

  const doneChapter = done?.chapter;
  const doneSection = done?.section;
  useEffect(() => {
    if (p.atEnd && doneChapter && doneSection) markSectionDone(doneChapter, doneSection);
  }, [p.atEnd, doneChapter, doneSection]);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]" onKeyDown={onKeyDown}>
      <div className="min-w-0 space-y-3">
        <PlayerControls p={p} />
        <div className="glass touch-pan-y rounded-xl p-3 sm:p-5" {...swipe}>
          {render(f)}
        </div>
        <div className="rounded-xl border border-line bg-elev p-3 sm:p-4" aria-live="polite">
          {f.expr && (
            <p className="mb-1 font-mono text-sm">
              <span className="text-muted">{f.expr.text}</span>
              <span className="mx-2 text-muted">→</span>
              <span className="font-semibold text-active">{f.expr.value}</span>
            </p>
          )}
          <p className="text-sm leading-relaxed sm:text-base">{f.message}</p>
        </div>
        <PredictPrompt p={p} />
      </div>
      <div className="min-w-0 space-y-3 lg:sticky lg:top-20 lg:self-start">
        <CodeBlock lines={code} active={f.line} lang={lang} title={codeTitle} />
        {showConsole && <Console lines={f.output ?? []} />}
        {legend}
      </div>
    </div>
  );
}

/** Generic step player for a scenario (memory, pointers, arrays...): animation, message, code, console. */
export function ScenarioPlayer<F extends ScenarioFrame>(props: Props<F>) {
  const [predict, setPredict] = useState(false);
  const hasQuestions = props.frames.some((f) => f.question);
  return (
    <div className="space-y-3">
      {hasQuestions && (
        <Toggle checked={predict} onChange={setPredict} label="Mode « prédis l'étape »" hint="L'animation s'arrête et te pose une question." />
      )}
      <Inner {...props} predict={predict} />
    </div>
  );
}
