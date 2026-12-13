"use client";

import { Minus, Plus, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import {
  CAPACITE,
  arrayStateFrame,
  costOf,
  initialArrayState,
  opCode,
  runArrayOp,
  validateOp,
  type ArrayOp,
  type ArrayState,
} from "@/lib/scenarios/arrayOps";
import type { Frame } from "@/lib/algorithms/types";
import { ScenarioPlayer } from "@/components/player/ScenarioPlayer";
import { ArrayViz, gridStyle } from "@/components/viz/ArrayViz";

type Kind = ArrayOp["kind"];
type Where = "debut" | "milieu" | "fin";

const kinds: { id: Kind; label: string }[] = [
  { id: "insert", label: "Insérer" },
  { id: "delete", label: "Supprimer" },
  { id: "read", label: "Lire" },
];

function indexFor(kind: Kind, where: Where, taille: number) {
  const last = kind === "insert" ? taille : taille - 1;
  if (where === "debut") return 0;
  if (where === "fin") return Math.max(0, last);
  return Math.max(0, Math.floor(taille / 2));
}

/** Utilisé / libre bar under the cells (slide 29). */
function UsageBar({ taille }: { taille: number }) {
  return (
    <div className="mt-1 flex gap-2">
      <span className="w-7 shrink-0" />
      <div className="mx-auto grid w-full gap-1 sm:gap-1.5" style={gridStyle(CAPACITE)}>
        {taille > 0 && (
          <span className="rounded-sm border-t-2 border-ok pt-0.5 text-center text-[10px] text-ok sm:text-[11px]" style={{ gridColumn: `1 / ${taille + 1}` }}>
            utilisé
          </span>
        )}
        {taille < CAPACITE && (
          <span className="rounded-sm border-t-2 border-dashed border-line pt-0.5 text-center text-[10px] text-muted sm:text-[11px]" style={{ gridColumn: `${taille + 1} / ${CAPACITE + 1}` }}>
            libre
          </span>
        )}
      </div>
    </div>
  );
}

type Run = { id: number; frames: Frame[]; op: ArrayOp; tailleBefore: number };

/** Slides 29–33: insert / delete / read in a partially filled array, with the shifts and their cost. */
export function ArrayOpsLab() {
  const [state, setState] = useState<ArrayState>(initialArrayState);
  const [kind, setKind] = useState<Kind>("insert");
  const [where, setWhere] = useState<Where | null>("fin");
  const [index, setIndex] = useState(4);
  const [value, setValue] = useState("15");
  const [run, setRun] = useState<Run | null>(null);
  const [error, setError] = useState<string | null>(null);

  const max = kind === "insert" ? state.taille : state.taille - 1;
  const pick = (k: Kind, w: Where) => {
    setKind(k);
    setWhere(w);
    setIndex(indexFor(k, w, state.taille));
    setError(null);
  };
  const shift = (delta: number) => {
    setWhere(null);
    setIndex((i) => Math.max(0, Math.min(Math.max(0, max), i + delta)));
    setError(null);
  };

  const launch = () => {
    const v = Number(value);
    if (kind === "insert" && (!Number.isInteger(v) || value.trim() === "" || v < -99 || v > 999)) {
      setError("La valeur doit être un entier entre -99 et 999.");
      return;
    }
    const op: ArrayOp = kind === "insert" ? { kind, index, value: v } : { kind, index };
    const err = validateOp(state, op);
    if (err) {
      setError(err);
      return;
    }
    const res = runArrayOp(state, op);
    setError(null);
    setRun({ id: (run?.id ?? 0) + 1, frames: res.frames, op, tailleBefore: state.taille });
    setState(res.state);
    // Keep the "début / milieu / fin" choice meaningful for the next operation.
    if (where) setIndex(indexFor(kind, where, res.state.taille));
    else setIndex((i) => Math.min(i, Math.max(0, kind === "insert" ? res.state.taille : res.state.taille - 1)));
  };

  const reset = () => {
    const s = initialArrayState();
    setState(s);
    setRun(null);
    setError(null);
    setKind("insert");
    setWhere("fin");
    setIndex(4);
    setValue("15");
  };

  const idle = useMemo(
    () => [arrayStateFrame(state, `capacité = ${CAPACITE}, taille = ${state.taille}. Choisis une opération puis clique sur « Lancer ».`)],
    [state],
  );
  const frames = run ? run.frames : idle;
  const code = opCode[run?.op.kind ?? kind];
  const cost = run ? costOf(run.op, run.tailleBefore) : null;
  const full = state.taille >= CAPACITE;

  return (
    <div className="space-y-4">
      <div className="glass space-y-4 rounded-xl p-4">
        <div role="radiogroup" aria-label="Opération" className="grid grid-cols-3 gap-1 rounded-xl border border-line p-1">
          {kinds.map((k) => (
            <button
              key={k.id}
              type="button"
              role="radio"
              aria-checked={kind === k.id}
              onClick={() => pick(k.id, where ?? "fin")}
              className={`min-h-11 rounded-lg text-sm font-medium transition-colors ${kind === k.id ? "bg-fg text-bg" : "text-muted hover:text-fg"}`}
            >
              {k.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["debut", "milieu", "fin"] as const).map((w) => (
            <button
              key={w}
              type="button"
              aria-pressed={where === w}
              onClick={() => pick(kind, w)}
              className={`min-h-11 rounded-lg border px-3 text-sm transition-colors ${where === w ? "border-active text-active" : "border-line hover:border-muted"}`}
            >
              {w === "debut" ? "au début" : w === "milieu" ? "au milieu" : "à la fin"}
            </button>
          ))}
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => shift(-1)} aria-label="Indice précédent" className="grid size-11 place-items-center rounded-lg border border-line hover:border-muted">
              <Minus className="size-4" />
            </button>
            <span className="min-w-14 text-center font-mono text-sm" aria-live="polite">
              i = {index}
            </span>
            <button type="button" onClick={() => shift(1)} aria-label="Indice suivant" className="grid size-11 place-items-center rounded-lg border border-line hover:border-muted">
              <Plus className="size-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-2">
          {kind === "insert" && (
            <label className="text-sm">
              <span className="mb-1 block text-xs text-muted">Valeur v</span>
              <input
                inputMode="numeric"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="h-11 w-24 rounded-lg border border-line bg-bg px-3 font-mono"
              />
            </label>
          )}
          <button
            type="button"
            onClick={launch}
            disabled={kind === "insert" ? full : state.taille === 0}
            className="min-h-11 rounded-lg bg-fg px-5 text-sm font-semibold text-bg disabled:opacity-35"
          >
            Lancer
          </button>
          <button type="button" onClick={reset} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-4 text-sm hover:border-muted">
            <RotateCcw className="size-4" /> Réinitialiser
          </button>
        </div>
        {error && (
          <p role="alert" className="text-sm text-swp">
            {error}
          </p>
        )}
        {kind === "insert" && full && !error && <p className="text-sm text-muted">Le tableau est plein (taille = capacité) : supprime d&apos;abord un élément.</p>}
      </div>

      <ScenarioPlayer
        key={run?.id ?? 0}
        frames={frames}
        code={code}
        console={false}
        autoplay={!!run}
        done={run ? { chapter: "pointeurs", section: "taille-capacite" } : undefined}
        render={(f) => {
          const taille = f.pointers.find((p) => p.name === "taille")?.index ?? state.taille;
          return (
            <div>
              <ArrayViz frame={f} name="tab" />
              <UsageBar taille={taille} />
              <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-3 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-[11px] text-muted">taille / capacité</dt>
                  <dd className="font-mono text-lg font-semibold">
                    {taille} / {CAPACITE}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-muted">Décalages</dt>
                  <dd className="font-mono text-lg font-semibold">{f.stats.affectations}</dd>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <dt className="text-[11px] text-muted">Coût</dt>
                  <dd className="text-lg font-semibold">{cost ?? "—"}</dd>
                </div>
              </dl>
            </div>
          );
        }}
        legend={
          <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted">
            <li className="flex items-center gap-1.5">
              <span className="size-3 rounded-sm border-2 border-ok" />
              case utilisée
            </li>
            <li className="flex items-center gap-1.5">
              <span className="size-3 rounded-sm bg-swp" />
              élément décalé
            </li>
            <li className="flex items-center gap-1.5">
              <span className="size-3 rounded-sm bg-active" />
              case i
            </li>
          </ul>
        }
      />
    </div>
  );
}
