"use client";

import { useMemo, useState } from "react";
import { runSort } from "@/lib/algorithms";
import type { SortAlgo } from "@/lib/algorithms/types";
import { caseArray, type CaseKind } from "@/lib/scenarios/complexite";
import { markSectionDone } from "@/lib/progress";

const algos: { algo: SortAlgo; label: string; optimized?: boolean; note: string }[] = [
  { algo: "selection", label: "Sélection", note: "toujours n(n-1)/2" },
  { algo: "insertion", label: "Insertion", note: "n-1 à n(n-1)/2" },
  { algo: "bulles", label: "Bulles (optimisé)", optimized: true, note: "n-1 à n(n-1)/2" },
  { algo: "fusion", label: "Fusion", note: "≈ n log n" },
];

const cases: { id: CaseKind; label: string }[] = [
  { id: "trie", label: "Déjà trié" },
  { id: "aleatoire", label: "Aléatoire" },
  { id: "inverse", label: "Ordre inverse" },
];

/** Comparisons counted by the real sorts on a sorted, random and reversed array. */
export function CasesLab() {
  const [n, setN] = useState(8);
  const table = useMemo(
    () =>
      algos.map((a) => ({
        ...a,
        values: cases.map((c) => {
          const frames = runSort(a.algo, caseArray(c.id, n), { optimized: a.optimized });
          return frames[frames.length - 1].stats.comparaisons;
        }),
      })),
    [n],
  );
  const max = (n * (n - 1)) / 2;

  return (
    <div className="glass space-y-4 rounded-xl p-4 sm:p-5">
      <label className="flex items-center gap-3 text-sm">
        <span className="shrink-0 font-mono">n = {n}</span>
        <input
          type="range"
          min={4}
          max={30}
          value={n}
          onChange={(e) => {
            setN(Number(e.target.value));
            markSectionDone("complexite", "cas");
          }}
          className="w-full accent-[var(--active)] sm:w-64"
          aria-label="Taille du tableau n"
        />
      </label>
      <p className="font-mono text-xs text-muted">
        n - 1 = {n - 1} · n(n-1)/2 = {max}
      </p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[30rem] text-sm">
          <caption className="sr-only">Nombre de comparaisons selon le tableau de départ, n = {n}</caption>
          <thead className="text-muted">
            <tr className="border-b border-line text-left">
              <th className="py-2 pr-3 font-medium">Tri</th>
              {cases.map((c) => (
                <th key={c.id} className="py-2 pr-3 font-medium">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.map((row) => (
              <tr key={row.algo} className="border-b border-line/60">
                <th scope="row" className="py-2 pr-3 text-left font-medium">
                  {row.label}
                  <span className="block text-xs font-normal text-muted">{row.note}</span>
                </th>
                {row.values.map((v, k) => (
                  <td key={k} className="py-2 pr-3 align-middle">
                    <span className="font-mono tabular-nums">{v}</span>
                    <div className="mt-1 h-1.5 w-full max-w-32 overflow-hidden rounded-full bg-line" aria-hidden>
                      <div className="h-full rounded-full bg-[var(--series-1)] transition-[width] duration-300" style={{ width: `${Math.min(100, (v / max) * 100)}%` }} />
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted">
        Les nombres sont comptés par les vrais algorithmes du chapitre « Les tris ». La barre compare chaque valeur à n(n-1)/2.
      </p>
    </div>
  );
}
