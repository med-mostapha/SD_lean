import { describe, expect, it } from "vitest";
import {
  bubbleSort,
  insertionSort,
  mergeSort,
  mergeTree,
  runSort,
  selectionSort,
  values,
  type Frame,
  type SortAlgo,
} from "@/lib/algorithms";

/** Array state at each frame that matches a line of the course slides. */
const checkpoints = (frames: Frame[]) =>
  frames.filter((f) => f.checkpoint).map((f) => ({ label: f.checkpoint, array: values(f.array) }));

const last = (frames: Frame[]) => frames[frames.length - 1];

describe("tri par sélection — exemple du cours [10,12,25,30,2,17,4]", () => {
  const frames = selectionSort([10, 12, 25, 30, 2, 17, 4]);
  it("passe par les mêmes étapes que les diapositives", () => {
    expect(checkpoints(frames)).toEqual([
      { label: "Étape 1 : échange entre 2 (min) et 10", array: [2, 12, 25, 30, 10, 17, 4] },
      { label: "Étape 2 : échange entre 4 (min) et 12", array: [2, 4, 25, 30, 10, 17, 12] },
      { label: "Étape 3 : échange entre 10 (min) et 25", array: [2, 4, 10, 30, 25, 17, 12] },
      { label: "Étape 4 : échange entre 12 (min) et 30", array: [2, 4, 10, 12, 25, 17, 30] },
      { label: "Étape 5 : échange entre 17 (min) et 25", array: [2, 4, 10, 12, 17, 25, 30] },
      { label: "Étape 6 : 25 (min) est à sa place", array: [2, 4, 10, 12, 17, 25, 30] },
    ]);
  });
  it("fait toujours n(n-1)/2 comparaisons", () => {
    expect(last(frames).stats.comparaisons).toBe(21);
    expect(last(selectionSort([1, 2, 3, 4, 5, 6, 7])).stats.comparaisons).toBe(21);
  });
});

describe("tri par insertion — exemple du cours [10,12,5,30,2,17,4]", () => {
  const frames = insertionSort([10, 12, 5, 30, 2, 17, 4]);
  it("passe par les mêmes étapes que les diapositives", () => {
    expect(checkpoints(frames)).toEqual([
      { label: "Étape 1 : insérer 12 à sa place", array: [10, 12, 5, 30, 2, 17, 4] },
      { label: "Étape 2 : insérer 5 à sa place", array: [5, 10, 12, 30, 2, 17, 4] },
      { label: "Étape 3 : insérer 30 à sa place", array: [5, 10, 12, 30, 2, 17, 4] },
      { label: "Étape 4 : insérer 2 à sa place", array: [2, 5, 10, 12, 30, 17, 4] },
      { label: "Étape 5 : insérer 17 à sa place", array: [2, 5, 10, 12, 17, 30, 4] },
      { label: "Étape 6 : insérer 4 à sa place", array: [2, 4, 5, 10, 12, 17, 30] },
    ]);
  });
  it("meilleur cas (déjà trié) : n-1 comparaisons ; pire cas (inversé) : n(n-1)/2", () => {
    expect(last(insertionSort([1, 2, 3, 4, 5])).stats.comparaisons).toBe(4);
    expect(last(insertionSort([5, 4, 3, 2, 1])).stats.comparaisons).toBe(10);
  });
  it("la valeur soulevée n'est jamais perdue (n valeurs à chaque étape)", () => {
    for (const f of frames) {
      const present = f.array.filter(Boolean).length + (f.key ? 1 : 0);
      expect(present).toBe(7);
    }
  });
});

describe("tri à bulles — exemple du cours [12,10,5,30,2,17]", () => {
  it("passe par les mêmes itérations que les diapositives", () => {
    const frames = bubbleSort([12, 10, 5, 30, 2, 17]);
    expect(checkpoints(frames)).toEqual([
      { label: "Itération 1", array: [10, 5, 12, 2, 17, 30] },
      { label: "Itération 2", array: [5, 10, 2, 12, 17, 30] },
      { label: "Itération 3", array: [5, 2, 10, 12, 17, 30] },
      { label: "Itération 4", array: [2, 5, 10, 12, 17, 30] },
      { label: "Itération 5 : aucun changement", array: [2, 5, 10, 12, 17, 30] },
    ]);
  });
  it("suit l'exemple du code de la diapositive 24 [12,10,20,25,0,35]", () => {
    const frames = bubbleSort([12, 10, 20, 25, 0, 35]);
    expect(checkpoints(frames).map((c) => c.array)).toEqual([
      [10, 12, 20, 0, 25, 35],
      [10, 12, 0, 20, 25, 35],
      [10, 0, 12, 20, 25, 35],
      [0, 10, 12, 20, 25, 35],
      [0, 10, 12, 20, 25, 35],
    ]);
  });
  it("la version optimisée s'arrête après une itération sans échange", () => {
    const sorted = bubbleSort([1, 2, 3, 4, 5], { optimized: true });
    expect(last(sorted).stats.comparaisons).toBe(4);
    expect(checkpoints(sorted)).toHaveLength(1);
    expect(last(bubbleSort([1, 2, 3, 4, 5])).stats.comparaisons).toBe(10);
  });
});

describe("tri par fusion — exemple de la diapositive 29 [4,7,3,9,1,2,5]", () => {
  const frames = mergeSort([4, 7, 3, 9, 1, 2, 5]);
  it("suit le pseudo-code mil = (deb+fin)/2 et fusionne dans l'ordre des appels", () => {
    expect(checkpoints(frames).map((c) => c.label)).toEqual([
      "Fusionne : [4, 7]",
      "Fusionne : [3, 9]",
      "Fusionne : [3, 4, 7, 9]",
      "Fusionne : [1, 2]",
      "Fusionne : [1, 2, 5]",
      "Fusionne : [1, 2, 3, 4, 5, 7, 9]",
    ]);
  });
  it("chaque élément est soit dans T soit dans T1 (rien n'est perdu)", () => {
    for (const f of frames) {
      const inT = f.array.filter(Boolean).length;
      const inT1 = f.merge!.t1.filter(Boolean).length;
      expect(inT + inT1).toBe(7);
    }
  });
  it("construit l'arbre des appels", () => {
    expect(mergeTree(7).map((n) => n.key)).toEqual([
      "0-6", "0-3", "0-1", "0-0", "1-1", "2-3", "2-2", "3-3", "4-6", "4-5", "4-4", "5-5", "6-6",
    ]);
  });
});

describe("propriétés communes", () => {
  const algos: SortAlgo[] = ["selection", "insertion", "bulles", "fusion"];
  const inputs = [[], [7], [2, 1], [3, 3, 1, 3], [5, 4, 3, 2, 1], [9, 1, 8, 2, 7, 3, 6, 4, 5, 0, 11, 10]];
  for (const algo of algos) {
    it(`${algo} : trie correctement et garde les mêmes valeurs`, () => {
      for (const input of inputs) {
        const frames = runSort(algo, input);
        expect(values(last(frames).array)).toEqual([...input].sort((a, b) => a - b));
      }
    });
    it(`${algo} : réponses des questions « prédis l'étape » valides`, () => {
      for (const f of runSort(algo, [8, 3, 5, 1, 9, 2])) {
        if (!f.question) continue;
        expect(f.question.answer).toBeGreaterThanOrEqual(0);
        expect(f.question.answer).toBeLessThan(f.question.options.length);
      }
    });
  }
});
