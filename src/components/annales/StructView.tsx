"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { StructFrame } from "@/lib/scenarios/annales/structs";

/** Variables of a "qu'affiche" program: structs with their fields, ints, pointers (with the address they hold). */
export function StructView({ f }: { f: StructFrame }) {
  const reduce = useReducedMotion();
  const pointedBy = (name: string) => f.vars.filter((v) => v.target === name).map((v) => v.name);
  const state = (key: string) => (f.changed.includes(key) ? "bg-swp/20" : f.read.includes(key) ? "bg-cmp/20" : "");

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {f.vars.length === 0 && <p className="col-span-full py-6 text-center font-mono text-sm text-muted">aucune variable</p>}
      <AnimatePresence initial={false}>
        {f.vars.map((v) => {
          const isPtr = v.target !== undefined;
          const whole = f.changed.includes(v.name) ? "border-active" : "border-line";
          const tags = pointedBy(v.name);
          return (
            <motion.div
              key={v.name}
              layout={!reduce}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`min-w-0 rounded-lg border-2 bg-bg/40 transition-colors ${whole}`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-2 border-b border-line/70 px-2 py-1">
                <span className="font-mono text-sm font-semibold">{v.name}</span>
                <span className="font-mono text-[10px] text-muted">@{v.addr}</span>
              </div>
              <p className="px-2 pt-1 font-mono text-[10px] text-[var(--tok-type)]">{v.type}</p>
              {tags.length > 0 && (
                <p className="px-2 font-mono text-[11px] font-semibold text-ptr">← {tags.join(", ")}</p>
              )}
              <dl className="px-1 pb-1.5">
                {v.fields.map((fl) => {
                  const key = fl.k ? `${v.name}.${fl.k}` : v.name;
                  return (
                    <div key={fl.k || "v"} className={`flex items-baseline justify-between gap-2 rounded px-1 py-0.5 transition-colors ${state(key)}`}>
                      {fl.k && <dt className="text-[11px] text-muted">{fl.k}</dt>}
                      <dd className={`min-w-0 truncate font-mono text-xs ${isPtr ? "text-ptr" : ""} ${fl.k ? "" : "w-full text-center text-base font-semibold"}`}>
                        {isPtr ? (v.target ? `${fl.v} → ${v.target}` : "NULL") : fl.v}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

export function StructLegend() {
  const items = [
    { cls: "border-active", label: "variable créée" },
    { cls: "border-swp bg-swp/20", label: "valeur modifiée" },
    { cls: "border-cmp bg-cmp/20", label: "valeur lue" },
  ];
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5">
          <span className={`size-3 rounded-sm border ${i.cls}`} />
          {i.label}
        </li>
      ))}
      <li className="flex items-center gap-1.5">
        <span className="font-mono text-[11px] font-semibold text-ptr">→</span>
        pointeur (adresse)
      </li>
    </ul>
  );
}
