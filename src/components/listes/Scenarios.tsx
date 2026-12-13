"use client";

import { useMemo } from "react";
import { consScenario, depilerScenario, empilerScenario, parcoursScenario } from "@/lib/scenarios/linkedList";
import { callStackScenario, lifoScenario, pileExempleScenario } from "@/lib/scenarios/stack";
import { ScenarioPlayer } from "@/components/player/ScenarioPlayer";
import { ListLegend, ListView } from "./ListView";
import { StackLegend, StackView } from "./StackView";

const listScenarios = { cons: consScenario, parcours: parcoursScenario, empiler: empilerScenario, depiler: depilerScenario };
const stackScenarios = { lifo: lifoScenario, exemple: pileExempleScenario, appels: callStackScenario };

/** A linked list (or linked stack) scenario played step by step. */
export function ListScenario({ id, section }: { id: keyof typeof listScenarios; section: string }) {
  const s = useMemo(() => listScenarios[id](), [id]);
  return (
    <ScenarioPlayer
      frames={s.frames}
      code={s.code}
      lang={s.lang}
      console={s.frames.some((f) => f.output && f.output.length > 0)}
      render={(f) => <ListView nodes={f.nodes} ptrs={f.ptrs} marks={f.marks} cell={f.cell} link={f.link} />}
      legend={<ListLegend />}
      done={{ chapter: "listes-piles", section }}
    />
  );
}

/** An abstract stack scenario (LIFO, course example, call stack). */
export function StackScenario({ id, section }: { id: keyof typeof stackScenarios; section: string }) {
  const s = useMemo(() => stackScenarios[id](), [id]);
  const calls = id === "appels";
  return (
    <ScenarioPlayer
      frames={s.frames}
      code={s.code}
      lang={s.lang}
      codeTitle={id === "exemple" ? "Exemple (slide 52)" : undefined}
      console={s.frames.some((f) => f.output && f.output.length > 0)}
      render={(f) => (
        <div className="py-2">
          <StackView
            items={f.items}
            marks={f.marks}
            popped={f.popped}
            title={calls ? "pile d'exécution" : "P"}
            emptyText={calls ? "aucun appel" : "pile vide"}
            width={calls ? "w-40" : "w-36"}
          />
        </div>
      )}
      legend={<StackLegend />}
      done={{ chapter: "listes-piles", section }}
    />
  );
}
