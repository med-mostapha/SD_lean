import { describe, expect, it } from "vitest";
import { chapters } from "@/content/chapters";
import { bank } from "@/content/quiz/bank";
import { runSort, type SortAlgo } from "@/lib/algorithms";
import { addressQuestion, loopCountQuestion, nextStateQuestion, rngOf, scrambled, shiftQuestion, sortComparisonsQuestion, sortStates, stackQuestion } from "@/lib/quiz/generate";
import { chapterSession, examSession } from "@/lib/quiz/session";
import { isComplete, isCorrect, type QuizQuestion } from "@/lib/quiz/types";
import { loopTotal, countLoop } from "@/lib/scenarios/complexite";
import { initialArrayState, runArrayOp, type ArrayState } from "@/lib/scenarios/arrayOps";
import { updateMissed } from "@/lib/quiz-progress";

const all = Object.values(bank).flat();
const last = <T,>(a: T[]) => a[a.length - 1];

/** Every structural rule a question must follow. */
function checkQuestion(q: QuizQuestion) {
  expect(q.q.length).toBeGreaterThan(5);
  expect(q.explain.length).toBeGreaterThan(5);
  switch (q.kind) {
    case "qcm":
      expect(new Set(q.options).size).toBe(q.options.length);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(q.options.length);
      break;
    case "output":
    case "array": {
      const keys = q.options.map((o) => o.join("|"));
      expect(new Set(keys).size).toBe(keys.length);
      expect(q.options.length).toBeGreaterThanOrEqual(3);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(q.options.length);
      break;
    }
    case "order":
      expect(q.steps.length).toBeGreaterThanOrEqual(3);
      expect(new Set(q.steps).size).toBe(q.steps.length);
      // The listed order is always a right answer.
      expect(isCorrect(q, q.steps.map((_, k) => k))).toBe(true);
      break;
    case "number":
      expect(Number.isInteger(q.answer)).toBe(true);
  }
}

describe("banque de questions", () => {
  it("chaque chapitre a des questions, les id sont uniques", () => {
    for (const c of chapters) expect(bank[c.slug].length).toBeGreaterThanOrEqual(20);
    expect(new Set(all.map((q) => q.id)).size).toBe(all.length);
    expect(all.filter((q) => q.kind === "qcm").length).toBeGreaterThanOrEqual(80);
  });
  it("toutes les questions sont valides", () => {
    all.forEach(checkQuestion);
  });
  it("chaque chapitre a au moins 3 questions interactives", () => {
    for (const c of chapters) expect(bank[c.slug].filter((q) => q.kind !== "qcm").length).toBeGreaterThanOrEqual(3);
  });
});

describe("correction", () => {
  it("ordre : juste seulement si toutes les contraintes sont respectées", () => {
    const strict = all.find((q) => q.id === "pointeurs:x:ordre-matrice")!;
    expect(isCorrect(strict, [0, 1, 2, 3, 4])).toBe(true);
    expect(isCorrect(strict, [0, 1, 2, 4, 3])).toBe(false);
    expect(isCorrect(strict, [0, 1, 2, 3])).toBe(false);
    const cons = all.find((q) => q.id === "listes-piles:x:ordre-cons")!;
    expect(isCorrect(cons, [0, 2, 1, 3])).toBe(true); // val after suiv: allowed
    expect(isCorrect(cons, [0, 1, 3, 2])).toBe(false); // L = Q before Q->suiv = L: old list lost
    const ldc = all.find((q) => q.id === "listes-piles:x:ordre-ldc")!;
    expect(isCorrect(ldc, [3, 0, 1, 2])).toBe(false);
    expect(isCorrect(ldc, [2, 1, 0, 3])).toBe(true);
  });
  it("nombre : accepte les espaces, refuse le vide", () => {
    const q = sortComparisonsQuestion(rngOf(3), "selection");
    expect(isCorrect(q, ` ${q.answer} `)).toBe(true);
    expect(isCorrect(q, String(q.answer + 1))).toBe(false);
    expect(isComplete(q, "")).toBe(false);
  });
});

describe("questions générées", () => {
  it("état suivant : la bonne réponse est l'état réel, les distracteurs sont différents", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const algo = (["selection", "insertion", "bulles", "fusion"] as SortAlgo[])[seed % 4];
      const q = nextStateQuestion(rngOf(seed), algo);
      checkQuestion(q);
      expect(q.options).toHaveLength(4);
      const states = sortStates(algo, q.id.split(":")[4].split(",").map(Number));
      const k = Number(last(q.id.split(":")));
      expect(q.before).toEqual(states[k]);
      expect(q.options[q.answer]).toEqual(states[k + 1]);
      q.options.forEach((o, i) => i !== q.answer && expect(o).not.toEqual(states[k + 1]));
    }
  });
  it("état suivant sur l'exemple du cours (sélection, étape 2)", () => {
    const states = sortStates("selection", [10, 12, 25, 30, 2, 17, 4]);
    expect(states[2]).toEqual([2, 4, 25, 30, 10, 17, 12]);
  });
  it("comptages = moteur des leçons", () => {
    for (let seed = 1; seed <= 40; seed++) {
      const q = loopCountQuestion(rngOf(seed));
      const [, , , kind, n] = q.id.split(":");
      expect(q.answer).toBe(loopTotal[kind as keyof typeof loopTotal](Number(n)));
      expect(last(countLoop(kind as keyof typeof loopTotal, Number(n))).count).toBe(q.answer);
      const c = sortComparisonsQuestion(rngOf(seed));
      const [, , , algo, size] = c.id.split(":");
      const arr = Array.from({ length: Number(size) }, (_, i) => (i * 7) % 11);
      expect(last(runSort(algo as SortAlgo, arr)).stats.comparaisons).toBe(c.answer);
    }
  });
  it("décalages = nombre de décalages de l'animation taille / capacité", () => {
    for (let seed = 1; seed <= 40; seed++) {
      const q = shiftQuestion(rngOf(seed));
      const [, , , op, t, i] = q.id.split(":");
      const taille = Number(t);
      const base = initialArrayState();
      const state: ArrayState = { ...base, slots: base.slots.map((_, k) => (k < taille ? { id: k, v: k + 1 } : null)), taille, nextId: taille };
      const { frames } = runArrayOp(state, op === "ins" ? { kind: "insert", index: Number(i), value: 99 } : { kind: "delete", index: Number(i) });
      const shifts = frames.filter((f) => f.line === "shift").length;
      expect(shifts).toBe(q.answer);
    }
  });
  it("adresses et piles", () => {
    for (let seed = 1; seed <= 40; seed++) {
      const a = addressQuestion(rngOf(seed));
      const [, , , d, i] = a.id.split(":");
      expect(a.answer).toBe(Number(d) + 4 * Number(i));
      const s = stackQuestion(rngOf(seed));
      const ops = s.code!.split("\n").slice(1);
      const pile: number[] = [];
      for (const op of ops) {
        if (op.startsWith("dépiler")) pile.pop();
        else pile.push(Number(op.match(/, (\d+)\)/)![1]));
      }
      expect(s.answer === pile[pile.length - 1] || s.answer === pile.length).toBe(true);
      expect(pile.length).toBeGreaterThan(0);
    }
  });
  it("l'ordre mélangé n'est jamais déjà le bon", () => {
    for (let seed = 1; seed <= 100; seed++) {
      const p = scrambled(rngOf(seed), 4);
      expect(p.every((v, k) => v === k)).toBe(false);
      expect([...p].sort()).toEqual([0, 1, 2, 3]);
    }
  });
});

describe("sessions", () => {
  it("même graine → même partie ; 10 questions distinctes du bon chapitre", () => {
    for (const c of chapters) {
      const a = chapterSession(42, c.slug);
      expect(a.map((q) => q.id)).toEqual(chapterSession(42, c.slug).map((q) => q.id));
      expect(a).toHaveLength(10);
      expect(new Set(a.map((q) => q.id)).size).toBe(10);
      expect(a.every((q) => q.chapter === c.slug)).toBe(true);
      expect(a.some((q) => q.kind !== "qcm")).toBe(true);
    }
  });
  it("examen : la bonne taille, partagé entre les chapitres", () => {
    const e = examSession(7, ["complexite", "tris", "pointeurs"], 20);
    expect(e).toHaveLength(20);
    const per = ["complexite", "tris", "pointeurs"].map((s) => e.filter((q) => q.chapter === s).length);
    expect(Math.max(...per) - Math.min(...per)).toBeLessThanOrEqual(1);
    expect(examSession(7, ["listes-piles"], 10)).toHaveLength(10);
  });
});

describe("mes erreurs", () => {
  it("les erreurs entrent en tête, les réussites sortent", () => {
    const [a, b, c] = bank.tris;
    let m = updateMissed([], [
      { q: a, answer: 9, right: false },
      { q: b, answer: 9, right: false },
      { q: c, answer: undefined, right: false },
    ]);
    expect(m.map((q) => q.id)).toEqual([a.id, b.id]);
    m = updateMissed(m, [{ q: a, answer: a.kind === "qcm" ? a.answer : 0, right: true }]);
    expect(m.map((q) => q.id)).toEqual([b.id]);
  });
});
