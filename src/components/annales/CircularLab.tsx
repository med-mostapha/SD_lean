"use client";

import { useId, useState } from "react";
import type { NodeMark } from "@/lib/scenarios/linkedList";
import { addrOfC, compter, figureCC25, fromValues, inserer, ordre, supprimer, toListNodes, type CListe } from "@/lib/scenarios/annales/ldcCirculaire";
import { ListLegend, ListView } from "@/components/listes/ListView";

const MAX = 8;

/** CC 2024-2025, exercice 3: sorted circular doubly linked list with tête, Mil and parité. */
export function CircularLab() {
  const [L, setL] = useState<CListe>(() => fromValues(figureCC25));
  const [e, setE] = useState("8");
  const [pos, setPos] = useState("1");
  const [log, setLog] = useState<string[]>(["La liste de la figure : 6, 9, 10, 11, 67. Mil est sur 10 et parité = 0 (5 éléments)."]);
  const [marks, setMarks] = useState<Record<string, NodeMark>>({});
  const ids = useId();

  const n = ordre(L).length;
  const tags: Record<string, string[]> = {};
  if (L.tete !== null) tags[`c${L.tete}`] = ["tête"];
  if (L.mil !== null) tags[`c${L.mil}`] = [...(tags[`c${L.mil}`] ?? []), "Mil"];

  const add = () => {
    const v = Number.parseInt(e, 10);
    if (Number.isNaN(v)) return setLog(["Entre un entier."]);
    if (n >= MAX) return setLog([`La démo s'arrête à ${MAX} éléments : supprime d'abord un élément.`]);
    const r = inserer(L, v);
    setL(r.liste);
    setMarks(r.newId ? { [`c${r.newId}`]: "new" } : {});
    setLog([`ajouter(L, ${v})`, ...r.steps]);
  };
  const del = () => {
    const i = Number.parseInt(pos, 10);
    if (Number.isNaN(i) || i < 1) return setLog(["La position commence à 1 (la tête)."]);
    const r = supprimer(L, i);
    setL(r.liste);
    setMarks({});
    setLog([`supprimer(L, ${i})`, ...r.steps]);
  };
  const count = () => {
    const c = compter(L);
    const m: Record<string, NodeMark> = {};
    c.chemin.forEach((id) => (m[`c${id}`] = "read"));
    setMarks(m);
    setLog([
      "compter(L)",
      L.tete === null
        ? "Liste vide : 0 élément."
        : `De la tête à Mil : k = ${c.pas} pas (éléments en orange). parité = ${L.parite}, donc n = ${L.parite === 1 ? "2k + 2" : "2k + 1"} = ${c.n}. On n'a parcouru que la moitié de la liste.`,
    ]);
  };
  const reset = () => {
    setL(fromValues(figureCC25));
    setMarks({});
    setLog(["La liste de la figure : 6, 9, 10, 11, 67."]);
  };

  const input = "min-h-11 w-20 rounded-lg border border-line bg-bg px-3 font-mono text-sm";
  const btn = "min-h-11 rounded-lg border border-line px-3 text-sm font-medium hover:border-muted";

  return (
    <div className="glass space-y-4 rounded-xl p-3 sm:p-5">
      <div className="flex flex-wrap items-end gap-2">
        <div className="flex items-end gap-2">
          <label className="text-xs text-muted" htmlFor={`${ids}-e`}>
            e
            <input id={`${ids}-e`} className={`${input} mt-1 block`} inputMode="numeric" value={e} onChange={(ev) => setE(ev.target.value)} />
          </label>
          <button type="button" className={btn} onClick={add}>
            ajouter(L, e)
          </button>
        </div>
        <div className="flex items-end gap-2">
          <label className="text-xs text-muted" htmlFor={`${ids}-i`}>
            i
            <input id={`${ids}-i`} className={`${input} mt-1 block`} inputMode="numeric" value={pos} onChange={(ev) => setPos(ev.target.value)} />
          </label>
          <button type="button" className={btn} onClick={del}>
            supprimer(L, i)
          </button>
        </div>
        <button type="button" className={btn} onClick={count}>
          compter(L)
        </button>
        <button type="button" className="min-h-11 px-2 text-sm text-muted underline-offset-4 hover:text-fg hover:underline" onClick={reset}>
          Revenir à la figure
        </button>
      </div>

      <div className="flex flex-wrap gap-2 font-mono text-sm" aria-label="La structure Liste">
        <span className="rounded-lg border border-ptr/60 px-2.5 py-1.5">
          <span className="font-semibold text-ptr">tête</span> = {L.tete === null ? "NULL" : addrOfC(L.tete)}
        </span>
        <span className="rounded-lg border border-ptr/60 px-2.5 py-1.5">
          <span className="font-semibold text-ptr">Mil</span> = {L.mil === null ? "NULL" : addrOfC(L.mil)}
        </span>
        <span className="rounded-lg border border-line px-2.5 py-1.5">
          parité = {L.parite} <span className="text-muted">({n} élément{n > 1 ? "s" : ""}, {n % 2 === 0 ? "pair" : "impair"})</span>
        </span>
      </div>

      <div className="rounded-xl border border-line p-3">
        <ListView nodes={toListNodes(L)} ptrs={[]} marks={marks} vars={false} extraTags={tags} empty="liste vide" />
      </div>

      <ol className="space-y-1 rounded-xl border border-line bg-elev p-3 text-sm" aria-live="polite">
        {log.map((l, k) => (
          <li key={k} className={k === 0 && log.length > 1 ? "font-mono font-semibold" : ""}>
            {l}
          </li>
        ))}
      </ol>
      <ListLegend doubly />
    </div>
  );
}
