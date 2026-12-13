import { Recorder, toItems, type Frame, type Item, type Mark, type MergeState, type Slot } from "./types";

export type MergeNode = { deb: number; fin: number; depth: number; key: string };

const keyOf = (deb: number, fin: number) => `${deb}-${fin}`;

/** All calls Tri_Fusion(T, deb, fin) made for an array of size n, with mil = (deb+fin)/2 (integer division). */
export function mergeTree(n: number): MergeNode[] {
  const nodes: MergeNode[] = [];
  const rec = (deb: number, fin: number, depth: number) => {
    nodes.push({ deb, fin, depth, key: keyOf(deb, fin) });
    if (deb < fin) {
      const mil = Math.floor((deb + fin) / 2);
      rec(deb, mil, depth + 1);
      rec(mil + 1, fin, depth + 1);
    }
  };
  if (n > 0) rec(0, n - 1, 0);
  return nodes;
}

/** Tri par fusion, as the course: Tri_Fusion + Fusion (with T1) + Copier. */
export function mergeSort(input: number[]): Frame[] {
  const r = new Recorder();
  const T: Slot[] = toItems(input);
  const n = T.length;
  const T1: Slot[] = Array(n).fill(null);
  const stack: string[] = [];
  const done: string[] = [];

  const state = (active: string | null, t1Marks: MergeState["t1Marks"] = {}): MergeState => ({
    t1: [...T1],
    active,
    stack: [...stack],
    done: [...done],
    t1Marks,
  });

  const rangeMarks = (deb: number, fin: number) => {
    const m: Partial<Record<number, Mark>> = {};
    for (let k = 0; k < n; k++) m[k] = k >= deb && k <= fin ? "range" : "dim";
    return m;
  };

  const show = (k: number) => String(T[k]?.v ?? "·");
  const seg = (deb: number, fin: number) => `[${T.slice(deb, fin + 1).map((s) => s?.v).join(", ")}]`;

  r.push({
    array: T,
    marks: {},
    pointers: [],
    line: null,
    message: `Tableau initial (n = ${n}). Diviser pour régner : on coupe le tableau en deux, on trie chaque moitié, puis on fusionne les deux moitiés triées.`,
    merge: state(null),
  });

  const triFusion = (deb: number, fin: number) => {
    const key = keyOf(deb, fin);
    stack.push(key);
    if (deb < fin) {
      const mil = Math.floor((deb + fin) / 2);
      r.push({
        array: T,
        marks: rangeMarks(deb, fin),
        pointers: [
          { name: "deb", index: deb },
          { name: "mil", index: mil },
          { name: "fin", index: fin },
        ],
        line: "mil",
        message: `Tri_Fusion(T, ${deb}, ${fin}) : ${deb} < ${fin}, donc mil ← (${deb}+${fin})/2 = ${mil}. On coupe ${seg(deb, fin)} en ${seg(deb, mil)} et ${seg(mil + 1, fin)}.`,
        merge: state(key),
      });
      triFusion(deb, mil);
      triFusion(mil + 1, fin);
      fusion(deb, mil, fin);
    } else {
      r.push({
        array: T,
        marks: rangeMarks(deb, fin),
        pointers: [{ name: "deb=fin", index: deb }],
        line: "cond",
        message: `Tri_Fusion(T, ${deb}, ${fin}) : un seul élément (${show(deb)}), il est déjà trié.`,
        merge: state(key),
      });
    }
    stack.pop();
    done.push(key);
  };

  const fusion = (deb: number, mil: number, fin: number) => {
    const key = keyOf(deb, fin);
    let i = deb;
    let j = mil + 1;
    const merged = T.slice(deb, fin + 1).map((s) => s!.v).sort((a, b) => a - b);
    const first = merged[0];
    const firstOpts = [...new Set([T[deb]!.v, T[mil + 1]!.v])].sort((a, b) => a - b);

    r.push({
      array: T,
      marks: rangeMarks(deb, fin),
      pointers: [
        { name: "i", index: i },
        { name: "j", index: j },
      ],
      line: "f_init",
      message: `Fusion(T, ${deb}, ${mil}, ${fin}) : on fusionne ${seg(deb, mil)} et ${seg(mil + 1, fin)} dans le tableau temporaire T1. i ← ${deb}, j ← ${mil + 1}.`,
      merge: state(key),
      question: {
        prompt: `Quel élément sera copié en premier dans T1 ?`,
        options: firstOpts.map(String),
        answer: firstOpts.indexOf(first),
        explain: `On compare les débuts des deux moitiés, T[${deb}] = ${T[deb]!.v} et T[${mil + 1}] = ${T[mil + 1]!.v} : on prend le plus petit, ${first}.`,
      },
    });

    for (let k = deb; k <= fin; k++) {
      const takeLeft = j > fin || (i <= mil && T[i]!.v <= T[j]!.v);
      const bothLeft = i <= mil && j <= fin;
      if (bothLeft) {
        r.stats.comparaisons++;
        r.push({
          array: T,
          marks: { ...rangeMarks(deb, fin), [i]: "compare", [j]: "compare" },
          pointers: [
            { name: "i", index: i },
            { name: "j", index: j },
            { name: "k", index: k, row: "T1" },
          ],
          line: "f_cmp",
          message: `k = ${k} : T[i] = ${T[i]!.v} ≤ T[j] = ${T[j]!.v} ? ${takeLeft ? "Oui → on prend T[i]." : "Non → on prend T[j]."}`,
          merge: state(key),
        });
      }
      const from = takeLeft ? i : j;
      const item = T[from] as Item;
      T1[k] = item;
      T[from] = null;
      r.stats.affectations++;
      if (takeLeft) i++;
      else j++;
      const why = bothLeft
        ? ""
        : takeLeft
          ? `Le 2e sous-tableau est épuisé (j > fin) : `
          : `Le 1er sous-tableau est épuisé (i > mil) : `;
      r.push({
        array: T,
        marks: rangeMarks(deb, fin),
        pointers: [
          ...(i <= mil ? [{ name: "i", index: i }] : []),
          ...(j <= fin ? [{ name: "j", index: j }] : []),
          { name: "k", index: k, row: "T1" as const },
        ],
        line: takeLeft ? "f_left" : "f_right",
        message: `${why}T1[${k}] ← ${item.v}, puis ${takeLeft ? `i ← ${i}` : `j ← ${j}`}.`,
        merge: state(key, { [k]: "swap" }),
      });
    }

    for (let k = deb; k <= fin; k++) {
      T[k] = T1[k];
      T1[k] = null;
      r.stats.affectations++;
    }
    const m = rangeMarks(deb, fin);
    for (let k = deb; k <= fin; k++) m[k] = "part";
    r.push({
      array: T,
      marks: m,
      pointers: [],
      line: "copy",
      message: `Copier(T, T1, ${deb}, ${fin}) : la partie ${seg(deb, fin)} est maintenant triée.`,
      merge: state(key),
      checkpoint: `Fusionne : ${seg(deb, fin)}`,
    });
  };

  if (n > 0) triFusion(0, n - 1);

  const all: Partial<Record<number, Mark>> = {};
  for (let k = 0; k < n; k++) all[k] = "sorted";
  r.push({
    array: T,
    marks: all,
    pointers: [],
    line: "done",
    message: `Le tableau est trié : ${r.stats.comparaisons} comparaisons, de l'ordre de n log₂ n ≈ ${Math.round(n * Math.log2(Math.max(n, 1)))}.`,
    merge: state(null),
  });
  return r.frames;
}
