"use client";

import { useMemo, useState } from "react";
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
import { ScenarioPlayer } from "@/components/player/ScenarioPlayer";
import { MemoryLegend, MemoryView } from "./MemoryView";
import { PtrArrayLegend, PtrArrayView } from "./PtrArrayView";
import { MatrixView } from "./MatrixView";

const memoryScenarios = {
  adresses: adressesScenario,
  pointeur: pointeurScenario,
  reference: referenceScenario,
  "swap-valeur": swapValeurScenario,
  "swap-reference": swapReferenceScenario,
  "swap-pointeur": swapPointeurScenario,
  dynamique: dynamiqueScenario,
  "tableau-dynamique": tableauDynamiqueScenario,
};

const arrayScenarios = {
  arithmetique: arithmetiqueScenario,
  parcours: parcoursScenario,
  annule: annuleScenario,
};

export type MemoryScenarioId = keyof typeof memoryScenarios;

/** A memory scenario (cells, addresses, arrows) played step by step. */
export function MemoryScenario({ id, section }: { id: MemoryScenarioId; section: string }) {
  const s = useMemo(() => memoryScenarios[id](), [id]);
  return (
    <ScenarioPlayer
      frames={s.frames}
      code={s.code}
      render={(f) => <MemoryView frame={f} />}
      legend={<MemoryLegend />}
      done={{ chapter: "pointeurs", section }}
    />
  );
}

/** A pointer walking over an array. */
export function ArrayScenario({ id, section }: { id: keyof typeof arrayScenarios; section: string }) {
  const s = useMemo(() => arrayScenarios[id](), [id]);
  return (
    <ScenarioPlayer
      frames={s.frames}
      code={s.code}
      render={(f) => <PtrArrayView frame={f} />}
      legend={<PtrArrayLegend />}
      done={{ chapter: "pointeurs", section }}
    />
  );
}

/** Slides 22–23: allocation of int **T in two steps. */
export function MatrixScenario() {
  const s = useMemo(() => matriceScenario(), []);
  return (
    <ScenarioPlayer
      frames={s.frames}
      code={s.code}
      console={false}
      render={(f) => <MatrixView frame={f} />}
      legend={
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted">
          <li className="flex items-center gap-1.5">
            <span className="size-3 rounded-sm border border-active bg-active/15" />
            ligne en cours
          </li>
          <li className="flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-ptr" />
            pointeur
          </li>
          <li className="flex items-center gap-1.5">
            <span className="w-4 border-t-2 border-dashed border-swp" />
            mémoire libérée
          </li>
        </ul>
      }
      done={{ chapter: "pointeurs", section: "matrice" }}
    />
  );
}

const swapTabs = [
  { id: "swap-valeur", label: "Par valeur", verdict: "ne fonctionne pas", ok: false },
  { id: "swap-reference", label: "Par référence", verdict: "fonctionne (style C++)", ok: true },
  { id: "swap-pointeur", label: "Par pointeurs", verdict: "fonctionne (style C)", ok: true },
] as const;

/** Slides 13–15: the three versions of swap, one tab each. */
export function SwapLab() {
  const [tab, setTab] = useState<(typeof swapTabs)[number]["id"]>("swap-valeur");
  const current = swapTabs.find((t) => t.id === tab)!;
  return (
    <div className="space-y-4">
      <div role="tablist" aria-label="Version de swap" className="grid grid-cols-3 gap-1 rounded-xl border border-line p-1">
        {swapTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`min-h-11 rounded-lg px-2 text-sm font-medium transition-colors ${tab === t.id ? "bg-fg text-bg" : "text-muted hover:text-fg"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <p className="text-sm">
        Version <strong>{current.label.toLowerCase()}</strong> :{" "}
        <span className={current.ok ? "text-ok" : "text-swp"}>{current.verdict}</span>.
      </p>
      <MemoryScenario key={tab} id={tab} section="swap" />
    </div>
  );
}
