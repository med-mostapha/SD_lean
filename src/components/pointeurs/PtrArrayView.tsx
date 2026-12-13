"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useId } from "react";
import type { PtrArrayFrame } from "@/lib/scenarios/arrays";

const spring = { type: "spring", stiffness: 380, damping: 32 } as const;

const cellClass = {
  none: "border-line bg-elev",
  read: "border-cmp bg-cmp/15",
  changed: "border-swp bg-swp/15",
};

/** An array in memory (index, value, address) with the pointers that walk over it, and the variables. */
export function PtrArrayView({ frame }: { frame: PtrArrayFrame }) {
  const id = useId();
  const n = frame.values.length;
  const pastEnd = frame.pointers.some((p) => p.index >= n);
  const cols = pastEnd ? n + 1 : n;
  const grid = { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, maxWidth: `${cols * 5}rem` };
  const regions: string[] = [];
  for (const v of frame.vars) if (!regions.includes(v.region)) regions.push(v.region);

  return (
    <LayoutGroup id={id}>
      <div className="space-y-5">
        <div>
          <div className="mx-auto grid gap-1.5" style={grid}>
            {frame.values.map((_, i) => (
              <p key={i} className="text-center font-mono text-[11px] text-muted">
                {frame.name}[{i}]
              </p>
            ))}
            {pastEnd && <p className="text-center font-mono text-[11px] text-muted">{frame.name}+{n}</p>}

            {frame.values.map((v, i) => (
              <div
                key={i}
                className={`relative grid h-12 place-items-center overflow-hidden rounded-lg border font-mono text-base font-semibold transition-colors duration-300 ${cellClass[frame.cellState[i] ?? "none"]}`}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={v} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}>
                    {v}
                  </motion.span>
                </AnimatePresence>
              </div>
            ))}
            {pastEnd && <div className="h-12 rounded-lg border border-dashed border-line" title="Juste après la fin du tableau" />}

            {Array.from({ length: cols }, (_, i) => (
              <p key={i} className="text-center font-mono text-[11px] text-muted">
                {frame.d + i * frame.t}
              </p>
            ))}

            {Array.from({ length: cols }, (_, i) => (
              <div key={i} className="flex min-h-10 flex-col items-center gap-0.5">
                {frame.pointers
                  .filter((p) => p.index === i)
                  .map((p) => (
                    <motion.span
                      key={p.name}
                      layoutId={`${id}-${p.name}`}
                      transition={spring}
                      initial={p.ghost ? { opacity: 0 } : false}
                      animate={{ opacity: 1 }}
                      className={`flex flex-col items-center font-mono text-xs font-semibold leading-tight ${p.ghost ? "text-ptr/70" : "text-ptr"}`}
                    >
                      <span aria-hidden>▲</span>
                      <span className={p.ghost ? "rounded border border-dashed border-ptr/60 px-1" : ""}>{p.name}</span>
                    </motion.span>
                  ))}
              </div>
            ))}
          </div>
          <p className="mt-1 text-center text-[11px] text-muted">
            adresse de {frame.name}[i] = d + i × t, avec d = {frame.d} et t = {frame.t} octets
          </p>
        </div>

        {regions.length > 0 && (
          <div className="flex flex-wrap gap-3">
            {regions.map((r) => (
              <div key={r} className="min-w-36 rounded-xl border border-line p-3">
                <p className="mb-1 font-mono text-xs text-muted">{r}</p>
                <dl className="space-y-1 font-mono text-sm">
                  {frame.vars
                    .filter((v) => v.region === r)
                    .map((v) => (
                      <div key={v.name} className="flex items-baseline gap-2">
                        <dt className="w-14 text-right text-muted">{v.name}</dt>
                        <dd
                          className={`rounded px-1.5 font-semibold transition-colors duration-300 ${
                            v.state === "changed" ? "bg-swp/15 text-swp" : v.state === "new" ? "bg-active/10 text-active" : ""
                          } ${["p", "V", "T"].includes(v.name) ? "text-ptr" : ""}`}
                        >
                          {v.value}
                        </dd>
                      </div>
                    ))}
                </dl>
              </div>
            ))}
          </div>
        )}
      </div>
    </LayoutGroup>
  );
}

export function PtrArrayLegend() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted">
      <li className="flex items-center gap-1.5">
        <span className="size-3 rounded-sm border border-cmp bg-cmp/15" />
        case lue
      </li>
      <li className="flex items-center gap-1.5">
        <span className="size-3 rounded-sm border border-swp bg-swp/15" />
        case modifiée
      </li>
      <li className="flex items-center gap-1.5">
        <span className="font-mono text-[10px] font-semibold text-ptr">▲p</span>
        case pointée par p
      </li>
      <li className="flex items-center gap-1.5">
        <span className="rounded border border-dashed border-ptr/60 px-1 font-mono text-[10px] text-ptr">p+2</span>
        adresse calculée
      </li>
    </ul>
  );
}
