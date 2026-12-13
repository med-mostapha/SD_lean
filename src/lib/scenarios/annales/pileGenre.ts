import type { Question } from "@/lib/algorithms/types";
import type { StackItem, StackMark } from "@/lib/scenarios/stack";

/** CC 2023-2024, exercice 4: move the boys (genre = 1) of P1 into P2, keeping their order (official algorithm with piles). */

export type Etu = { nom: string; genre: 0 | 1 };

export type MultiStackFrame = {
  stacks: { name: string; items: StackItem[] }[];
  marks: Record<string, StackMark>;
  vars?: { name: string; value: string }[];
  line: number | null;
  message: string;
  output?: string[];
  question?: Question;
};

/** P1 from bottom to top. */
export const pileGenreExemple: Etu[] = [
  { nom: "Fatma", genre: 0 },
  { nom: "Ahmed", genre: 1 },
  { nom: "Mariem", genre: 0 },
  { nom: "Sidi", genre: 1 },
  { nom: "Cheikh", genre: 1 },
];

export const pileGenreCode = [
  "Algorithme : Tri_par_Genre2 (Pile : P1, P2)",
  "Entrées : P1",
  "Sortie : P1, P2",
  "Début",
  "    P3 ← PileVide()",
  "    Tantque (P1 ≠ NULL) Faire",
  "        Empiler(P3, sommet(P1))",
  "        Depiler(P1)",
  "    FinTantque",
  "    Tantque (P3 ≠ NULL) Faire",
  "        e ← sommet(P3)",
  "        Si (e.genre = 1) Alors",
  "            Empiler(P2, e)",
  "        Sinon",
  "            Empiler(P1, e)",
  "        FinSi",
  "        Depiler(P3)",
  "    FinTantque",
  "FIN",
];

const item = (e: Etu, k: number): StackItem => ({ id: `etu${k}`, label: e.nom, sub: e.genre === 1 ? "genre 1 (G)" : "genre 0 (F)" });

export function pileGenreScenario(p1: Etu[] = pileGenreExemple) {
  const P1 = p1.map(item);
  const P2: StackItem[] = [];
  const P3: StackItem[] = [];
  const genre = new Map(p1.map((e, k) => [`etu${k}`, e.genre]));
  const frames: MultiStackFrame[] = [];
  const step = (line: number | null, message: string, extra: Partial<Pick<MultiStackFrame, "marks" | "question" | "vars">> = {}) =>
    frames.push({
      stacks: [
        { name: "P1", items: [...P1] },
        { name: "P3", items: [...P3] },
        { name: "P2", items: [...P2] },
      ],
      marks: extra.marks ?? {},
      vars: extra.vars,
      line,
      message,
      question: extra.question,
    });

  step(0, `P1 contient ${p1.length} étudiants (sommet : ${p1[p1.length - 1].nom}). P2 est vide. But : les garçons dans P2 dans le même ordre, les filles restent dans P1 dans le même ordre.`);
  step(4, "P3 ← PileVide() : une pile auxiliaire.");
  step(5, "Phase 1 : on renverse P1 dans P3. Ainsi, le bas de P1 se retrouve au sommet de P3.");
  while (P1.length) {
    const top = P1[P1.length - 1];
    step(6, `Empiler(P3, sommet(P1)) : ${top.label} passe sur P3.`, { marks: { [top.id]: "active" } });
    P1.pop();
    P3.push(top);
    step(7, `Depiler(P1).`, { marks: { [top.id]: "new" } });
  }
  step(9, "P1 est vide. Phase 2 : on dépile P3 ; chaque étudiant va dans P2 (garçon) ou revient dans P1 (fille).", {
    question: {
      prompt: "Quel étudiant est maintenant au sommet de P3 ?",
      options: [p1[0].nom, p1[p1.length - 1].nom, p1[1].nom],
      answer: 0,
      explain: "P3 est P1 à l'envers : le bas de P1 est au sommet de P3.",
    },
  });
  let asked = false;
  while (P3.length) {
    const top = P3[P3.length - 1];
    const g = genre.get(top.id)!;
    step(10, `e ← sommet(P3) = ${top.label}.`, { marks: { [top.id]: "read" }, vars: [{ name: "e", value: `${top.label}, genre ${g}` }] });
    const q =
      !asked && g === 0
        ? (() => {
            asked = true;
            return {
              prompt: `${top.label} (genre 0) va dans quelle pile ?`,
              options: ["P2", "P1", "P3"],
              answer: 1,
              explain: "Les filles retournent dans P1.",
            } satisfies Question;
          })()
        : undefined;
    step(11, g === 1 ? `e.genre = 1 : c'est un garçon.` : `e.genre = 0 : c'est une fille.`, { marks: { [top.id]: "read" }, vars: [{ name: "e", value: `${top.label}, genre ${g}` }], question: q });
    (g === 1 ? P2 : P1).push(top);
    step(g === 1 ? 12 : 14, `Empiler(${g === 1 ? "P2" : "P1"}, e).`, { marks: { [top.id]: "new" } });
    P3.pop();
    step(16, "Depiler(P3).");
  }
  step(18, `Fin. P2 (du bas vers le sommet) : ${P2.map((i) => i.label).join(", ")}. P1 : ${P1.map((i) => i.label).join(", ")}. L'ordre de départ est conservé.`);
  return { frames, code: pileGenreCode, p1: P1.map((i) => i.label), p2: P2.map((i) => i.label) };
}
