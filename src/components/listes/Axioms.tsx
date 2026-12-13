"use client";

import { Check, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { listNodes, type ListPtr, type NodeMark } from "@/lib/scenarios/linkedList";
import { markSectionDone } from "@/lib/progress";
import { ListView } from "./ListView";

type Step = { expr: string; value: string; bad?: boolean };

type Axiom = {
  n: number;
  formula: string;
  meaning: string;
  given: string;
  steps: Step[];
  conclusion: string;
  values: number[];
  ptrs: (ids: string[]) => ListPtr[];
  marks: (ids: string[]) => Record<string, NodeMark>;
};

/** Slides 40–43, with the course examples. */
const axioms: Axiom[] = [
  {
    n: 1,
    formula: "tête(listevide), fin(listevide) et premier(listevide) ne sont pas définis",
    meaning: "On ne peut pas accéder au premier élément ou au reste d'une liste quand la liste est vide.",
    given: "liste = [ ] (liste vide)",
    steps: [
      { expr: "tête(liste)", value: "impossible", bad: true },
      { expr: "fin(liste)", value: "impossible", bad: true },
      { expr: "premier(liste)", value: "impossible", bad: true },
    ],
    conclusion: "Avant d'appeler ces opérations, il faut vérifier que la liste n'est pas vide (L ≠ NULL).",
    values: [],
    ptrs: () => [{ name: "liste", to: null }],
    marks: () => ({}),
  },
  {
    n: 2,
    formula: "premier(cons(L, e)) = e",
    meaning: "cons(L, e) ajoute l'élément e au début de la liste L. Donc le premier élément d'une liste construite par cons est e.",
    given: "L = [3, 5, 8]",
    steps: [
      { expr: "cons(L, 2)", value: "[2, 3, 5, 8]" },
      { expr: "premier(cons(L, 2))", value: "2" },
    ],
    conclusion: "premier(cons(L, 2)) = 2 = e.",
    values: [2, 3, 5, 8],
    ptrs: (ids) => [
      { name: "cons(L, 2)", to: ids[0] },
      { name: "L", to: ids[1] },
    ],
    marks: (ids) => ({ [ids[0]]: "new" }),
  },
  {
    n: 3,
    formula: "premier(L) = contenu(tête(L))",
    meaning: "tête(L) est le premier nœud de la liste ; contenu(tête(L)) est la valeur de ce nœud. Autrement dit : premier(L) = la valeur du premier élément.",
    given: "L = [4, 9, 1]",
    steps: [
      { expr: "tête(L)", value: "le nœud contenant la valeur 4" },
      { expr: "contenu(tête(L))", value: "4" },
      { expr: "premier(L)", value: "4" },
    ],
    conclusion: "premier(L) = contenu(tête(L)) = 4.",
    values: [4, 9, 1],
    ptrs: (ids) => [{ name: "tête(L)", to: ids[0] }],
    marks: (ids) => ({ [ids[0]]: "read" }),
  },
  {
    n: 4,
    formula: "fin(cons(L, e)) = L",
    meaning: "Le « reste » d'une liste construite par cons est simplement la liste d'origine.",
    given: "L = [10, 20, 30]",
    steps: [
      { expr: "cons(L, 5)", value: "[5, 10, 20, 30]" },
      { expr: "fin([5, 10, 20, 30])", value: "[10, 20, 30]" },
    ],
    conclusion: "fin(cons(L, 5)) = [10, 20, 30] = L.",
    values: [5, 10, 20, 30],
    ptrs: (ids) => [
      { name: "cons(L, 5)", to: ids[0] },
      { name: "L = fin(…)", to: ids[1] },
    ],
    marks: (ids) => ({ [ids[0]]: "new", [ids[1]]: "active" }),
  },
  {
    n: 5,
    formula: "succ(tête(L)) = tête(fin(L))",
    meaning: "succ(tête(L)) est le nœud qui vient après le premier ; tête(fin(L)) est le premier nœud de la liste sans son premier élément. Les deux sont identiques.",
    given: "L = [7, 9, 11]",
    steps: [
      { expr: "tête(L)", value: "nœud contenant 7" },
      { expr: "succ(tête(L))", value: "nœud contenant 9" },
      { expr: "fin(L)", value: "[9, 11]" },
      { expr: "tête(fin(L))", value: "nœud contenant 9" },
    ],
    conclusion: "succ(tête(L)) = tête(fin(L)) = 9.",
    values: [7, 9, 11],
    ptrs: (ids) => [
      { name: "tête(L)", to: ids[0] },
      { name: "succ(tête(L))", to: ids[1] },
      { name: "tête(fin(L))", to: ids[1] },
    ],
    marks: (ids) => ({ [ids[1]]: "active" }),
  },
];

function AxiomCard({ a, onDone }: { a: Axiom; onDone: () => void }) {
  const [shown, setShown] = useState(0);
  const reduce = useReducedMotion();
  const nodes = listNodes(a.values);
  const ids = nodes.map((x) => x.id);
  const done = shown >= a.steps.length;

  const next = () => {
    const s = shown + 1;
    setShown(s);
    if (s >= a.steps.length) onDone();
  };

  return (
    <article className="glass space-y-3 rounded-xl p-4 sm:p-5">
      <header>
        <p className="text-xs text-muted">Axiome {a.n}</p>
        <h3 className="mt-0.5 font-mono text-base font-semibold sm:text-lg">{a.formula}</h3>
        <p className="mt-1 text-sm text-muted">{a.meaning}</p>
      </header>
      <p className="text-sm">
        Exemple : <span className="font-mono">{a.given}</span>
      </p>
      <ol className="space-y-1.5">
        {a.steps.slice(0, shown).map((s) => (
          <motion.li key={s.expr} initial={reduce ? false : { opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="flex flex-wrap items-center gap-x-2 font-mono text-sm">
            <span className="text-muted">{s.expr}</span>
            <span className="text-muted">→</span>
            <span className={`flex items-center gap-1 font-semibold ${s.bad ? "text-swp" : "text-active"}`}>
              {s.bad && <X className="size-4" aria-hidden />}
              {s.value}
            </span>
          </motion.li>
        ))}
      </ol>
      {done && (
        <motion.div initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          <div className="rounded-xl border border-line p-3">
            <ListView nodes={nodes} ptrs={a.ptrs(ids)} marks={a.marks(ids)} vars={false} />
          </div>
          <p className="flex items-start gap-2 text-sm">
            <Check className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden />
            {a.conclusion}
          </p>
        </motion.div>
      )}
      <div className="flex gap-2">
        {!done && (
          <button type="button" onClick={next} className="min-h-11 rounded-lg bg-fg px-4 text-sm font-medium text-bg">
            {shown === 0 ? "Vérifier sur l'exemple" : "Étape suivante"}
          </button>
        )}
        {shown > 0 && (
          <button type="button" onClick={() => setShown(0)} className="min-h-11 rounded-lg border border-line px-4 text-sm hover:border-muted">
            Recommencer
          </button>
        )}
      </div>
    </article>
  );
}

/** The five axioms of slides 40–43, each checked step by step on the course example. */
export function Axioms() {
  const [checked, setChecked] = useState<Set<number>>(() => new Set());
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted" aria-live="polite">
        {checked.size} / {axioms.length} axiomes vérifiés
      </p>
      {axioms.map((a) => (
        <AxiomCard
          key={a.n}
          a={a}
          onDone={() =>
            setChecked((prev) => {
              const next = new Set(prev).add(a.n);
              if (next.size === axioms.length) markSectionDone("listes-piles", "axiomes");
              return next;
            })
          }
        />
      ))}
    </div>
  );
}
