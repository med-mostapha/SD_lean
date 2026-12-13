"use client";

import { motion } from "motion/react";
import type { Frame, Item, Mark } from "@/lib/algorithms/types";

const fill: Record<Mark | "none", string> = {
  none: "var(--muted)",
  range: "var(--muted)",
  dim: "color-mix(in oklab, var(--muted) 35%, transparent)",
  compare: "var(--cmp)",
  swap: "var(--swp)",
  min: "var(--active)",
  sorted: "var(--ok)",
  part: "color-mix(in oklab, var(--ok) 55%, var(--muted))",
};

const T_H = 7; // rem, height of the T row
const T1_H = 3; // rem, height of the T1 row (fusion)
const GAP = 0.75; // rem between the rows

type Placed = { item: Item; col: number; inT1: boolean; mark: Mark | "none" };

/**
 * Compact bar view of a sort frame (comparison page).
 * Each bar is positioned by an explicit x / y / height animation (not a shared layout
 * animation), so very fast playback can never leave a bar stuck mid-way.
 */
export function BarsViz({ frame, max }: { frame: Frame; max: number }) {
  const n = frame.array.length;
  const placed: Placed[] = [];
  frame.array.forEach((s, k) => s && placed.push({ item: s, col: k, inT1: false, mark: frame.marks[k] ?? "none" }));
  if (frame.key) placed.push({ item: frame.key.item, col: frame.key.index, inT1: false, mark: "min" });
  frame.merge?.t1.forEach((s, k) => s && placed.push({ item: s, col: k, inT1: true, mark: frame.merge!.t1Marks[k] ?? "none" }));
  placed.sort((a, b) => a.item.id - b.item.id); // stable DOM order

  const hasT1 = !!frame.merge;
  const total = hasT1 ? T_H + GAP + T1_H : T_H;

  return (
    <div>
      <div className="relative" style={{ height: `${total}rem` }}>
        {hasT1 && (
          <div className="absolute inset-x-0 bottom-0 border-t border-dashed border-line" style={{ height: `${T1_H}rem` }} />
        )}
        {placed.map((p) => {
          const ratio = Math.max(0.06, p.item.v / max);
          return (
            <motion.div
              key={p.item.id}
              className="absolute bottom-0 left-0 px-px sm:px-0.5"
              style={{ width: `${100 / n}%` }}
              initial={false}
              animate={{
                x: `${p.col * 100}%`,
                y: hasT1 && !p.inT1 ? `-${T1_H + GAP}rem` : "0rem",
                height: `${ratio * (p.inT1 ? T1_H : T_H)}rem`,
              }}
              transition={{ duration: 0.16, ease: "easeOut" }}
            >
              <div className="h-full rounded-t-[2px] transition-colors duration-150" style={{ backgroundColor: fill[p.mark] }} />
            </motion.div>
          );
        })}
      </div>
      {hasT1 && <p className="mt-1 font-mono text-[10px] text-muted">en bas : T1 (tableau temporaire)</p>}
    </div>
  );
}
