import { Recorder, toItems, type Frame, type Item, type Mark, type Slot } from "./types";

/** Tri par insertion, as the course pseudo-code: the value is lifted, bigger elements shift right. */
export function insertionSort(input: number[]): Frame[] {
  const r = new Recorder();
  const T: Slot[] = toItems(input);
  const n = T.length;

  const partMarks = (upTo: number, hole?: number) => {
    const m: Partial<Record<number, Mark>> = {};
    for (let k = 0; k < upTo; k++) if (k !== hole) m[k] = "part";
    return m;
  };

  r.push({
    array: T,
    marks: n > 0 ? { 0: "part" } : {},
    pointers: [],
    line: null,
    message: `Tableau initial (n = ${n}). La partie triée de départ est le premier élément ; on insère ensuite chaque élément suivant à sa place, comme un joueur de cartes.`,
  });

  for (let i = 1; i <= n - 1; i++) {
    const valeur = T[i] as Item;
    T[i] = null;
    r.stats.affectations++; // valeur ← tab[i]
    let j = i - 1;

    // final position, for the "predict" question
    let pos = i;
    while (pos > 0 && (T[pos - 1]?.v ?? -Infinity) > valeur.v) pos--;

    r.push({
      array: T,
      marks: partMarks(i),
      pointers: [
        { name: "i", index: i },
        { name: "j", index: j },
      ],
      key: { item: valeur, index: i },
      line: "take",
      message: `Étape ${i} : valeur ← tab[${i}] = ${valeur.v}, j ← ${j}. Les ${i} premiers éléments sont déjà triés entre eux.`,
      question: {
        prompt: `À quel indice ${valeur.v} va-t-il être inséré ?`,
        options: Array.from({ length: i + 1 }, (_, k) => String(k)),
        answer: pos,
        explain: `${valeur.v} va juste après le dernier élément de la partie triée qui est ≤ ${valeur.v} : indice ${pos}.`,
      },
    });

    while (j >= 0) {
      const tj = T[j] as Item;
      r.stats.comparaisons++;
      const bigger = tj.v > valeur.v;
      r.push({
        array: T,
        marks: { ...partMarks(i, j + 1), [j]: "compare" },
        pointers: [
          { name: "i", index: i },
          { name: "j", index: j },
        ],
        key: { item: valeur, index: j + 1 },
        line: "cmp",
        message: `j = ${j} ≥ 0 et tab[${j}] = ${tj.v} > ${valeur.v} ? ${bigger ? "Oui : on décale." : "Non : on s'arrête."}`,
      });
      if (!bigger) break;
      T[j + 1] = tj;
      T[j] = null;
      r.stats.affectations++; // tab[j+1] ← tab[j]
      r.push({
        array: T,
        marks: { ...partMarks(i + 1, j), [j + 1]: "swap" },
        pointers: [
          { name: "i", index: i },
          { name: "j", index: j - 1 },
        ],
        key: { item: valeur, index: j },
        line: "shift",
        message: `tab[${j + 1}] ← tab[${j}] : ${tj.v} est décalé d'une case vers la droite, puis j ← ${j - 1}.`,
      });
      j--;
    }

    if (j < 0) {
      r.push({
        array: T,
        marks: partMarks(i + 1, 0),
        pointers: [
          { name: "i", index: i },
          { name: "j", index: -1 },
        ],
        key: { item: valeur, index: 0 },
        line: "cmp",
        message: `j = -1 : on est au début du tableau, la boucle s'arrête.`,
      });
    }

    T[j + 1] = valeur;
    r.stats.affectations++;
    r.push({
      array: T,
      marks: { ...partMarks(i + 1), [j + 1]: "min" },
      pointers: [{ name: "i", index: i }],
      line: "insert",
      message: `tab[${j + 1}] ← valeur : ${valeur.v} est inséré à l'indice ${j + 1}. Les ${i + 1} premiers éléments sont triés.`,
      checkpoint: `Étape ${i} : insérer ${valeur.v} à sa place`,
    });
  }

  const all: Partial<Record<number, Mark>> = {};
  for (let k = 0; k < n; k++) all[k] = "sorted";
  r.push({
    array: T,
    marks: all,
    pointers: [],
    line: "done",
    message: `Le tableau est trié : ${r.stats.comparaisons} comparaisons. Sur un tableau déjà trié, il n'en faudrait que n-1 = ${Math.max(n - 1, 0)}.`,
  });
  return r.frames;
}
