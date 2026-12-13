"use client";

import { Minus, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { countLoop, loopCode, loopFormula, type CountFrame, type LoopKind } from "@/lib/scenarios/complexite";
import { ScenarioPlayer } from "@/components/player/ScenarioPlayer";

const tabs: { id: LoopKind; label: string }[] = [
  { id: "simple", label: "Une boucle" },
  { id: "double", label: "Deux boucles" },
  { id: "triangle", label: "Tri par sélection" },
  { id: "inclusif", label: "j ≤ i" },
];

function CountView({ f }: { f: CountFrame }) {
  const { n, kind } = f;
  const rows = kind === "simple" ? 1 : n;
  const cols = n;
  const counted = new Set(f.cells.map(([i, j]) => `${i}-${j}`));
  const current = f.cells.length ? f.cells[f.cells.length - 1] : null;
  const isCurrent = (i: number, j: number) => current !== null && current[0] === i && current[1] === j && f.j !== null;
  const inSpace = (i: number, j: number) => (kind === "triangle" ? j > i && i < n - 1 : kind === "inclusif" ? j <= i : true);
  const b = f.base;
  const opCls = kind === "triangle" ? "bg-cmp/70 border-cmp" : "bg-fg/25 border-fg/40";

  return (
    <div className="space-y-4">
      {kind === "simple" ? (
        <div className="mx-auto grid max-w-md gap-1.5" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {Array.from({ length: n }, (_, i) => (
            <div key={i} className="text-center">
              <p className="font-mono text-[11px] text-muted">T[{i}]</p>
              <div
                className={`mt-1 aspect-square rounded-md border transition-colors duration-200 ${
                  f.i === i ? "border-active bg-active" : counted.has(`${i}-0`) ? opCls : "border-dashed border-line"
                }`}
              />
            </div>
          ))}
        </div>
      ) : (
        <div
          className="mx-auto grid max-w-md items-center gap-1"
          style={{ gridTemplateColumns: `1.75rem repeat(${cols}, minmax(0, 1fr)) 2.25rem` }}
          role="img"
          aria-label={`Grille des couples (i, j) : ${f.count} opérations comptées`}
        >
          <span />
          {Array.from({ length: cols }, (_, j) => (
            <span key={j} className="text-center font-mono text-[10px] text-muted">
              j={j + b}
            </span>
          ))}
          <span />
          {Array.from({ length: rows }, (_, i) => (
            <Row key={i}>
              <span className={`font-mono text-[10px] ${f.i === i ? "font-semibold text-active" : "text-muted"}`}>i={i + b}</span>
              {Array.from({ length: cols }, (_, j) => {
                const cls = !inSpace(i, j)
                  ? "border-transparent bg-line/70"
                  : isCurrent(i, j)
                    ? "border-active bg-active"
                    : counted.has(`${i}-${j}`)
                      ? opCls
                      : "border-dashed border-line";
                return <div key={j} className={`aspect-square rounded-[4px] border transition-colors duration-200 ${cls}`} />;
              })}
              <span className="text-right font-mono text-xs tabular-nums text-muted">{kind === "triangle" && i === n - 1 ? "" : (f.perRow[i] ?? 0)}</span>
            </Row>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-3 border-t border-line pt-3">
        <div>
          <p className="text-[11px] text-muted">{kind === "triangle" ? "Comparaisons" : kind === "inclusif" ? "Exécutions de cout" : "Opérations"}</p>
          <p className="font-mono text-3xl font-semibold tabular-nums">{f.count}</p>
        </div>
        <div className="font-mono text-sm text-muted">
          {f.i !== null && <span className="mr-3">i = {f.i + b}</span>}
          {f.j !== null && <span>j = {f.j + b}</span>}
        </div>
        {kind !== "simple" && f.perRow.some((r) => r > 0) && (
          <p className="w-full font-mono text-xs text-muted">
            {f.perRow.filter((_, i) => kind !== "triangle" || i < n - 1).map((r) => r).join(" + ")} = {f.count}
          </p>
        )}
      </div>
    </div>
  );
}

/** A grid row made of direct children (keeps the parent grid columns). */
function Row({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

/** Count the operations of a loop step by step: one loop, two loops, the selection sort (slide 11). */
export function CountLab({
  initial = "simple",
  only,
  progress = true,
}: {
  initial?: LoopKind;
  only?: LoopKind[];
  /** Mark the complexity lesson parts as done (off outside the chapter). */
  progress?: boolean;
}) {
  const [kind, setKind] = useState<LoopKind>(initial);
  const [n, setN] = useState(5);
  const frames = useMemo(() => countLoop(kind, n), [kind, n]);
  const shown = only ? tabs.filter((t) => only.includes(t.id)) : tabs;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {shown.length > 1 && (
          <div role="tablist" aria-label="Boucle" className="grid grid-cols-3 gap-1 rounded-xl border border-line p-1 sm:w-auto">
            {shown.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={kind === t.id}
                onClick={() => setKind(t.id)}
                className={`min-h-11 rounded-lg px-3 text-sm font-medium transition-colors ${kind === t.id ? "bg-fg text-bg" : "text-muted hover:text-fg"}`}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setN((x) => Math.max(2, x - 1))} disabled={n <= 2} aria-label="Diminuer n" className="grid size-11 place-items-center rounded-lg border border-line hover:border-muted disabled:opacity-35">
            <Minus className="size-4" />
          </button>
          <span className="min-w-16 text-center font-mono text-sm" aria-live="polite">
            n = {n}
          </span>
          <button type="button" onClick={() => setN((x) => Math.min(8, x + 1))} disabled={n >= 8} aria-label="Augmenter n" className="grid size-11 place-items-center rounded-lg border border-line hover:border-muted disabled:opacity-35">
            <Plus className="size-4" />
          </button>
          <span className="ml-2 hidden font-mono text-xs text-muted sm:inline">total = {loopFormula[kind]}</span>
        </div>
      </div>
      <ScenarioPlayer
        key={`${kind}-${n}`}
        frames={frames}
        code={loopCode[kind]}
        console={kind === "inclusif"}
        render={(f) => <CountView f={f} />}
        done={progress ? { chapter: "complexite", section: kind === "triangle" ? "escalier" : "boucles" } : undefined}
        legend={
          <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted">
            <li className="flex items-center gap-1.5">
              <span className="size-3 rounded-sm bg-active" />
              opération en cours
            </li>
            <li className="flex items-center gap-1.5">
              <span className={`size-3 rounded-sm border ${kind === "triangle" ? "border-cmp bg-cmp/70" : "border-fg/40 bg-fg/25"}`} />
              {kind === "triangle" ? "comparaison déjà faite" : "opération déjà comptée"}
            </li>
            {(kind === "triangle" || kind === "inclusif") && (
              <li className="flex items-center gap-1.5">
                <span className="size-3 rounded-sm bg-line/70" />
                {kind === "triangle" ? "pas de comparaison (j ≤ i)" : "pas d'exécution (j > i)"}
              </li>
            )}
          </ul>
        }
      />
    </div>
  );
}
