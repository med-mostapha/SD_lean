import { describe, expect, it } from "vitest";
import type { MemFrame } from "@/lib/scenarios/memory";
import {
  adressesScenario,
  dynamiqueScenario,
  pointeurScenario,
  referenceScenario,
  swapPointeurScenario,
  swapReferenceScenario,
  swapValeurScenario,
  tableauDynamiqueScenario,
} from "@/lib/scenarios/pointers";
import { annuleScenario, arithmetiqueScenario, matriceScenario, parcoursScenario } from "@/lib/scenarios/arrays";
import { CAPACITE, costOf, initialArrayState, runArrayOp, validateOp } from "@/lib/scenarios/arrayOps";

const last = <T,>(a: T[]) => a[a.length - 1];
const val = (f: MemFrame, id: string) => f.cells.find((c) => c.id === id)?.value;

describe("pointeurs (slides 4–15)", () => {
  it("&var donne l'adresse 66844 (slide 4)", () => {
    const s = adressesScenario();
    expect(last(s.frames).output).toEqual(["12", "66844"]);
  });

  it("*p = 5 modifie x (slides 5–9)", () => {
    const s = pointeurScenario();
    const afterAssign = s.frames.find((f) => f.line === 2)!;
    expect(afterAssign.arrows).toEqual([{ from: "p", to: "x", dangling: false }]);
    expect(val(afterAssign, "p")).toBe("1004");
    const afterDeref = s.frames.find((f) => f.line === 3)!;
    expect(val(afterDeref, "x")).toBe("5");
    expect(afterDeref.cells.find((c) => c.id === "x")!.state).toBe("changed");
    expect(last(s.frames).output).toEqual(["5"]);
  });

  it("p non initialisé est marqué comme valeur indéterminée", () => {
    const f = pointeurScenario().frames.find((f) => f.line === 0)!;
    expect(f.cells[0]).toMatchObject({ id: "p", value: "?", state: "garbage" });
  });

  it("une référence partage la case de la variable (slide 11)", () => {
    const s = referenceScenario();
    const f = last(s.frames);
    expect(f.cells.find((c) => c.id === "n")!.aliases).toEqual(["r"]);
    expect(val(f, "n")).toBe("5");
    expect(f.output).toEqual(["20"]);
  });

  it("swap : par valeur ne marche pas, par référence et par pointeurs oui (slides 13–15)", () => {
    for (const [make, out] of [
      [swapValeurScenario, "3 7"],
      [swapReferenceScenario, "7 3"],
      [swapPointeurScenario, "7 3"],
    ] as const) {
      const s = make();
      const f = last(s.frames);
      expect(f.output).toEqual([out]);
      // Les variables de la fonction ont disparu à la fin.
      expect(f.cells.map((c) => c.id).sort()).toEqual(["x", "y"]);
      // Chaque scénario pose une question dont la réponse est la sortie réelle.
      const q = s.frames.find((fr) => fr.question)!.question!;
      expect(q.options[q.answer]).toBe(out);
    }
  });

  it("swap par pointeurs : a et b pointent vers x et y", () => {
    const f = swapPointeurScenario().frames.find((f) => f.line === 8)!;
    expect(f.arrows.map((a) => `${a.from}->${a.to}`)).toEqual(["a->x", "b->y"]);
  });
});

describe("variables dynamiques (slides 19–21)", () => {
  it("delete rend le pointeur pendant, puis new le rend utilisable", () => {
    const s = dynamiqueScenario();
    const afterDelete = s.frames.find((f) => f.line === 3)!;
    expect(afterDelete.cells.find((c) => c.id === "h1")!.state).toBe("freed");
    expect(afterDelete.arrows[0]).toMatchObject({ from: "p", to: "h1", dangling: true });
    const f = last(s.frames);
    expect(f.arrows).toEqual([{ from: "p", to: "h2", dangling: false }]);
  });

  it("new int[n] crée n cases consécutives", () => {
    const s = tableauDynamiqueScenario();
    const f = s.frames.find((f) => f.line === 2)!;
    const heap = f.cells.filter((c) => c.region.startsWith("Tas"));
    expect(heap.map((c) => c.addr)).toEqual([5000, 5004, 5008, 5012]);
    expect(last(s.frames).cells.filter((c) => c.state === "freed")).toHaveLength(4);
  });
});

describe("pointeurs et tableaux (slides 17–18, 27–28)", () => {
  it("p + 2 = 1008 et les affichages 10, 30, 40", () => {
    const s = arithmetiqueScenario();
    expect(s.frames[0].values).toEqual([10, 20, 30, 40]);
    expect(s.frames.find((f) => f.expr?.text === "p + 2")!.expr!.value).toBe("1008");
    expect(last(s.frames).output).toEqual(["10", "30", "40"]);
    expect(last(s.frames).values).toEqual([10, 99, 30, 40]);
  });

  it("le parcours par pointeur fait la somme 100 et s'arrête à T + 4", () => {
    const s = parcoursScenario();
    expect(last(s.frames).output).toEqual(["100"]);
    expect(s.frames.some((f) => f.pointers.some((p) => p.name === "p" && p.index === 4))).toBe(true);
  });

  it("annule(T, 4) met toutes les cases de T à 0 sans recopie", () => {
    const s = annuleScenario();
    expect(s.frames[0].values).toEqual([7, 3, 9, 5]);
    expect(last(s.frames).values).toEqual([0, 0, 0, 0]);
    expect(last(s.frames).vars.map((v) => v.name)).toEqual(["T"]);
  });

  it("int **T : allocation en deux temps puis libération (slides 22–23)", () => {
    const { frames } = matriceScenario();
    expect(frames[1].ptrArray).toBe("allocated");
    expect(frames[1].rowState.every((r) => r === "none")).toBe(true);
    const full = frames.find((f) => f.line === 4)!;
    expect(full.rowState.every((r) => r === "allocated")).toBe(true);
    expect(full.values[2][1]).toBe(7);
    const end = last(frames);
    expect(end.ptrArray).toBe("freed");
    expect(end.rowState.every((r) => r === "freed")).toBe(true);
  });
});

describe("tableau partiellement rempli (slides 29–33)", () => {
  const vals = (slots: ({ v: number } | null)[]) => slots.filter(Boolean).map((s) => s!.v);

  it("état initial : capacité 10, taille 4, [12 | 7 | 5 | 9] (slide 30)", () => {
    const st = initialArrayState();
    expect(st.slots).toHaveLength(CAPACITE);
    expect(st.taille).toBe(4);
    expect(vals(st.slots)).toEqual([12, 7, 5, 9]);
  });

  it("ajout à la fin de 15 : aucun décalage, Θ(1) (slide 31)", () => {
    const { frames, state } = runArrayOp(initialArrayState(), { kind: "insert", index: 4, value: 15 });
    expect(vals(state.slots)).toEqual([12, 7, 5, 9, 15]);
    expect(state.taille).toBe(5);
    expect(last(frames).stats.affectations).toBe(0);
    expect(costOf({ kind: "insert", index: 4, value: 15 }, 4)).toBe("Θ(1)");
  });

  it("insertion au début : taille décalages, Θ(taille)", () => {
    const { frames, state } = runArrayOp(initialArrayState(), { kind: "insert", index: 0, value: 1 });
    expect(vals(state.slots)).toEqual([1, 12, 7, 5, 9]);
    expect(last(frames).stats.affectations).toBe(4);
    expect(costOf({ kind: "insert", index: 0, value: 1 }, 4)).toBe("Θ(taille)");
  });

  it("suppression en position i : taille − i − 1 décalages", () => {
    const { frames, state } = runArrayOp(initialArrayState(), { kind: "delete", index: 1 });
    expect(vals(state.slots)).toEqual([12, 5, 9]);
    expect(state.slots[3]).toBeNull();
    expect(state.taille).toBe(3);
    expect(last(frames).stats.affectations).toBe(2);
    expect(costOf({ kind: "delete", index: 1 }, 4)).toBe("Θ(taille − i)");
  });

  it("refuse une insertion dans un tableau plein ou hors limites", () => {
    let st = initialArrayState();
    for (let k = 0; k < CAPACITE - 4; k++) st = runArrayOp(st, { kind: "insert", index: st.taille, value: k }).state;
    expect(st.taille).toBe(CAPACITE);
    expect(validateOp(st, { kind: "insert", index: 0, value: 1 })).toMatch(/plein/);
    expect(validateOp(initialArrayState(), { kind: "delete", index: 4 })).toMatch(/taille − 1/);
    expect(validateOp(initialArrayState(), { kind: "insert", index: 5, value: 1 })).toMatch(/entre 0 et taille/);
  });
});

describe("questions", () => {
  it("chaque question a une réponse valide", () => {
    const all = [
      ...[adressesScenario, pointeurScenario, referenceScenario, swapValeurScenario, swapReferenceScenario, swapPointeurScenario, dynamiqueScenario, tableauDynamiqueScenario].flatMap((m) => m().frames),
      ...[arithmetiqueScenario, parcoursScenario, annuleScenario].flatMap((m) => m().frames),
      ...matriceScenario().frames,
    ];
    for (const f of all) {
      if (!f.question) continue;
      expect(f.question.answer).toBeGreaterThanOrEqual(0);
      expect(f.question.answer).toBeLessThan(f.question.options.length);
    }
  });
});
