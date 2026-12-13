"use client";

import { useMemo, useState } from "react";
import type { DemoId } from "@/content/annales/types";
import { cc24Ex2Scenario, cc25Ex1Scenario } from "@/lib/scenarios/annales/structs";
import { ldcCases, ldcFixedScenario, ldcOfficialScenario, type LdcCase } from "@/lib/scenarios/annales/ldc";
import { pileGenreScenario } from "@/lib/scenarios/annales/pileGenre";
import { ScenarioPlayer } from "@/components/player/ScenarioPlayer";
import { CountLab } from "@/components/complexite/CountLab";
import { ListLegend, ListView } from "@/components/listes/ListView";
import { StackLegend, StackView } from "@/components/listes/StackView";
import { StructLegend, StructView } from "./StructView";
import { CircularLab } from "./CircularLab";

function Segmented<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { id: T; label: string }[]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1 rounded-xl border border-line p-1">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={`min-h-11 flex-1 rounded-lg px-3 text-sm font-medium whitespace-nowrap transition-colors ${value === o.id ? "bg-fg text-bg" : "text-muted hover:text-fg"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function StructsDemo({ which }: { which: "cc24" | "cc25" }) {
  const s = useMemo(() => (which === "cc24" ? cc24Ex2Scenario() : cc25Ex1Scenario()), [which]);
  return <ScenarioPlayer frames={s.frames} code={s.code} render={(f) => <StructView f={f} />} legend={<StructLegend />} />;
}

function LdcDemo() {
  const [c, setC] = useState<LdcCase>("milieu");
  const [version, setVersion] = useState<"fixed" | "official">("official");
  const s = useMemo(() => (version === "fixed" ? ldcFixedScenario(c) : ldcOfficialScenario(c)), [c, version]);
  return (
    <div className="space-y-3">
      <div className="grid gap-2 lg:grid-cols-[auto_1fr]">
        <Segmented
          label="Version du code"
          value={version}
          onChange={setVersion}
          options={[
            { id: "official", label: "Corrigé officiel" },
            { id: "fixed", label: "Version corrigée" },
          ]}
        />
        <Segmented label="Cas" value={c} onChange={setC} options={ldcCases.map((x) => ({ id: x.id, label: x.label }))} />
      </div>
      <ScenarioPlayer
        key={`${version}-${c}`}
        frames={s.frames}
        code={s.code}
        render={(f) => <ListView nodes={f.nodes} ptrs={f.ptrs} marks={f.marks} cell={f.cell} />}
        legend={<ListLegend doubly />}
      />
    </div>
  );
}

function PileGenreDemo() {
  const s = useMemo(() => pileGenreScenario(), []);
  return (
    <ScenarioPlayer
      frames={s.frames}
      code={s.code}
      lang="pseudo"
      console={false}
      render={(f) => (
        <div className="space-y-3">
          {f.vars && (
            <p className="font-mono text-sm">
              {f.vars.map((v) => (
                <span key={v.name}>
                  <span className="text-ptr">{v.name}</span> = {v.value}
                </span>
              ))}
            </p>
          )}
          <div className="grid grid-cols-3 gap-2">
            {f.stacks.map((st) => (
              <StackView key={st.name} items={st.items} marks={f.marks} title={st.name} width="w-full max-w-32" topLabel={false} emptyText="vide" />
            ))}
          </div>
        </div>
      )}
      legend={<StackLegend />}
    />
  );
}

/** The animation attached to a past-paper question. */
export function Demo({ id }: { id: DemoId }) {
  switch (id) {
    case "boucle":
      return <CountLab initial="inclusif" only={["inclusif"]} progress={false} />;
    case "structs-cc24":
      return <StructsDemo which="cc24" />;
    case "structs-cc25":
      return <StructsDemo which="cc25" />;
    case "ldc":
      return <LdcDemo />;
    case "pile-genre":
      return <PileGenreDemo />;
    case "circulaire":
      return <CircularLab />;
  }
}
