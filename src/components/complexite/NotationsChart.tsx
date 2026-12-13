"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import { markSectionDone } from "@/lib/progress";
import { LineChart, type Series } from "@/components/viz/LineChart";

type Mode = "O" | "Omega" | "Theta";

const f = (n: number) => 3 * n * n + 10 * n + 20;
const upper = (n: number) => 5 * n * n;
const lower = (n: number) => 3 * n * n;
const N0 = 7; // 5n² ≥ 3n² + 10n + 20 for n ≥ 7

const modes: { id: Mode; label: string; title: string; text: React.ReactNode }[] = [
  {
    id: "O",
    label: "O (grand O)",
    title: "f(n) = O(n²) : borne supérieure",
    text: (
      <>
        Il existe une constante c et un rang n₀ tels que <span className="font-mono">f(n) ≤ c·g(n)</span> pour tout n ≥ n₀. Ici
        c = 5 et n₀ = 7 : à partir de n = 7, la courbe de f reste sous 5n². « f ne grandit pas plus vite que n² ».
      </>
    ),
  },
  {
    id: "Omega",
    label: "Ω (grand oméga)",
    title: "f(n) = Ω(n²) : borne inférieure",
    text: (
      <>
        Il existe c et n₀ tels que <span className="font-mono">f(n) ≥ c·g(n)</span> pour tout n ≥ n₀. Ici c = 3 : f est toujours
        au-dessus de 3n². « f grandit au moins aussi vite que n² ».
      </>
    ),
  },
  {
    id: "Theta",
    label: "Θ (thêta)",
    title: "f(n) = Θ(n²) : les deux à la fois",
    text: (
      <>
        f est à la fois O(n²) et Ω(n²) : <span className="font-mono">3n² ≤ f(n) ≤ 5n²</span> pour n ≥ 7. f grandit exactement
        comme n², à une constante près. C&apos;est l&apos;information la plus précise.
      </>
    ),
  },
];

/** f(n) = 3n² + 10n + 20 framed by 3n² and 5n²: what O, Ω and Θ mean. */
export function NotationsChart() {
  const [mode, setMode] = useState<Mode>("Theta");
  const m = modes.find((x) => x.id === mode)!;

  const fS: Series = { id: "f", label: "f(n)", color: "var(--series-1)", f };
  const up: Series = { id: "up", label: "5n²", color: "var(--series-2)", f: upper };
  const lo: Series = { id: "lo", label: "3n²", color: "var(--series-3)", f: lower };
  const series = mode === "O" ? [up, fS] : mode === "Omega" ? [fS, lo] : [up, fS, lo];

  return (
    <div className="glass space-y-4 rounded-xl p-4 sm:p-5">
      <p className="font-mono text-sm">
        f(n) = 3n² + 10n + 20 <span className="text-muted">{"// par exemple, le nombre d'opérations d'un algorithme"}</span>
      </p>
      <div role="radiogroup" aria-label="Notation" className="grid grid-cols-3 gap-1 rounded-xl border border-line p-1">
        {modes.map((x) => (
          <button
            key={x.id}
            type="button"
            role="radio"
            aria-checked={mode === x.id}
            onClick={() => {
              setMode(x.id);
              markSectionDone("complexite", "notations");
            }}
            className={`min-h-11 rounded-lg px-2 text-sm font-medium transition-colors ${mode === x.id ? "bg-fg text-bg" : "text-muted hover:text-fg"}`}
          >
            {x.label}
          </button>
        ))}
      </div>
      <div>
        <p className="font-semibold">{m.title}</p>
        <p className="mt-1 text-sm leading-relaxed text-muted">{m.text}</p>
      </div>
      <LineChart
        series={series}
        xMin={1}
        xMax={15}
        yMax={1150}
        zone={mode === "Omega" ? undefined : { from: N0, label: "n ≥ n₀ = 7" }}
        ariaLabel={`Courbes de f(n) et de ses bornes, notation ${m.label}`}
        tableXs={[1, 3, 5, 7, 9, 12, 15]}
        tooltipExtra={(n) => {
          const okUp = f(n) <= upper(n);
          const okLo = f(n) >= lower(n);
          return (
            <div className="mt-1 space-y-0.5 border-t border-line pt-1">
              {mode !== "Omega" && (
                <p className={`flex items-center gap-1 ${okUp ? "text-ok" : "text-swp"}`}>
                  {okUp ? <Check className="size-3" /> : <X className="size-3" />} f(n) ≤ 5n²
                </p>
              )}
              {mode !== "O" && (
                <p className={`flex items-center gap-1 ${okLo ? "text-ok" : "text-swp"}`}>
                  {okLo ? <Check className="size-3" /> : <X className="size-3" />} f(n) ≥ 3n²
                </p>
              )}
            </div>
          );
        }}
      />
      <p className="text-xs text-muted">Survole ou touche le graphique pour lire les valeurs : avant n = 7, f(n) dépasse 5n².</p>
    </div>
  );
}
