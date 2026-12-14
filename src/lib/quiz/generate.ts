import { runSort, type SortAlgo } from "@/lib/algorithms";
import { loopCode, loopTotal, seeded, type LoopKind } from "@/lib/scenarios/complexite";
import type { ArrayQ, NumberQ, QuizQuestion } from "./types";

export type Rng = () => number;
export const rngOf = (seed: number): Rng => seeded(seed);

export const randInt = (rng: Rng, lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));
export const pick = <T,>(rng: Rng, xs: readonly T[]): T => xs[Math.floor(rng() * xs.length)];

export function shuffle<T>(rng: Rng, xs: readonly T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** A permutation of 0..n-1 that is not the identity (n ≥ 2). */
export function scrambled(rng: Rng, n: number): number[] {
  const p = shuffle(rng, Array.from({ length: n }, (_, k) => k));
  if (n > 1 && p.every((v, k) => v === k)) p.push(p.shift()!);
  return p;
}

const algoName: Record<SortAlgo, string> = {
  selection: "tri par sélection",
  insertion: "tri par insertion",
  bulles: "tri à bulles",
  fusion: "tri par fusion",
};
const algoHref: Record<SortAlgo, string> = {
  selection: "/tris/selection",
  insertion: "/tris/insertion",
  bulles: "/tris/bulles",
  fusion: "/tris/fusion",
};
const stepWord: Record<SortAlgo, string> = {
  selection: "étape",
  insertion: "étape",
  bulles: "itération",
  fusion: "fusion",
};

/** States of the array: the input, then the array at each checkpoint (the steps shown in the course). */
export function sortStates(algo: SortAlgo, input: number[]): number[][] {
  const states = [input];
  for (const f of runSort(algo, input)) if (f.checkpoint) states.push(f.array.map((s) => s!.v));
  return states;
}

const same = (a: number[], b: number[]) => a.length === b.length && a.every((v, k) => v === b[k]);
const key = (a: number[]) => a.join(",");

/** Distinct random integers. */
function distinctValues(rng: Rng, n: number): number[] {
  const s = new Set<number>();
  while (s.size < n) s.add(randInt(rng, 1, 40));
  return [...s];
}

/** "Next state of the array" for one sort: the array after step k is shown, the student picks the array after step k + 1. */
export function nextStateQuestion(rng: Rng, algo: SortAlgo, input?: number[]): ArrayQ {
  let arr = input ?? distinctValues(rng, randInt(rng, 5, 7));
  let states = sortStates(algo, arr);
  // Keep only steps that change something, so the question is never "nothing moves".
  let ks = states.slice(0, -1).map((_, k) => k).filter((k) => !same(states[k], states[k + 1]));
  while (ks.length === 0) {
    arr = distinctValues(rng, arr.length);
    states = sortStates(algo, arr);
    ks = states.slice(0, -1).map((_, k) => k).filter((k) => !same(states[k], states[k + 1]));
  }
  const k = pick(rng, ks);
  const before = states[k];
  const right = states[k + 1];

  const cands: number[][] = [];
  if (k + 2 < states.length) cands.push(states[k + 2]);
  for (const other of ["selection", "insertion", "bulles"] as SortAlgo[]) {
    if (other === algo) continue;
    const s = sortStates(other, before);
    if (s.length > 1) cands.push(s[1]);
  }
  // A near miss: two neighbours of the right answer swapped.
  for (let t = 0; t < 20; t++) {
    const i = randInt(rng, 0, right.length - 2);
    const m = [...right];
    [m[i], m[i + 1]] = [m[i + 1], m[i]];
    cands.push(m);
  }
  const seen = new Set([key(right), key(before)]);
  const wrong: number[][] = [];
  for (const c of shuffle(rng, cands.slice(0, 3)).concat(cands.slice(3))) {
    if (wrong.length === 3) break;
    if (seen.has(key(c))) continue;
    seen.add(key(c));
    wrong.push(c);
  }
  const options = shuffle(rng, [right, ...wrong]);
  const n = k + 1;
  return {
    kind: "array",
    id: `gen:tris:next:${algo}:${key(arr)}:${k}`,
    chapter: "tris",
    q:
      k === 0
        ? `On applique le ${algoName[algo]} (version du cours) à ce tableau. Quel est l'état du tableau après la ${stepWord[algo]} 1 ?`
        : `Pendant le ${algoName[algo]} (version du cours), le tableau est dans cet état après la ${stepWord[algo]} ${k}. Quel est son état après la ${stepWord[algo]} ${n} ?`,
    before,
    options,
    answer: options.findIndex((o) => same(o, right)),
    explain: `Après la ${stepWord[algo]} ${n}, le tableau vaut [${right.join(", ")}]. Rejoue l'animation de la leçon avec ce tableau pour voir chaque comparaison.`,
    review: { href: algoHref[algo], label: algoName[algo].replace(/^./, (c) => c.toUpperCase()) },
  };
}

const loopLabel: Record<LoopKind, string> = {
  simple: "l'instruction marquée « 1 op. »",
  double: "l'instruction marquée « 1 op. »",
  triangle: "la comparaison marquée « 1 comp. »",
  inclusif: "l'instruction cout",
};

/** "How many times is this line executed?" for the loops of the complexity lesson. */
export function loopCountQuestion(rng: Rng, kind?: LoopKind): NumberQ {
  const k = kind ?? pick(rng, ["simple", "double", "triangle", "inclusif"] as LoopKind[]);
  const n = randInt(rng, 4, 9);
  const code = k === "inclusif" ? loopCode.inclusif.join("\n") : loopCode[k].join("\n");
  const total = loopTotal[k](n);
  const why: Record<LoopKind, string> = {
    simple: `La boucle fait n = ${n} tours : ${n} exécutions.`,
    double: `n tours pour i, et pour chacun n tours pour j : n × n = ${n} × ${n} = ${total}.`,
    triangle: `Pour i = 0, j fait n-1 tours ; pour i = 1, n-2 tours… Total (n-1) + … + 1 = n(n-1)/2 = ${n} × ${n - 1} / 2 = ${total}.`,
    inclusif: `Pour i fixé, j va de 1 à i : 1 + 2 + … + n = n(n+1)/2 = ${n} × ${n + 1} / 2 = ${total}.`,
  };
  return {
    kind: "number",
    id: `gen:complexite:loop:${k}:${n}`,
    chapter: "complexite",
    q: `Avec n = ${n}${k === "inclusif" ? " (appel fonc(" + n + "))" : ""}, combien de fois ${loopLabel[k]} est-elle exécutée ?`,
    code,
    answer: total,
    explain: why[k],
    review: { href: "/complexite/compter", label: "Compter les opérations" },
  };
}

/** Comparisons of selection sort / bubble sort (course version): always n(n-1)/2. */
export function sortComparisonsQuestion(rng: Rng, algo?: "selection" | "bulles"): NumberQ {
  const a = algo ?? pick(rng, ["selection", "bulles"] as const);
  const n = randInt(rng, 5, 10);
  const total = (n * (n - 1)) / 2;
  return {
    kind: "number",
    id: `gen:tris:comp:${a}:${n}`,
    chapter: "tris",
    q: `Combien de comparaisons entre éléments fait le ${algoName[a]} (version du cours${a === "bulles" ? ", sans arrêt anticipé" : ""}) sur un tableau de ${n} éléments ?`,
    answer: total,
    explain: `(n-1) + (n-2) + … + 1 = n(n-1)/2 = ${n} × ${n - 1} / 2 = ${total}, quel que soit l'ordre des éléments.`,
    review: { href: algoHref[a], label: algoName[a].replace(/^./, (c) => c.toUpperCase()) },
  };
}

/** Address of T[i] (or p + i) with d the address of T and t = sizeof(int) = 4. */
export function addressQuestion(rng: Rng): NumberQ {
  const d = pick(rng, [1000, 2000, 3000, 500]);
  const i = randInt(rng, 1, 7);
  const viaPtr = rng() < 0.5;
  return {
    kind: "number",
    id: `gen:pointeurs:addr:${d}:${i}:${viaPtr ? "p" : "T"}`,
    chapter: "pointeurs",
    q: viaPtr
      ? `Le tableau T commence à l'adresse ${d} et un int occupe 4 octets. Quelle adresse contient p + ${i} ?`
      : `int T[8] ; le tableau commence à l'adresse ${d} et un int occupe 4 octets. Quelle est l'adresse de T[${i}] ?`,
    code: viaPtr ? `int T[8];\nint *p = T;   // p = &T[0]\ncout << p + ${i};` : undefined,
    answer: d + 4 * i,
    explain: `Adresse = d + i × t = ${d} + ${i} × 4 = ${d + 4 * i}. ${viaPtr ? `p + ${i} avance de ${i} cases (pas de ${i} octets).` : ""}`.trim(),
    review: { href: "/pointeurs/tableaux", label: "Pointeurs et tableaux" },
  };
}

/** Number of shifts to insert or delete at index i in a partly filled array. */
export function shiftQuestion(rng: Rng): NumberQ {
  const taille = randInt(rng, 4, 9);
  const insert = rng() < 0.5;
  const i = insert ? randInt(rng, 0, taille) : randInt(rng, 0, taille - 1);
  const answer = insert ? taille - i : taille - 1 - i;
  return {
    kind: "number",
    id: `gen:pointeurs:shift:${insert ? "ins" : "del"}:${taille}:${i}`,
    chapter: "pointeurs",
    q: insert
      ? `Un tableau partiellement rempli a taille = ${taille} (capacité 10). Combien d'éléments faut-il décaler pour insérer une valeur à l'indice ${i} ?`
      : `Un tableau partiellement rempli a taille = ${taille} (capacité 10). Combien d'éléments faut-il décaler pour supprimer la valeur d'indice ${i} ?`,
    answer,
    explain: insert
      ? `On décale vers la droite les cases ${i} à taille-1 : taille − i = ${taille} − ${i} = ${answer}.`
      : `On décale vers la gauche les cases ${i + 1} à taille-1 : taille − 1 − i = ${taille} − 1 − ${i} = ${answer}.`,
    review: { href: "/pointeurs/taille-capacite", label: "Taille et capacité" },
  };
}

/** A random sequence of empiler / dépiler; the student gives the top (or the size). */
export function stackQuestion(rng: Rng): NumberQ {
  const ops: string[] = [];
  const pile: number[] = [];
  const len = randInt(rng, 5, 7);
  for (let k = 0; k < len; k++) {
    if (pile.length > 0 && rng() < 0.35) {
      pile.pop();
      ops.push("dépiler(P)");
    } else {
      const v = randInt(rng, 1, 50);
      pile.push(v);
      ops.push(`empiler(P, ${v})`);
    }
  }
  if (pile.length === 0) {
    const v = randInt(rng, 1, 50);
    pile.push(v);
    ops.push(`empiler(P, ${v})`);
  }
  const askTop = rng() < 0.7;
  return {
    kind: "number",
    id: `gen:listes-piles:pile:${ops.join("|")}:${askTop ? "top" : "n"}`,
    chapter: "listes-piles",
    q: askTop ? "La pile P est vide au départ. Que vaut sommet(P) après ces opérations ?" : "La pile P est vide au départ. Combien d'éléments contient P après ces opérations ?",
    code: ["P ← PileVide()", ...ops].join("\n"),
    lang: "pseudo",
    answer: askTop ? pile[pile.length - 1] : pile.length,
    explain: `Contenu final, du bas vers le sommet : ${pile.join(", ")}. ${askTop ? `Le sommet est le dernier empilé encore présent : ${pile[pile.length - 1]}.` : `${pile.length} élément${pile.length > 1 ? "s" : ""}.`} (LIFO)`,
    review: { href: "/listes-piles/piles", label: "Les piles (LIFO)" },
  };
}

/** Generators available for each chapter. */
export const generators: Record<string, ((rng: Rng) => QuizQuestion)[]> = {
  complexite: [(r) => loopCountQuestion(r)],
  pointeurs: [addressQuestion, shiftQuestion],
  tris: [
    (r) => nextStateQuestion(r, pick(r, ["selection", "insertion", "bulles", "fusion"] as SortAlgo[])),
    (r) => nextStateQuestion(r, pick(r, ["selection", "insertion", "bulles"] as SortAlgo[])),
    (r) => sortComparisonsQuestion(r),
  ],
  "listes-piles": [stackQuestion],
};
