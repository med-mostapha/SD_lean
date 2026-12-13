"use client";

import type { FigureId } from "@/content/annales/types";
import { addrOfC, figureCC25, fromValues, toListNodes } from "@/lib/scenarios/annales/ldcCirculaire";
import { ListView } from "@/components/listes/ListView";

function CirculaireFigure() {
  const L = fromValues(figureCC25);
  const tags: Record<string, string[]> = {};
  if (L.tete !== null) tags[`c${L.tete}`] = ["tête"];
  if (L.mil !== null) tags[`c${L.mil}`] = [...(tags[`c${L.mil}`] ?? []), "Mil"];
  return (
    <figure className="space-y-3 rounded-xl border border-line p-3">
      <div className="flex flex-wrap gap-2 font-mono text-sm">
        <span className="rounded-lg border border-ptr/60 px-2.5 py-1.5">
          <span className="font-semibold text-ptr">tête</span> = {addrOfC(L.tete!)}
        </span>
        <span className="rounded-lg border border-ptr/60 px-2.5 py-1.5">
          <span className="font-semibold text-ptr">Mil</span> = {addrOfC(L.mil!)}
        </span>
        <span className="rounded-lg border border-line px-2.5 py-1.5">parité = {L.parite}</span>
      </div>
      <ListView nodes={toListNodes(L)} ptrs={[]} vars={false} extraTags={tags} />
      <figcaption className="text-xs text-muted">
        Figure du sujet, redessinée : liste circulaire doublement chaînée triée. Les adresses sont choisies pour l&apos;exemple.
      </figcaption>
    </figure>
  );
}

type J = { num: number; pos: string; eq: 0 | 1; d: number };
const cases: { label: string; joueurs: J[] | null }[] = [
  { label: "1", joueurs: [{ num: 23, pos: "G", eq: 1, d: 0 }] },
  { label: "…", joueurs: null },
  { label: "i", joueurs: [{ num: 10, pos: "M", eq: 0, d: 15 }, { num: 5, pos: "D", eq: 1, d: 90 }] },
  { label: "…", joueurs: null },
  { label: "22", joueurs: [{ num: 1, pos: "G", eq: 0, d: 0 }] },
];

function TerrainFigure() {
  return (
    <figure className="max-w-3xl rounded-xl border border-line p-3">
      <ul className="space-y-2">
        {cases.map((c, k) => (
          <li key={k} className="flex items-center gap-2">
            <span className="w-8 shrink-0 rounded border border-line py-1.5 text-center font-mono text-sm">{c.label}</span>
            {c.joueurs ? (
              <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                {c.joueurs.map((j, i) => (
                  <span key={i} className="flex items-center gap-1.5">
                    {i > 0 && <span className="text-ptr" aria-hidden>→</span>}
                    <span className="rounded-lg border border-line px-2 py-1 font-mono text-xs">
                      joueur {j.num} · {j.pos} · équipe {j.eq} · {j.d} m
                    </span>
                  </span>
                ))}
                <span className="font-mono text-xs text-swp">→ NULL</span>
              </div>
            ) : (
              <span className="text-muted">…</span>
            )}
          </li>
        ))}
      </ul>
      <figcaption className="mt-3 text-xs text-muted">
        Tableau de 22 listes chaînées : la case k contient les joueurs qui se trouvent à cette position du terrain (figure du sujet, redessinée).
      </figcaption>
    </figure>
  );
}

export function Figure({ id }: { id: FigureId }) {
  return id === "cc25-liste" ? <CirculaireFigure /> : <TerrainFigure />;
}
