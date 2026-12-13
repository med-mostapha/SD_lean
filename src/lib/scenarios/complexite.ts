import type { Question } from "@/lib/algorithms/types";

/**
 * Counting the basic operations of a loop, one frame per operation.
 * Slide 11 (tri par sélection): (n-1) + (n-2) + … + 1 = n(n-1)/2 comparisons.
 */

export type LoopKind = "simple" | "double" | "triangle";

export type CountFrame = {
  kind: LoopKind;
  n: number;
  i: number | null;
  j: number | null;
  /** Operations done so far. */
  count: number;
  /** Cells (i, j) already counted; for "simple", j = 0. */
  cells: [number, number][];
  /** Operations done by each tour of the outer loop (i). */
  perRow: number[];
  line: number | null;
  message: string;
  question?: Question;
};

export const loopCode: Record<LoopKind, string[]> = {
  simple: [
    "int s = 0;",
    "for (int i = 0; i < n; i++)",
    "    s = s + T[i];   // 1 op.",
  ],
  double: [
    "int c = 0;",
    "for (int i = 0; i < n; i++)",
    "    for (int j = 0; j < n; j++)",
    "        c = c + T[i] * T[j]; // 1 op.",
  ],
  triangle: [
    "// tri par sélection",
    "for (int i = 0; i < n - 1; i++)",
    "    for (int j = i + 1; j < n; j++)",
    "        if (T[j] < T[min]) // 1 comp.",
  ],
};

export const loopTotal: Record<LoopKind, (n: number) => number> = {
  simple: (n) => n,
  double: (n) => n * n,
  triangle: (n) => (n * (n - 1)) / 2,
};

export const loopFormula: Record<LoopKind, string> = {
  simple: "n",
  double: "n × n = n²",
  triangle: "(n-1) + (n-2) + … + 1 = n(n-1)/2",
};

export const loopOrder: Record<LoopKind, string> = {
  simple: "Θ(n)",
  double: "Θ(n²)",
  triangle: "Θ(n²)",
};

/** Distinct wrong answers around the right total, for the "predict" question. */
function totalOptions(kind: LoopKind, n: number) {
  const right = loopTotal[kind](n);
  const cands = [n, n * n, (n * (n - 1)) / 2, 2 * n, n - 1, n * (n - 1)].filter((v) => v !== right);
  const opts = [...new Set([right, ...cands])].slice(0, 4).sort((a, b) => a - b);
  return { options: opts.map(String), answer: opts.indexOf(right) };
}

export function countLoop(kind: LoopKind, n: number): CountFrame[] {
  const frames: CountFrame[] = [];
  const cells: [number, number][] = [];
  const outer = kind === "triangle" ? n - 1 : n;
  const perRow: number[] = Array(outer).fill(0);
  let count = 0;
  const push = (f: Omit<CountFrame, "kind" | "n" | "cells" | "perRow" | "count">) =>
    frames.push({ kind, n, count, cells: cells.map((c) => [...c] as [number, number]), perRow: [...perRow], ...f });

  const opts = totalOptions(kind, n);
  push({
    i: null,
    j: null,
    line: kind === "triangle" ? 0 : 0,
    message:
      kind === "simple"
        ? `On compte les opérations élémentaires de la boucle pour n = ${n}. Chaque passage dans le corps de la boucle coûte 1 opération.`
        : kind === "double"
          ? `Deux boucles imbriquées, n = ${n} : pour chaque i, la boucle sur j fait n tours.`
          : `La boucle du tri par sélection, n = ${n} : pour chaque i, on compare T[j] à T[min] pour j de i+1 à n-1.`,
    question: {
      prompt: `Combien d'opérations au total pour n = ${n} ?`,
      options: opts.options,
      answer: opts.answer,
      explain: `Total = ${loopFormula[kind]} = ${loopTotal[kind](n)}.`,
    },
  });

  for (let i = 0; i < outer; i++) {
    if (kind === "simple") {
      count++;
      perRow[i]++;
      cells.push([i, 0]);
      push({ i, j: null, line: 2, message: `i = ${i} : 1 opération. Total : ${count}.` });
      continue;
    }
    const from = kind === "triangle" ? i + 1 : 0;
    const tours = n - from;
    push({
      i,
      j: null,
      line: 1,
      message:
        kind === "triangle"
          ? `${i + 1}${i === 0 ? "er" : "e"} tour (i = ${i}) : j va de ${from} à ${n - 1}, soit n-${i + 1} = ${tours} comparaison${tours > 1 ? "s" : ""}.`
          : `i = ${i} : la boucle sur j va faire n = ${n} tours.`,
    });
    for (let j = from; j < n; j++) {
      count++;
      perRow[i]++;
      cells.push([i, j]);
      push({ i, j, line: 3, message: `i = ${i}, j = ${j} : 1 ${kind === "triangle" ? "comparaison" : "opération"}. Total : ${count}.` });
    }
  }

  const total = loopTotal[kind](n);
  push({
    i: null,
    j: null,
    line: null,
    message:
      kind === "simple"
        ? `Fin : ${total} opérations, autant que d'éléments. Le coût est proportionnel à n : ${loopOrder[kind]}.`
        : kind === "double"
          ? `Fin : n × n = ${n} × ${n} = ${total} opérations. Doubler n multiplie le coût par 4 : ${loopOrder[kind]}.`
          : `Fin : ${perRow.join(" + ")} = n(n-1)/2 = ${n}×${n - 1}/2 = ${total} comparaisons. C'est la moitié du carré : O(n²) dans tous les cas.`,
  });
  return frames;
}

/* ------------------------------------------------------------------ */
/* Growth of the usual functions                                       */
/* ------------------------------------------------------------------ */

export type GrowthId = "1" | "log" | "n" | "nlog" | "n2";

export const growth: { id: GrowthId; label: string; name: string; f: (n: number) => number; example: string }[] = [
  { id: "1", label: "1", name: "constant", f: () => 1, example: "accès à T[i]" },
  { id: "log", label: "log n", name: "logarithmique", f: (n) => Math.log2(Math.max(n, 1)), example: "recherche dichotomique" },
  { id: "n", label: "n", name: "linéaire", f: (n) => n, example: "parcours d'un tableau" },
  { id: "nlog", label: "n log n", name: "quasi-linéaire", f: (n) => n * Math.log2(Math.max(n, 1)), example: "tri par fusion" },
  { id: "n2", label: "n²", name: "quadratique", f: (n) => n * n, example: "tri par sélection" },
];

/** Human duration for a number of operations at 10⁹ operations per second. */
export function formatDuration(ops: number): string {
  return durationText(ops).replace(".", ",");
}

function durationText(ops: number): string {
  const s = ops / 1e9;
  if (s < 1e-6) return `${Math.max(1, Math.round(s * 1e9))} ns`;
  if (s < 1e-3) return `${+(s * 1e6).toPrecision(3)} µs`;
  if (s < 1) return `${+(s * 1e3).toPrecision(3)} ms`;
  if (s < 60) return `${+s.toPrecision(3)} s`;
  if (s < 3600) return `${+(s / 60).toPrecision(3)} min`;
  if (s < 86400) return `${+(s / 3600).toPrecision(3)} h`;
  if (s < 365 * 86400) return `${+(s / 86400).toPrecision(3)} jours`;
  return `${+(s / (365 * 86400)).toPrecision(3)} ans`;
}

/** French number formatting with thin spaces: 1 000 000. */
export function formatOps(x: number): string {
  if (x >= 1e15) return x.toExponential(1).replace("e+", " × 10^");
  return Math.round(x).toLocaleString("fr-FR");
}

/* ------------------------------------------------------------------ */
/* Best / average / worst case of the sorts                            */
/* ------------------------------------------------------------------ */

export type CaseKind = "trie" | "aleatoire" | "inverse";

/** Deterministic pseudo-random generator (mulberry32). */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function caseArray(kind: CaseKind, n: number, seed = 7): number[] {
  const sorted = Array.from({ length: n }, (_, k) => (k + 1) * 3);
  if (kind === "trie") return sorted;
  if (kind === "inverse") return [...sorted].reverse();
  const rand = seeded(seed + n);
  const a = [...sorted];
  for (let k = a.length - 1; k > 0; k--) {
    const r = Math.floor(rand() * (k + 1));
    [a[k], a[r]] = [a[r], a[k]];
  }
  return a;
}
