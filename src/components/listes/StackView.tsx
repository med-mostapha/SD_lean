"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { StackItem, StackMark } from "@/lib/scenarios/stack";

const itemCls: Record<StackMark | "none", string> = {
  none: "border-line bg-elev",
  new: "border-active bg-active/10",
  active: "border-active bg-active/10",
  read: "border-cmp bg-cmp/15",
  out: "border-swp bg-swp/15",
};

/** A pile drawn bottom-up (sommet at the top), like a stack of plates. Pushed items drop in from above, popped ones leave upwards. */
export function StackView({
  items,
  marks = {},
  popped,
  title = "P",
  emptyText = "pile vide",
  width = "w-44",
  topLabel = true,
}: {
  items: StackItem[];
  marks?: Record<string, StackMark>;
  popped?: StackItem;
  title?: string;
  emptyText?: string;
  width?: string;
  /** "← sommet" label on the right of the top item (off when piles sit side by side). */
  topLabel?: boolean;
}) {
  const reduce = useReducedMotion();
  const shown = [...items].reverse();
  return (
    <div className="flex items-end justify-center gap-4">
      <div className={`flex flex-col items-center ${width}`}>
        <div className="flex min-h-14 w-full flex-col justify-end">
          <AnimatePresence>
            {popped && (
              <motion.div
                key={`out-${popped.id}`}
                initial={reduce ? false : { opacity: 1, y: 30 }}
                animate={{ opacity: 0.85, y: 0 }}
                className={`rounded-lg border-2 border-dashed px-3 py-1.5 text-center font-mono text-sm ${itemCls.out}`}
              >
                {popped.label} <span className="text-xs text-muted">sorti</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="mt-2 flex min-h-24 w-full flex-col gap-1.5 rounded-b-xl border-x-2 border-b-2 border-muted/50 p-1.5" role="list" aria-label={`Pile ${title}, du sommet vers le bas`}>
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((it, k) => (
              <motion.div
                key={it.id}
                role="listitem"
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, y: -40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -40 }}
                transition={{ duration: 0.35 }}
                className={`relative rounded-lg border-2 ${topLabel ? "px-3" : "px-1 sm:px-3"} py-2 text-center transition-colors ${itemCls[marks[it.id] ?? "none"]}`}
              >
                <span className={`font-mono font-semibold ${topLabel ? "text-base" : "text-sm sm:text-base"}`}>{it.label}</span>
                {it.sub && <span className="block font-mono text-[11px] text-muted">{it.sub}</span>}
                {k === 0 && topLabel && <span className="absolute top-1/2 left-full ml-2 -translate-y-1/2 text-xs whitespace-nowrap text-ptr">← sommet</span>}
              </motion.div>
            ))}
          </AnimatePresence>
          {items.length === 0 && <p className="m-auto py-4 font-mono text-xs text-muted">{emptyText}</p>}
        </div>
        <p className="mt-1.5 font-mono text-xs text-muted">{title}</p>
      </div>
    </div>
  );
}

export function StackLegend() {
  const items = [
    { cls: "border-active bg-active/10", label: "élément ajouté / en cours" },
    { cls: "border-cmp bg-cmp/15", label: "sommet consulté" },
    { cls: "border-swp bg-swp/15 border-dashed", label: "élément retiré" },
  ];
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5">
          <span className={`size-3 rounded-sm border ${i.cls}`} />
          {i.label}
        </li>
      ))}
    </ul>
  );
}
