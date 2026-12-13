import { Recorder, toItems, valueOptions, type Frame, type Mark, type Slot } from "./types";

/** Tri par sélection, exactly as the course pseudo-code (indices 0..n-1). */
export function selectionSort(input: number[]): Frame[] {
  const r = new Recorder();
  const T: Slot[] = toItems(input);
  const n = T.length;
  const v = (k: number) => T[k]!.v;

  const sortedMarks = (upTo: number) => {
    const m: Partial<Record<number, Mark>> = {};
    for (let k = 0; k < upTo; k++) m[k] = "sorted";
    return m;
  };

  r.push({
    array: T,
    marks: {},
    pointers: [],
    line: null,
    message: `Tableau initial (n = ${n}). À chaque étape, on cherche le plus petit élément de la partie non triée et on le met au début de cette partie.`,
  });

  for (let i = 0; i <= n - 2; i++) {
    let min = i;
    const rest = T.slice(i).map((s) => s!.v);
    const trueMin = Math.min(...rest);
    const q = valueOptions(rest, trueMin);
    r.push({
      array: T,
      marks: { ...sortedMarks(i), [i]: "min" },
      pointers: [
        { name: "i", index: i },
        { name: "min", index: min },
      ],
      line: "min_init",
      message: `Étape ${i + 1} : on cherche le minimum de T[${i}..${n - 1}]. On commence avec min ← i = ${i} (T[${i}] = ${v(i)}).`,
      question: {
        prompt: `Quelle valeur sera le minimum trouvé dans T[${i}..${n - 1}] ?`,
        options: q.options,
        answer: q.answer,
        explain: `Le plus petit élément de la partie non triée [${rest.join(", ")}] est ${trueMin}.`,
      },
    });

    for (let j = i + 1; j <= n - 1; j++) {
      r.stats.comparaisons++;
      const less = v(j) < v(min);
      r.push({
        array: T,
        marks: { ...sortedMarks(i), [min]: "min", [j]: "compare" },
        pointers: [
          { name: "i", index: i },
          { name: "min", index: min },
          { name: "j", index: j },
        ],
        line: "cmp",
        message: `T[${j}] = ${v(j)} < T[min] = ${v(min)} ? ${less ? "Oui." : "Non, min ne change pas."}`,
      });
      if (less) {
        min = j;
        r.push({
          array: T,
          marks: { ...sortedMarks(i), [min]: "min" },
          pointers: [
            { name: "i", index: i },
            { name: "min", index: min },
            { name: "j", index: j },
          ],
          line: "min_set",
          message: `Nouveau minimum : min ← ${j} (T[${j}] = ${v(j)}).`,
        });
      }
    }

    if (min !== i) {
      const a = v(i);
      const b = v(min);
      [T[i], T[min]] = [T[min], T[i]];
      r.stats.echanges++;
      r.stats.affectations += 3;
      r.push({
        array: T,
        marks: { ...sortedMarks(i), [i]: "swap", [min]: "swap" },
        pointers: [
          { name: "i", index: i },
          { name: "min", index: min },
        ],
        line: "swap",
        message: `min ≠ i : on échange ${b} (le minimum) et ${a}. ${b} est maintenant à sa place définitive.`,
        checkpoint: `Étape ${i + 1} : échange entre ${b} (min) et ${a}`,
      });
    } else {
      r.push({
        array: T,
        marks: { ...sortedMarks(i), [i]: "min" },
        pointers: [
          { name: "i", index: i },
          { name: "min", index: min },
        ],
        line: "check",
        message: `min = i : ${v(i)} est déjà à sa place, pas d'échange.`,
        checkpoint: `Étape ${i + 1} : ${v(i)} (min) est à sa place`,
      });
    }
  }

  r.push({
    array: T,
    marks: sortedMarks(n),
    pointers: [],
    line: "done",
    message: `Le tableau est trié. ${r.stats.comparaisons} comparaisons = n(n-1)/2 = ${(n * (n - 1)) / 2}, quel que soit l'ordre de départ.`,
  });
  return r.frames;
}
