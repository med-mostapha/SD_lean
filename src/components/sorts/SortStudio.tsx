"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { runSort } from "@/lib/algorithms";
import type { Frame } from "@/lib/algorithms/types";
import { markSectionDone } from "@/lib/progress";
import { sortLessons } from "@/content/tris";
import type { SortAlgo } from "@/lib/algorithms/types";
import { ArrayViz } from "@/components/viz/ArrayViz";
import { Legend } from "@/components/viz/Legend";
import { ArrayInput } from "@/components/player/ArrayInput";
import { CodePanel } from "@/components/player/CodePanel";
import { PlayerControls } from "@/components/player/PlayerControls";
import { PredictPrompt } from "@/components/player/PredictPrompt";
import { usePlayerKeys, useStepPlayer } from "@/components/player/useStepPlayer";

function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden
        className="relative mt-0.5 h-6 w-10 shrink-0 rounded-full border border-line bg-elev transition-colors peer-checked:border-ptr peer-checked:bg-ptr peer-focus-visible:outline-2 peer-focus-visible:outline-active after:absolute after:left-0.5 after:top-0.5 after:size-4.5 after:rounded-full after:bg-muted after:transition-transform peer-checked:after:translate-x-4 peer-checked:after:bg-bg"
      />
      <span className="text-sm">
        {label}
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
    </label>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="min-w-0">
      <p className="truncate text-[11px] text-muted">{label}</p>
      <p className="font-mono text-lg font-semibold tabular-nums">{value}</p>
    </div>
  );
}

function SortPlayer({ algo, frames, predict, optimized }: { algo: SortAlgo; frames: Frame[]; predict: boolean; optimized: boolean }) {
  const lesson = sortLessons[algo];
  const p = useStepPlayer(frames, { predict });
  usePlayerKeys(p);
  const f = p.frame;
  const hasSwaps = algo === "selection" || algo === "bulles";

  useEffect(() => {
    if (p.atEnd) markSectionDone("tris", lesson.sectionId);
  }, [p.atEnd, lesson.sectionId]);

  // Swipe left/right on the animation (phones).
  const start = useRef<{ x: number; y: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") start.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) > 50 && Math.abs(dy) < 40) {
      if (dx < 0) p.next();
      else p.prev();
    }
  };

  const checkpoints = frames.map((fr, i) => ({ i, label: fr.checkpoint, array: fr.array })).filter((c) => c.label);
  const currentCp = [...checkpoints].reverse().find((c) => c.i <= p.index)?.i;

  const pseudo = optimized && lesson.pseudoOptimized ? lesson.pseudoOptimized : lesson.pseudo;
  const cpp = optimized && lesson.cppOptimized ? lesson.cppOptimized : lesson.cpp;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-3">
          <div
            className="glass touch-pan-y rounded-xl p-3 sm:p-5"
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={() => (start.current = null)}
          >
            <ArrayViz frame={f} />
          </div>

          <div className="rounded-xl border border-line bg-elev p-3 sm:p-4" aria-live="polite">
            {f.checkpoint && (
              <p className="mb-1 font-mono text-xs font-semibold text-ok">{f.checkpoint}</p>
            )}
            <p className="text-sm leading-relaxed sm:text-base">{f.message}</p>
          </div>

          <PredictPrompt p={p} />

          <div className={`grid gap-3 rounded-xl border border-line px-3 py-2 sm:px-4 ${hasSwaps ? "grid-cols-3" : "grid-cols-2"}`}>
            <Stat label="Comparaisons" value={f.stats.comparaisons} />
            <Stat label={algo === "insertion" ? "Affectations (décalages…)" : algo === "fusion" ? "Affectations (copies)" : "Affectations"} value={f.stats.affectations} />
            {hasSwaps && <Stat label="Échanges" value={f.stats.echanges} />}
          </div>

          <PlayerControls p={p} />
          <p className="hidden text-xs text-muted sm:block">
            Raccourcis : <kbd className="font-mono">Espace</kbd> lecture/pause, <kbd className="font-mono">←</kbd>{" "}
            <kbd className="font-mono">→</kbd> étape précédente/suivante.
          </p>
          <p className="text-xs text-muted sm:hidden">Astuce : glisse sur l&apos;animation vers la gauche ou la droite pour changer d&apos;étape.</p>
        </div>

        <div className="min-w-0 space-y-3 lg:sticky lg:top-20 lg:self-start">
          <CodePanel pseudo={pseudo} cpp={cpp} line={f.line} />
          <Legend />
        </div>
      </div>

      {checkpoints.length > 0 && (
        <div>
          <h3 className="font-semibold">Étapes clés</h3>
          <p className="mt-1 text-sm text-muted">Les mêmes lignes que dans le cours. Clique sur une étape pour y aller.</p>
          <ol className="mt-3 grid gap-2">
            {checkpoints.map((c) => (
              <li key={c.i}>
                <button
                  type="button"
                  onClick={() => p.goTo(c.i)}
                  aria-current={currentCp === c.i ? "step" : undefined}
                  className={`flex w-full flex-col gap-1 rounded-lg border px-3 py-2 text-left transition-colors sm:flex-row sm:items-center sm:justify-between ${
                    currentCp === c.i ? "border-active" : "border-line hover:border-muted"
                  }`}
                >
                  <span className="text-sm">{c.label}</span>
                  <span className="font-mono text-xs text-muted">[{c.array.map((s) => s?.v ?? "·").join(", ")}]</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

/** Interactive part of a sort lesson: choose an array, then play the sort step by step. */
export function SortStudio({ algo }: { algo: SortAlgo }) {
  const lesson = sortLessons[algo];
  const [input, setInput] = useState<number[]>(lesson.example);
  const [optimized, setOptimized] = useState(false);
  const [predict, setPredict] = useState(false);
  const frames = useMemo(() => runSort(algo, input, { optimized }), [algo, input, optimized]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <ArrayInput example={lesson.example} value={input} onChange={setInput} />
        <div className="space-y-1">
          <Toggle
            checked={predict}
            onChange={setPredict}
            label="Mode « prédis l'étape »"
            hint="L'animation s'arrête et te pose une question avant les étapes importantes."
          />
          {algo === "bulles" && (
            <Toggle
              checked={optimized}
              onChange={setOptimized}
              label="Version optimisée"
              hint="S'arrête dès qu'une itération ne fait aucun échange."
            />
          )}
        </div>
      </div>
      {lesson.exampleNote && <p className="text-sm text-muted">{lesson.exampleNote}</p>}
      <SortPlayer key={`${input.join(",")}|${optimized}`} algo={algo} frames={frames} predict={predict} optimized={optimized} />
    </div>
  );
}
