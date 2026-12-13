import { describe, expect, it } from "vitest";
import { countLoop, loopTotal } from "@/lib/scenarios/complexite";
import { cc24Ex2Output, cc24Ex2Scenario, cc25Ex1Output, cc25Ex1Scenario } from "@/lib/scenarios/annales/structs";
import { ldcCases, ldcFixedScenario, ldcOfficialScenario, walkPrecFromEnd, walkSuiv } from "@/lib/scenarios/annales/ldc";
import { pileGenreScenario } from "@/lib/scenarios/annales/pileGenre";
import { compter, figureCC25, fromValues, inserer, listeVide, ordre, supprimer, type CListe } from "@/lib/scenarios/annales/ldcCirculaire";
import { butMarque, caseOf, horsJeu, seDeplacer, sifflerUnBut, type Joueur, type Match } from "@/lib/scenarios/annales/football";

const last = <T,>(a: T[]) => a[a.length - 1];

describe("boucle j ≤ i (CC-24 ex 1, CC-25 ex 2)", () => {
  it("fonc(5) affiche 15 lignes, de 1,1 à 5,5", () => {
    const out = last(countLoop("inclusif", 5)).output!;
    expect(out).toHaveLength(15);
    expect(out.slice(0, 3)).toEqual(["1,1", "2,1", "2,2"]);
    expect(last(out)).toBe("5,5");
  });
  it("n(n+1)/2 pour plusieurs n", () => {
    for (const n of [1, 2, 4, 7]) expect(last(countLoop("inclusif", n)).count).toBe(loopTotal.inclusif(n));
    expect(loopTotal.inclusif(5)).toBe(15);
  });
});

describe("qu'affiche (vérifié avec g++)", () => {
  it("CC-24 ex 2 : e_tab garde les copies", () => {
    expect(last(cc24Ex2Scenario().frames).output).toEqual(cc24Ex2Output);
    expect(cc24Ex2Output[1]).toBe("[Ahmed,Fatma,0]");
  });
  it("CC-25 ex 1", () => {
    expect(last(cc25Ex1Scenario().frames).output).toEqual(cc25Ex1Output);
    expect(cc25Ex1Output[1]).toBe("5 12");
  });
});

describe("insertion dans une LDC triée (CC-24 ex 3c)", () => {
  it("version corrigée : triée dans les deux sens, dans les 4 cas", () => {
    for (const c of ldcCases) {
      const r = ldcFixedScenario(c.id);
      const expected = [...c.values, c.e].sort((a, b) => a - b);
      expect(r.fwd).toEqual(expected);
      expect(r.back).toEqual([...expected].reverse());
      expect(r.ok).toBe(true);
    }
  });
  it("corrigé officiel : l'élément est perdu sauf pour l'insertion à la fin", () => {
    expect(ldcOfficialScenario("vide").fwd).toEqual([]);
    expect(ldcOfficialScenario("debut").fwd).toEqual([10, 20, 30]);
    expect(ldcOfficialScenario("milieu").fwd).toEqual([10, 20, 30]);
    expect(ldcOfficialScenario("fin").fwd).toEqual([10, 20, 30, 40]);
  });
  it("les parcours s'arrêtent même si la liste est cassée", () => {
    const f = last(ldcOfficialScenario("milieu").frames);
    expect(walkPrecFromEnd(f.nodes, f.ptrs.find((p) => p.name === "L (main)")?.to)).toContain(25);
    expect(walkSuiv([], null)).toEqual([]);
  });
});

describe("pile par genre (CC-24 ex 4)", () => {
  it("P2 : les garçons dans l'ordre de P1, P1 : les filles dans l'ordre", () => {
    const r = pileGenreScenario();
    expect(r.p2).toEqual(["Ahmed", "Sidi", "Cheikh"]);
    expect(r.p1).toEqual(["Fatma", "Mariem"]);
    const f = last(r.frames);
    expect(f.stacks.find((s) => s.name === "P3")!.items).toEqual([]);
  });
});

/** Checks every invariant of the circular list. */
function check(L: CListe, values: number[]) {
  const o = ordre(L);
  const sorted = [...values].sort((a, b) => a - b);
  expect(o.map((x) => x.val)).toEqual(sorted);
  const n = values.length;
  if (n === 0) {
    expect(L.tete).toBeNull();
    expect(L.mil).toBeNull();
    return;
  }
  o.forEach((x, k) => {
    expect(x.suiv).toBe(o[(k + 1) % n].id);
    expect(x.prec).toBe(o[(k - 1 + n) % n].id);
  });
  expect(L.mil).toBe(o[Math.floor((n - 1) / 2)].id);
  expect(L.parite).toBe(n % 2 === 0 ? 1 : 0);
  expect(compter(L).n).toBe(n);
}

describe("liste circulaire triée avec Mil et parité (CC-25 ex 3)", () => {
  it("la figure : 6, 9, 10, 11, 67 → Mil sur 10, parité 0", () => {
    const L = fromValues([67, 10, 6, 11, 9]);
    check(L, figureCC25);
    expect(L.nodes[L.mil!].val).toBe(10);
    expect(L.parite).toBe(0);
    expect(compter(L)).toMatchObject({ n: 5, pas: 2 });
  });
  it("insertions et suppressions aléatoires", () => {
    let seed = 42;
    const rand = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
    let L = listeVide();
    const values: number[] = [];
    for (let k = 0; k < 400; k++) {
      if (values.length && rand() < 0.4) {
        const i = 1 + Math.floor(rand() * values.length);
        const v = ordre(L)[i - 1].val;
        L = supprimer(L, i).liste;
        values.splice(values.indexOf(v), 1);
      } else {
        const e = Math.floor(rand() * 20);
        L = inserer(L, e).liste;
        values.push(e);
      }
      check(L, values);
    }
  });
  it("position inexistante et liste vide", () => {
    const L = fromValues([1, 2]);
    expect(supprimer(L, 5).liste).toBe(L);
    expect(supprimer(listeVide(), 1).liste.tete).toBeNull();
    expect(compter(listeVide()).n).toBe(0);
  });
});

describe("football (CC-24 ex 5)", () => {
  const j = (numero: number, equipe: 0 | 1, distance: number, position: Joueur["position"] = "M"): Joueur => ({ numero, equipe, distance, position });
  it("cases du sujet", () => {
    expect(caseOf(j(3, 1, 5))).toBe(2);
    expect(caseOf(j(10, 0, 15))).toBe(19);
    expect(caseOf(j(5, 1, 90))).toBe(19);
    expect(caseOf(j(1, 0, 0, "G"))).toBe(22);
    expect(caseOf(j(23, 1, 0, "G"))).toBe(1);
  });
  it("SeDeplacer(m, joueur 3, 3) : position 2 → 5", () => {
    const m: Match = { joueurs: [j(3, 1, 5, "D")], ballon: j(3, 1, 5, "D"), passeur: null, but0: 0, but1: 0, temps: 90 };
    expect(caseOf(seDeplacer(m, 3, 1, 3).joueurs[0])).toBe(5);
  });
  it("hors-jeu et but", () => {
    const g0 = j(1, 0, 0, "G");
    const g1 = j(23, 1, 0, "G");
    const def0 = j(4, 0, 20, "D");
    const att1 = j(9, 1, 90, "A"); // 15 m from the team-0 goalkeeper
    const mil1 = j(8, 1, 50);
    const base: Match = { joueurs: [g0, g1, def0, att1, mil1], ballon: att1, passeur: mil1, but0: 0, but1: 0, temps: 30 };
    expect(horsJeu(base)).toBe(true);
    expect(butMarque(base)).toBe(false);
    const dribble = { ...base, passeur: null };
    expect(horsJeu(dribble)).toBe(false);
    expect(butMarque(dribble)).toBe(true);
    const after = sifflerUnBut(dribble);
    expect(after.but1).toBe(1);
    expect(after.ballon).toEqual(g0);
  });
});
