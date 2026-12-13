"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { applyListOp, listOps, type ListOpId } from "@/lib/scenarios/linkedList";
import { markSectionDone } from "@/lib/progress";
import { ListView } from "./ListView";

const kindLabel = { place: "une Place (adresse d'un nœud)", element: "un Élément (une valeur)", liste: "une Liste" };

/** The 7 operations of slide 39 applied to L = [10, 20, 30]. */
export function ListOpsLab() {
  const [op, setOp] = useState<ListOpId>("tete");
  const [tried, setTried] = useState<Set<ListOpId>>(() => new Set());
  const r = applyListOp(op);
  const info = listOps.find((o) => o.id === op)!;

  const choose = (id: ListOpId) => {
    setOp(id);
    setTried((prev) => {
      const next = new Set(prev).add(id);
      if (next.size === listOps.length) markSectionDone("listes-piles", "operations");
      return next;
    });
  };

  return (
    <div className="glass space-y-4 rounded-xl p-4 sm:p-5">
      <p className="text-sm text-muted">
        Liste de départ : <span className="font-mono text-fg">L = [10, 20, 30]</span>. Choisis une opération ({tried.size} / {listOps.length} essayées).
      </p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7" role="radiogroup" aria-label="Opération">
        {listOps.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={op === o.id}
            onClick={() => choose(o.id)}
            className={`flex min-h-11 items-center justify-center gap-1 rounded-lg border px-2 font-mono text-sm transition-colors ${
              op === o.id ? "border-fg bg-fg text-bg" : "border-line hover:border-muted"
            }`}
          >
            {tried.has(o.id) && op !== o.id && <Check className="size-3.5 text-ok" aria-label="déjà essayée" />}
            {o.label}
          </button>
        ))}
      </div>
      <div className="rounded-xl border border-line bg-elev p-3 text-sm">
        <p>
          <span className="font-semibold">{info.label}</span> <span className="font-mono text-muted">: {info.signature}</span>
        </p>
        <p className="text-muted">{info.role}</p>
      </div>
      <div className="min-h-40 rounded-xl border border-line p-3 sm:p-4">
        <ListView nodes={r.nodes} ptrs={r.ptrs} marks={r.marks} />
      </div>
      <div className="rounded-xl border border-line bg-elev p-3" aria-live="polite">
        <p className="font-mono text-sm">
          <span className="text-muted">{r.expr}</span>
          <span className="mx-2 text-muted">→</span>
          <span className="font-semibold text-active">{r.value}</span>
        </p>
        <p className="mt-1 text-sm">
          Résultat : {kindLabel[r.kind]}. {r.explain}
        </p>
      </div>
    </div>
  );
}
