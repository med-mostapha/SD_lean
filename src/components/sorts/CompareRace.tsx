"use client";

import { useEffect, useMemo, useState } from "react";
import { Pause, Play, RotateCcw, Shuffle } from "lucide-react";
import { runSort } from "@/lib/algorithms";
import { sortLessons, sortOrder } from "@/content/tris";
import { markSectionDone } from "@/lib/progress";
import { BarsViz } from "@/components/viz/BarsViz";
import { DEFAULT_SPEED, SPEEDS } from "@/components/player/useStepPlayer";

type Preset = "aleatoire" | "presque" | "inverse" | "trie";
const presets: [Preset, string][] = [
  ["aleatoire", "Aléatoire"],
  ["presque", "Presque trié"],
  ["inverse", "Ordre inverse"],
  ["trie", "Déjà trié"],
];

/** Deterministic pseudo-random numbers, so the first render is the same on the server and in the browser. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

function makeArray(preset: Preset, n: number, rand: () => number) {
  const base = Array.from({ length: n }, () => 1 + Math.floor(rand() * 50));
  const sorted = [...base].sort((a, b) => a - b);
  if (preset === "trie") return sorted;
  if (preset === "inverse") return sorted.reverse();
  if (preset === "presque") {
    const a = [...sorted];
    for (let k = 0; k < Math.max(1, Math.floor(n / 8)); k++) {
      const i = Math.floor(rand() * (n - 1));
      [a[i], a[i + 1]] = [a[i + 1], a[i]];
    }
    return a;
  }
  return base;
}

const btn = "flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line px-4 text-sm font-medium hover:border-muted";

export function CompareRace() {
  const [preset, setPreset] = useState<Preset>("aleatoire");
  const [n, setN] = useState(16);
  const [input, setInput] = useState(() => makeArray("aleatoire", 16, seeded(42)));
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(DEFAULT_SPEED);

  const runs = useMemo(() => sortOrder.map((a) => ({ algo: a, frames: runSort(a, input) })), [input]);
  const longest = Math.max(...runs.map((r) => r.frames.length));
  const finished = step >= longest - 1;
  const max = Math.max(...input, 1);

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => {
      if (step >= longest - 1) setPlaying(false);
      else setStep(step + 1);
    }, SPEEDS[speed].ms / 3); // the race has many tiny steps: 1× = 0.3 s per step
    return () => clearTimeout(t);
  }, [playing, step, longest, speed]);

  useEffect(() => {
    if (finished) markSectionDone("tris", "comparer");
  }, [finished]);

  const regenerate = (p: Preset, size: number) => {
    setPreset(p);
    setN(size);
    setInput(makeArray(p, size, Math.random));
    setStep(0);
    setPlaying(false);
  };

  // Ranking by number of steps (frames) needed to finish.
  const order = [...runs].sort((a, b) => a.frames.length - b.frames.length).map((r) => r.algo);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {presets.map(([p, label]) => (
            <button
              key={p}
              type="button"
              onClick={() => regenerate(p, n)}
              aria-pressed={preset === p}
              className={`min-h-10 rounded-lg border px-3 text-sm ${preset === p ? "border-fg" : "border-line hover:border-muted"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-3 text-sm">
          <span className="shrink-0 text-muted">n = {n}</span>
          <input
            type="range"
            min={5}
            max={30}
            value={n}
            onChange={(e) => regenerate(preset, Number(e.target.value))}
            className="w-full accent-[var(--active)] lg:w-48"
            aria-label="Taille du tableau"
          />
        </label>
      </div>

      <div className="space-y-3">
        <div className="sticky top-16 z-30 -mx-4 flex flex-wrap items-center gap-2 border-b border-line bg-bg px-4 py-2 sm:static sm:mx-0 sm:rounded-xl sm:border sm:bg-elev sm:px-3">
          <button
            type="button"
            onClick={() => {
              if (finished) setStep(0);
              setPlaying((p) => !p || finished);
            }}
            className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-fg px-5 text-sm font-semibold text-bg sm:flex-none"
          >
            {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
            {playing ? "Pause" : finished ? "Rejouer" : "Lancer la course"}
          </button>
          <button type="button" className={btn} onClick={() => { setStep(0); setPlaying(false); }} aria-label="Revenir au début">
            <RotateCcw className="size-4" />
          </button>
          <button type="button" className={btn} onClick={() => regenerate(preset, n)}>
            <Shuffle className="size-4" /> <span className="hidden sm:inline">Nouveau tableau</span>
          </button>
          <div className="ml-auto flex rounded-lg border border-line p-0.5" role="group" aria-label="Vitesse">
            {SPEEDS.map((s, k) => (
              <button
                key={s.label}
                type="button"
                onClick={() => setSpeed(k)}
                aria-pressed={speed === k}
                className={`min-h-11 min-w-11 rounded-md px-2.5 font-mono text-xs ${speed === k ? "bg-fg text-bg" : "text-muted hover:text-fg"}`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <ul className="grid gap-3 md:grid-cols-2">
          {runs.map((r) => {
            const i = Math.min(step, r.frames.length - 1);
            const f = r.frames[i];
            const done = i === r.frames.length - 1;
            return (
              <li key={r.algo} className="glass rounded-xl p-3 sm:p-4">
                <div className="mb-3 flex items-baseline justify-between gap-2">
                  <h2 className="font-semibold">{sortLessons[r.algo].title}</h2>
                  <span className={`font-mono text-xs ${done ? "text-ok" : "text-muted"}`}>
                    {done ? `terminé · ${order.indexOf(r.algo) === 0 ? "1er" : `${order.indexOf(r.algo) + 1}e`}` : `étape ${i + 1}/${r.frames.length}`}
                  </span>
                </div>
                <BarsViz frame={f} max={max} />
                <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <dt className="text-muted">Comparaisons</dt>
                    <dd className="font-mono text-base tabular-nums">{f.stats.comparaisons}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Affectations</dt>
                    <dd className="font-mono text-base tabular-nums">{f.stats.affectations}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Étapes</dt>
                    <dd className="font-mono text-base tabular-nums">{r.frames.length}</dd>
                  </div>
                </dl>
              </li>
            );
          })}
        </ul>
      </div>

      {finished && (
        <div className="rounded-xl border border-line p-4 text-sm leading-relaxed" aria-live="polite">
          <p className="font-semibold">Résultat sur ce tableau (n = {n})</p>
          <p className="mt-1 text-muted">
            Ordre d&apos;arrivée : {order.map((a) => sortLessons[a].title).join(", ")}. Change le type de tableau : sur un tableau
            « Déjà trié », le tri par insertion fait seulement n-1 = {n - 1} comparaisons, alors que le tri par sélection en fait
            toujours n(n-1)/2 = {(n * (n - 1)) / 2}.
          </p>
        </div>
      )}
    </div>
  );
}
