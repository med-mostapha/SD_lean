import { describe, expect, it } from "vitest";
import { applyListOp, ax, consScenario, depilerScenario, empilerScenario, listOps, parcoursScenario, type ListFrame } from "@/lib/scenarios/linkedList";
import { callStackScenario, lifoScenario, pileExempleScenario, stackOp } from "@/lib/scenarios/stack";

const last = <T,>(a: T[]) => a[a.length - 1];

/** Values read by following the links from a pointer. */
function walk(f: ListFrame, from: string) {
  const start = f.ptrs.find((p) => p.name === from)?.to;
  const out: number[] = [];
  let id = start ?? null;
  while (id) {
    const n = f.nodes.find((x) => x.id === id)!;
    out.push(n.val!);
    id = n.next ?? null;
  }
  return out;
}

function chainIsDisplayOrder(f: ListFrame) {
  f.nodes.forEach((n, k) => {
    if (n.next) expect(f.nodes[k + 1]?.id).toBe(n.next);
  });
}

describe("listes chaînées (slides 35, 38–39)", () => {
  it("cons depuis ListeVide donne L = [10, 20, 30, 40] aux adresses du slide 35", () => {
    const f = last(consScenario().frames);
    expect(walk(f, "L")).toEqual([10, 20, 30, 40]);
    expect(f.nodes.map((n) => n.addr)).toEqual([1000, 2000, 3000, 4000]);
    expect(last(f.nodes).next).toBeNull();
  });

  it("chaque lien pointe vers le nœud affiché juste après", () => {
    for (const s of [consScenario(), parcoursScenario(), empilerScenario(), depilerScenario()]) s.frames.forEach(chainIsDisplayOrder);
  });

  it("le parcours affiche 10 20 30 40 et finit avec P = NULL", () => {
    const f = last(parcoursScenario().frames);
    expect(f.output).toEqual(["10 20 30 40"]);
    expect(f.ptrs.find((p) => p.name === "P")?.to).toBeNull();
  });

  it("opérations sur L = [10, 20, 30] (slide 39)", () => {
    expect(listOps).toHaveLength(7);
    expect(applyListOp("contenu").value).toBe("10");
    expect(applyListOp("premier").value).toBe("10");
    expect(applyListOp("cons").value).toBe("[5, 10, 20, 30]");
    expect(applyListOp("fin").value).toBe("[20, 30]");
    expect(applyListOp("tete").value).toMatch(/^1000 .*10/);
    expect(applyListOp("succ").value).toMatch(/^2000 .*20/);
    expect(applyListOp("listeVide").nodes).toEqual([]);
  });

  it("questions : la bonne réponse existe", () => {
    for (const s of [consScenario(), parcoursScenario(), empilerScenario(), depilerScenario(), lifoScenario(), pileExempleScenario(), callStackScenario()])
      for (const f of s.frames) if (f.question) expect(f.question.options[f.question.answer]).toBeDefined();
  });
});

describe("axiomes (slides 40–43)", () => {
  it("axiome 1 : tête, fin et premier de la liste vide ne sont pas définis", () => {
    expect(() => ax.tete([])).toThrow();
    expect(() => ax.fin([])).toThrow();
    expect(() => ax.premier([])).toThrow();
  });
  it("axiome 2 : premier(cons([3, 5, 8], 2)) = 2", () => expect(ax.premier(ax.cons([3, 5, 8], 2))).toBe(2));
  it("axiome 3 : premier([4, 9, 1]) = contenu(tête(L)) = 4", () => {
    const L = [4, 9, 1];
    expect(ax.premier(L)).toBe(ax.contenu(L, ax.tete(L)));
    expect(ax.premier(L)).toBe(4);
  });
  it("axiome 4 : fin(cons([10, 20, 30], 5)) = L", () => expect(ax.fin(ax.cons([10, 20, 30], 5))).toEqual([10, 20, 30]));
  it("axiome 5 : succ(tête([7, 9, 11])) = tête(fin(L)) = nœud 9", () => {
    const L = [7, 9, 11];
    const succTete = L[ax.tete(L) + 1];
    const teteFin = ax.contenu(ax.fin(L), ax.tete(ax.fin(L)));
    expect(succTete).toBe(9);
    expect(teteFin).toBe(9);
  });
});

describe("piles (slides 50–53, 58–60)", () => {
  it("slide 50 : push 10, 5, 7 puis pop retire 7", () => {
    const f = last(lifoScenario().frames);
    expect(f.popped?.label).toBe("7");
    expect(f.items.map((i) => i.label)).toEqual(["10", "5"]);
  });
  it("slides 52–53 : affiche 17, 100, VRAI et finit vide", () => {
    const fr = pileExempleScenario().frames;
    expect(last(fr).output).toEqual(["17", "100", "VRAI"]);
    expect(last(fr).items).toEqual([]);
    expect(fr[2].items.map((i) => i.label)).toEqual(["100", "17"]);
  });
  it("slide 51 : f(3) → f(0) puis on remonte dans l'ordre inverse", () => {
    const fr = callStackScenario(3).frames;
    expect(Math.max(...fr.map((f) => f.items.length))).toBe(4);
    expect(fr.filter((f) => f.popped).map((f) => f.popped!.label)).toEqual(["f(0)", "f(1)", "f(2)", "f(3)"]);
    expect(last(fr).output).toEqual(["fin de f(1)", "fin de f(2)", "fin de f(3)"]);
  });
  it("slides 58–60 : p → [30] → [20] → [10 | NULL]", () => {
    const fr = empilerScenario().frames;
    const f = last(fr);
    expect(walk(f, "p")).toEqual([30, 20, 10]);
    expect(f.link).toBe("prec");
    // after the first push: p → [10 | NULL]
    const first = fr.find((x) => x.line === 6)!;
    expect(walk(first, "p")).toEqual([10]);
  });
  it("dépiler retire 30 et le sommet devient 20", () => {
    const f = last(depilerScenario().frames);
    expect(f.output).toEqual(["30"]);
    expect(walk(f, "p")).toEqual([20, 10]);
  });
  it("opérations libres sur une pile", () => {
    let r = stackOp([], { op: "estVide" });
    expect(r.value).toBe("VRAI");
    r = stackOp([1, 2], { op: "depiler" });
    expect(r.stack).toEqual([1]);
    expect(r.value).toBe("2");
    expect(stackOp([], { op: "depiler" }).error).toBe(true);
    expect(stackOp([4], { op: "sommet" }).stack).toEqual([4]);
  });
});
