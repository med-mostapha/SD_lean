import { describe, expect, it } from "vitest";
import { runSort } from "@/lib/algorithms";
import { caseArray, countLoop, formatDuration, formatOps, growth, loopTotal } from "@/lib/scenarios/complexite";

const last = <T,>(a: T[]) => a[a.length - 1];
const comparisons = (algo: Parameters<typeof runSort>[0], a: number[], optimized = false) => last(runSort(algo, a, { optimized })).stats.comparaisons;

describe("compter les opérations", () => {
  it("totaux pour n = 5 : n, n², n(n-1)/2", () => {
    expect(last(countLoop("simple", 5)).count).toBe(5);
    expect(last(countLoop("double", 5)).count).toBe(25);
    expect(last(countLoop("triangle", 5)).count).toBe(10);
  });

  it("slide 11 : (n-1) + (n-2) + … + 1 par tour", () => {
    const f = last(countLoop("triangle", 5));
    expect(f.perRow).toEqual([4, 3, 2, 1]);
    expect(f.cells.every(([i, j]) => j > i)).toBe(true);
  });

  it("le total correspond à la formule pour plusieurs n", () => {
    for (const n of [2, 3, 6, 8]) for (const k of ["simple", "double", "triangle"] as const) expect(last(countLoop(k, n)).count).toBe(loopTotal[k](n));
  });

  it("la question de départ a la bonne réponse", () => {
    for (const k of ["simple", "double", "triangle"] as const) {
      const q = countLoop(k, 6)[0].question!;
      expect(q.options[q.answer]).toBe(String(loopTotal[k](6)));
      expect(new Set(q.options).size).toBe(q.options.length);
    }
  });
});

describe("meilleur et pire cas (slides 11, 18, 25)", () => {
  const n = 8;
  it("sélection : toujours n(n-1)/2", () => {
    for (const c of ["trie", "aleatoire", "inverse"] as const) expect(comparisons("selection", caseArray(c, n))).toBe(28);
  });
  it("insertion : n-1 si trié, n(n-1)/2 si inversé", () => {
    expect(comparisons("insertion", caseArray("trie", n))).toBe(7);
    expect(comparisons("insertion", caseArray("inverse", n))).toBe(28);
  });
  it("bulles optimisé : n-1 si trié, n(n-1)/2 si inversé", () => {
    expect(comparisons("bulles", caseArray("trie", n), true)).toBe(7);
    expect(comparisons("bulles", caseArray("inverse", n), true)).toBe(28);
  });
  it("le tableau aléatoire est une permutation stable", () => {
    expect([...caseArray("aleatoire", n)].sort((a, b) => a - b)).toEqual(caseArray("trie", n));
    expect(caseArray("aleatoire", n)).toEqual(caseArray("aleatoire", n));
  });
});

describe("croissance", () => {
  it("ordre des fonctions pour n grand", () => {
    const v = growth.map((g) => g.f(1000));
    expect([...v].sort((a, b) => a - b)).toEqual(v);
  });
  it("durées à 10⁹ opérations par seconde", () => {
    expect(formatDuration(1000)).toBe("1 µs");
    expect(formatDuration(1e12)).toBe("16,7 min");
    expect(formatOps(1000000)).toMatch(/1.000.000/);
  });
});
