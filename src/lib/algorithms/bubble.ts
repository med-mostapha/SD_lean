import { Recorder, toItems, valueOptions, type Frame, type Mark, type Slot, type SortOptions } from "./types";

/**
 * Tri à bulles, as the course code (triBulle): pass i compares T[j] and T[j+1] for j = 0..n-i-2.
 * With `optimized`, it stops after a pass without any swap (the course's "version optimisée").
 */
export function bubbleSort(input: number[], opts: SortOptions = {}): Frame[] {
  const r = new Recorder();
  const T: Slot[] = toItems(input);
  const n = T.length;
  const v = (k: number) => T[k]!.v;

  const sortedFrom = (from: number) => {
    const m: Partial<Record<number, Mark>> = {};
    for (let k = from; k < n; k++) m[k] = "sorted";
    return m;
  };

  r.push({
    array: T,
    marks: {},
    pointers: [],
    line: null,
    message: `Tableau initial (n = ${n}). On compare les éléments voisins deux à deux et on les permute s'ils ne sont pas dans l'ordre : le plus grand « remonte » à la fin comme une bulle.`,
  });

  let stoppedEarly = false;
  for (let i = 0; i <= n - 2; i++) {
    let echange = false;
    const end = n - i - 1; // last index of the unsorted part
    const part = T.slice(0, end + 1).map((s) => s!.v);
    const q = valueOptions(part, Math.max(...part));

    for (let j = 0; j <= n - i - 2; j++) {
      r.stats.comparaisons++;
      const a = v(j);
      const b = v(j + 1);
      const swap = a > b;
      r.push({
        array: T,
        marks: { ...sortedFrom(end + 1), [j]: "compare", [j + 1]: "compare" },
        pointers: [
          { name: "i", index: i },
          { name: "j", index: j },
        ],
        line: "cmp",
        message: `Itération ${i + 1} : T[${j}] = ${a} > T[${j + 1}] = ${b} ? ${swap ? "Oui : on les permute." : "Non : ils restent."}`,
        ...(j === 0
          ? {
              question: {
                prompt: `Quelle valeur sera à l'indice ${end} à la fin de l'itération ${i + 1} ?`,
                options: q.options,
                answer: q.answer,
                explain: `Le plus grand élément de T[0..${end}] remonte jusqu'à la fin de la partie non triée : c'est ${Math.max(...part)}.`,
              },
            }
          : {}),
      });
      if (swap) {
        [T[j], T[j + 1]] = [T[j + 1], T[j]];
        echange = true;
        r.stats.echanges++;
        r.stats.affectations += 3;
        r.push({
          array: T,
          marks: { ...sortedFrom(end + 1), [j]: "swap", [j + 1]: "swap" },
          pointers: [
            { name: "i", index: i },
            { name: "j", index: j },
          ],
          line: "swap",
          message: `échanger(T[${j}], T[${j + 1}]) : ${b} et ${a} sont permutés.`,
        });
      }
    }

    const noSwap = !echange;
    const last = i === n - 2;
    r.push({
      array: T,
      marks: sortedFrom(end),
      pointers: [{ name: "i", index: i }],
      line: noSwap && opts.optimized ? "stop" : "loop_i",
      message: noSwap
        ? `Fin de l'itération ${i + 1} : aucun changement → le tableau est trié${opts.optimized ? ", on arrête l'algorithme." : "."}`
        : `Fin de l'itération ${i + 1} : ${v(end)} est à sa position définitive.${last ? "" : ` On recommence en s'arrêtant à l'indice ${end - 1}.`}`,
      checkpoint: `Itération ${i + 1}${noSwap ? " : aucun changement" : ""}`,
    });

    if (noSwap && opts.optimized) {
      stoppedEarly = true;
      break;
    }
  }

  r.push({
    array: T,
    marks: sortedFrom(0),
    pointers: [],
    line: "done",
    message: stoppedEarly
      ? `Le tableau est trié. La version optimisée s'est arrêtée dès qu'une itération n'a fait aucun échange : ${r.stats.comparaisons} comparaisons au lieu de ${(n * (n - 1)) / 2}.`
      : `Le tableau est trié : ${r.stats.comparaisons} comparaisons et ${r.stats.echanges} échanges.`,
  });
  return r.frames;
}
