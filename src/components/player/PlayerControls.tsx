"use client";

import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import { SPEEDS, type StepPlayer } from "./useStepPlayer";

const btn =
  "grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-elev text-fg transition-colors hover:border-muted disabled:opacity-35 disabled:hover:border-line";

/**
 * Play / step controls, placed above the animation so they never move when it grows.
 * On phones they stay pinned under the navigation bar while the player is on screen.
 */
export function PlayerControls({ p }: { p: StepPlayer }) {
  const locked = p.asking !== null;
  return (
    <div className="sticky top-16 z-30 -mx-4 border-b border-line bg-bg px-4 py-2 sm:static sm:mx-0 sm:rounded-xl sm:border sm:bg-elev sm:px-3">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={btn} onClick={p.reset} disabled={p.index === 0} aria-label="Revenir au début">
          <RotateCcw className="size-4" />
        </button>
        <button type="button" className={btn} onClick={p.prev} disabled={p.index === 0} aria-label="Étape précédente">
          <ChevronLeft className="size-5" />
        </button>
        <button
          type="button"
          onClick={p.toggle}
          disabled={locked}
          aria-label={p.playing ? "Pause" : p.atEnd ? "Rejouer" : "Lecture"}
          className="grid h-11 min-w-14 flex-1 place-items-center rounded-xl bg-fg px-4 text-bg transition-opacity hover:opacity-90 disabled:opacity-35 sm:flex-none"
        >
          {p.playing ? <Pause className="size-5" /> : <Play className="size-5" />}
        </button>
        <button type="button" className={btn} onClick={p.next} disabled={p.atEnd || locked} aria-label="Étape suivante">
          <ChevronRight className="size-5" />
        </button>
        <button type="button" className={btn} onClick={p.end} disabled={p.atEnd} aria-label="Aller à la fin">
          <SkipForward className="size-4" />
        </button>

        <div className="flex w-full items-center justify-between gap-3 sm:ml-auto sm:w-auto">
          <span className="font-mono text-xs text-muted" aria-live="off">
            étape {p.index + 1}/{p.lastIndex + 1}
          </span>
          <div className="flex rounded-lg border border-line p-0.5" role="group" aria-label="Vitesse">
            {SPEEDS.map((s, k) => (
              <button
                key={s.label}
                type="button"
                onClick={() => p.setSpeed(k)}
                aria-pressed={p.speed === k}
                className={`min-h-11 min-w-11 rounded-md px-2.5 font-mono text-xs ${p.speed === k ? "bg-fg text-bg" : "text-muted hover:text-fg"}`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <input
        type="range"
        min={0}
        max={p.lastIndex}
        value={p.index}
        onChange={(e) => p.goTo(Number(e.target.value))}
        aria-label="Position dans l'animation"
        className="mt-2 hidden w-full accent-[var(--active)] sm:block"
      />
    </div>
  );
}
