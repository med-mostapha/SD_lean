"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";

type Item = { id: number; v: number };
type Mode = "cmp" | "swp" | "done";
type State = {
  items: Item[];
  j: number; // index comparé avec j+1
  end: number; // les cases >= end sont triées
  swapped: boolean; // au moins un échange pendant ce parcours
  mode: Mode;
  pause: number; // ticks restants avant de recommencer
};

const START = [12, 10, 5, 30, 2, 17, 25, 8];
const MAX = 30;

function init(values: number[]): State {
  return {
    items: values.map((v, id) => ({ id, v })),
    j: 0,
    end: values.length,
    swapped: false,
    mode: "cmp",
    pause: 0,
  };
}

function shuffled(): number[] {
  const a = [...START];
  for (let i = a.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1));
    [a[i], a[k]] = [a[k], a[i]];
  }
  return a;
}

/** Fin du parcours courant ? On passe au suivant ou on s'arrête (version optimisée du cours). */
function advance(s: State): State {
  const j = s.j + 1;
  if (j < s.end - 1) return { ...s, j, mode: "cmp" };
  const end = s.end - 1;
  if (!s.swapped || end <= 1) return { ...s, j: 0, end: 0, mode: "done", pause: 4 };
  return { ...s, j: 0, end, swapped: false, mode: "cmp" };
}

function tick(s: State): State {
  if (s.mode === "done") return s.pause > 0 ? { ...s, pause: s.pause - 1 } : init(shuffled());
  if (s.mode === "swp") return advance(s);
  const a = s.items[s.j];
  const b = s.items[s.j + 1];
  if (a.v > b.v) {
    const items = [...s.items];
    items[s.j] = b;
    items[s.j + 1] = a;
    return { ...s, items, swapped: true, mode: "swp" };
  }
  return advance(s);
}

export function HeroSortDemo() {
  const [s, setS] = useState<State>(() => init(START));

  useEffect(() => {
    const id = setInterval(() => setS(tick), 700);
    return () => clearInterval(id);
  }, []);

  const color = (i: number) => {
    if (s.mode === "done" || i >= s.end) return "var(--ok)";
    if (i === s.j || i === s.j + 1) return s.mode === "swp" ? "var(--swp)" : "var(--cmp)";
    return "var(--active)";
  };

  const [x, y] = [s.items[s.j]?.v, s.items[s.j + 1]?.v];
  const caption =
    s.mode === "done"
      ? "Aucun échange → le tableau est trié ✓"
      : s.mode === "swp"
        ? `Échange : ${y} > ${x}`
        : `Comparer T[${s.j}] = ${x} et T[${s.j + 1}] = ${y}`;

  return (
    <div className="glass relative rounded-2xl p-4 sm:p-6">
      <p className="sr-only">
        Animation décorative : un tri à bulles trie un tableau en boucle.
      </p>
      <div aria-hidden>
        <div className="mb-3 flex flex-col gap-1 font-mono text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>tri_a_bulles(T, n)</span>
          <span>T = [{s.items.map((it) => it.v).join(", ")}]</span>
        </div>

        <div className="flex h-44 items-end gap-1.5 sm:h-56 sm:gap-2">
          {s.items.map((it, i) => (
            <motion.div
              key={it.id}
              layout
              transition={{ type: "spring", stiffness: 500, damping: 34 }}
              className="flex flex-1 items-start justify-center rounded-t-lg pt-1 font-mono text-[11px] font-semibold sm:text-xs"
              style={{
                height: `${(it.v / MAX) * 100}%`,
                minHeight: "1.75rem",
                backgroundColor: color(i),
                transition: "background-color 250ms",
              }}
            >
              <span className="text-bg">{it.v}</span>
            </motion.div>
          ))}
        </div>

        <div className="mt-2 flex gap-1.5 sm:gap-2">
          {s.items.map((it, i) => (
            <span key={it.id} className="flex-1 text-center font-mono text-[10px] text-muted">
              {i}
            </span>
          ))}
        </div>

        <p className="mt-3 min-h-6 rounded-lg bg-elev/60 px-3 py-1.5 font-mono text-xs text-fg sm:text-sm">
          {caption}
        </p>
      </div>
    </div>
  );
}
