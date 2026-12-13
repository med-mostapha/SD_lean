"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { formatDuration, formatOps, growth } from "@/lib/scenarios/complexite";
import { markSectionDone } from "@/lib/progress";
import { LineChart, type Series } from "@/components/viz/LineChart";

/** Same color for a function everywhere (fixed categorical order). */
export const growthColor = (k: number) => `var(--series-${k + 1})`;

const series: Series[] = growth.map((g, k) => ({ id: g.id, label: g.label, color: growthColor(k), f: g.f }));

/** The usual growth functions, with an n slider and a linear / log y axis. */
export function GrowthChart() {
  const [n, setN] = useState(20);
  const [scale, setScale] = useState<"lin" | "log">("lin");
  const touch = () => markSectionDone("complexite", "courbes");

  return (
    <div className="glass space-y-4 rounded-xl p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex items-center gap-3 text-sm">
          <span className="shrink-0 font-mono">n jusqu&apos;à {n}</span>
          <input
            type="range"
            min={4}
            max={100}
            value={n}
            onChange={(e) => {
              setN(Number(e.target.value));
              touch();
            }}
            className="w-full accent-[var(--active)] sm:w-56"
            aria-label="Valeur maximale de n"
          />
        </label>
        <div role="radiogroup" aria-label="Échelle" className="grid grid-cols-2 gap-1 rounded-xl border border-line p-1">
          {(
            [
              ["lin", "Échelle normale"],
              ["log", "Échelle log"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={scale === id}
              onClick={() => {
                setScale(id);
                touch();
              }}
              className={`min-h-11 rounded-lg px-3 text-sm font-medium transition-colors ${scale === id ? "bg-fg text-bg" : "text-muted hover:text-fg"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <LineChart
        series={series}
        xMin={1}
        xMax={n}
        yScale={scale}
        ariaLabel={`Croissance de 1, log n, n, n log n et n² pour n de 1 à ${n}`}
        tableXs={[...new Set([1, 2, 4, 8, 16, 32, 64, 100].filter((x) => x <= n).concat(n))]}
      />
      <p className="text-xs text-muted">
        {scale === "lin"
          ? "En échelle normale, n² écrase toutes les autres courbes dès que n grandit. Passe en échelle log pour les voir toutes."
          : "En échelle logarithmique, chaque graduation est 10 fois plus grande que la précédente : on voit l'écart entre toutes les fonctions."}
      </p>
    </div>
  );
}

const sizes = [10, 100, 1000, 1_000_000];

/** How many operations (and how long at 10⁹ operations / s) for n = 10 … 10⁶. */
export function AlgoRace() {
  const [n, setN] = useState(1000);
  const values = growth.map((g) => g.f(n));
  const maxLog = Math.log10(Math.max(...values, 10));

  return (
    <div className="glass space-y-4 rounded-xl p-4 sm:p-5">
      <div role="radiogroup" aria-label="Taille n" className="flex flex-wrap gap-2">
        {sizes.map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={n === s}
            onClick={() => {
              setN(s);
              markSectionDone("complexite", "course");
            }}
            className={`min-h-11 rounded-lg border px-3 font-mono text-sm transition-colors ${n === s ? "border-fg bg-fg text-bg" : "border-line hover:border-muted"}`}
          >
            n = {s === 1_000_000 ? "10⁶" : s.toLocaleString("fr-FR")}
          </button>
        ))}
      </div>
      <ul className="space-y-3">
        {growth.map((g, k) => {
          const v = values[k];
          const w = (Math.log10(Math.max(v, 1)) / maxLog) * 100;
          return (
            <li key={g.id} className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[7rem_minmax(0,1fr)_9rem]">
              <div>
                <p className="flex items-center gap-1.5 font-mono text-sm font-semibold">
                  <span className="size-2 shrink-0 rounded-full" style={{ background: growthColor(k) }} />
                  {g.label}
                </p>
                <p className="text-[11px] text-muted">{g.example}</p>
              </div>
              <div className="h-3 overflow-hidden rounded-r bg-line/50" aria-hidden>
                <motion.div
                  className="h-full rounded-r"
                  style={{ background: growthColor(k) }}
                  initial={false}
                  animate={{ width: `${Math.max(1.5, w)}%` }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                />
              </div>
              <p className="col-span-2 text-sm sm:col-span-1 sm:text-right">
                <span className="font-mono">{formatOps(v)}</span> <span className="text-muted">op. · {formatDuration(v)}</span>
              </p>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-muted">
        Durée pour un ordinateur qui fait 10⁹ opérations par seconde. Les barres sont en échelle logarithmique (sinon n² ferait
        disparaître toutes les autres).
      </p>
    </div>
  );
}
