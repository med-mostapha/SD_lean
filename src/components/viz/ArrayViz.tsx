"use client";

import { LayoutGroup, motion } from "motion/react";
import { useId } from "react";
import type { Frame, Mark, Pointer, Slot } from "@/lib/algorithms/types";
import { mergeTree } from "@/lib/algorithms/merge";

const spring = { type: "spring", stiffness: 420, damping: 34 } as const;

export const markClass: Record<Mark | "none", string> = {
  none: "bg-elev border-line text-fg",
  range: "bg-elev border-line text-fg",
  dim: "bg-elev border-line text-fg opacity-35",
  compare: "bg-cmp border-cmp text-bg",
  swap: "bg-swp border-swp text-bg",
  min: "bg-active border-active text-bg",
  sorted: "bg-ok border-ok text-bg",
  part: "bg-elev border-ok text-fg border-2",
};

/** Columns sized to the container so 12 cells still fit on a 360 px phone. */
export function gridStyle(n: number) {
  return {
    gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`,
    maxWidth: `${n * 3.75}rem`,
  };
}

function Cell({ slot, mark, n, layoutPrefix }: { slot: Slot; mark?: Mark; n: number; layoutPrefix: string }) {
  return (
    <div className="relative aspect-square">
      <div className="absolute inset-0 rounded-md border border-dashed border-line" />
      {slot && (
        <motion.div
          layoutId={`${layoutPrefix}-${slot.id}`}
          transition={spring}
          className={`absolute inset-0 grid place-items-center rounded-md border font-mono font-semibold transition-colors duration-200 ${markClass[mark ?? "none"]}`}
          style={{ fontSize: `min(1.05rem, ${40 / n}cqw)` }}
        >
          {slot.v}
        </motion.div>
      )}
    </div>
  );
}

function IndexRow({ n }: { n: number }) {
  return (
    <div className="mx-auto mt-1 grid w-full gap-1 sm:gap-1.5" style={gridStyle(n)} aria-hidden>
      {Array.from({ length: n }, (_, k) => (
        <span key={k} className="text-center font-mono text-[10px] text-muted sm:text-xs">
          {k}
        </span>
      ))}
    </div>
  );
}

function PointerRow({ n, pointers, row, prefix }: { n: number; pointers: Pointer[]; row: string; prefix: string }) {
  const byCol: Pointer[][] = Array.from({ length: n }, () => []);
  for (const p of pointers) if ((p.row ?? "T") === row && p.index >= 0 && p.index < n) byCol[p.index].push(p);
  return (
    <div className="mx-auto grid min-h-9 w-full gap-1 sm:gap-1.5" style={gridStyle(n)}>
      {byCol.map((ps, k) => (
        <div key={k} className="flex flex-col items-center">
          {ps.map((p) => (
            <motion.span
              key={p.name}
              layoutId={`${prefix}-ptr-${row}-${p.name}`}
              transition={spring}
              className="flex flex-col items-center font-mono text-[10px] font-semibold leading-tight text-ptr sm:text-xs"
            >
              <span aria-hidden>▲</span>
              {p.name}
            </motion.span>
          ))}
        </div>
      ))}
    </div>
  );
}

function MergeTreeView({ n, frame }: { n: number; frame: Frame }) {
  const m = frame.merge!;
  const nodes = mergeTree(n);
  const depth = Math.max(...nodes.map((x) => x.depth)) + 1;
  return (
    <div className="mt-4">
      <p className="mb-2 text-xs text-muted">Appels récursifs Tri_Fusion(T, deb, fin)</p>
      <div className="mx-auto grid w-full gap-x-1 gap-y-1.5 sm:gap-x-1.5" style={{ ...gridStyle(n), gridTemplateRows: `repeat(${depth}, auto)` }}>
        {nodes.map((node) => {
          const state =
            m.active === node.key ? "active" : m.stack.includes(node.key) ? "stack" : m.done.includes(node.key) ? "done" : "todo";
          const cls = {
            active: "bg-active border-active",
            stack: "bg-transparent border-ptr border-2",
            done: "bg-ok/60 border-ok",
            todo: "bg-transparent border-line",
          }[state];
          return (
            <div
              key={node.key}
              title={`Tri_Fusion(T, ${node.deb}, ${node.fin})`}
              className={`h-2.5 rounded-sm border transition-colors duration-200 ${cls}`}
              style={{ gridColumn: `${node.deb + 1} / ${node.fin + 2}`, gridRow: node.depth + 1 }}
            />
          );
        })}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
        <li className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-sm bg-active" /> appel en cours</li>
        <li className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-sm border-2 border-ptr" /> en attente (pile)</li>
        <li className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-sm bg-ok/60" /> déjà trié</li>
      </ul>
    </div>
  );
}

/** Renders one frame of a sort: the array T, the lifted value (insertion), T1 and the call tree (fusion). */
export function ArrayViz({ frame, name = "T" }: { frame: Frame; name?: string }) {
  const id = useId();
  const prefix = `viz${id}`;
  const n = frame.array.length;
  const hasKey = frame.key !== undefined;

  return (
    <LayoutGroup id={prefix}>
      <div className="w-full" style={{ containerType: "inline-size" }}>
        {hasKey && (
          <div className="mb-2 flex items-center gap-2">
          <span className="w-7 shrink-0 font-mono text-[10px] text-muted" title="valeur à insérer">val</span>
          <div className="mx-auto grid w-full gap-1 sm:gap-1.5" style={gridStyle(n)}>
            {Array.from({ length: n }, (_, k) => (
              <div key={k} className="relative aspect-square">
                {frame.key && frame.key.index === k && (
                  <motion.div
                    layoutId={`${prefix}-${frame.key.item.id}`}
                    transition={spring}
                    className={`absolute inset-0 grid place-items-center rounded-md border font-mono font-semibold ${markClass.min}`}
                    style={{ fontSize: `min(1.05rem, ${40 / n}cqw)` }}
                  >
                    {frame.key.item.v}
                  </motion.div>
                )}
              </div>
            ))}
          </div>
          </div>
        )}

        <div className="flex items-center gap-2">
          <span className="w-7 shrink-0 font-mono text-xs text-muted">{name}</span>
          <div className="mx-auto grid w-full gap-1 sm:gap-1.5" style={gridStyle(n)}>
            {frame.array.map((slot, k) => (
              <Cell key={k} slot={slot} mark={frame.marks[k]} n={n} layoutPrefix={prefix} />
            ))}
          </div>
        </div>
        <div className="flex gap-2">
          <span className="w-7 shrink-0" />
          <div className="w-full">
            <IndexRow n={n} />
            <PointerRow n={n} pointers={frame.pointers} row="T" prefix={prefix} />
          </div>
        </div>

        {frame.merge && (
          <>
            <div className="mt-3 flex items-center gap-2">
              <span className="w-7 shrink-0 font-mono text-xs text-muted">T1</span>
              <div className="mx-auto grid w-full gap-1 sm:gap-1.5" style={gridStyle(n)}>
                {frame.merge.t1.map((slot, k) => (
                  <Cell key={k} slot={slot} mark={frame.merge!.t1Marks[k]} n={n} layoutPrefix={prefix} />
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <span className="w-7 shrink-0" />
              <div className="w-full">
                <IndexRow n={n} />
                <PointerRow n={n} pointers={frame.pointers} row="T1" prefix={prefix} />
              </div>
            </div>
            <div className="flex gap-2">
              <span className="w-7 shrink-0" />
              <div className="w-full">
                <MergeTreeView n={n} frame={frame} />
              </div>
            </div>
          </>
        )}
      </div>
    </LayoutGroup>
  );
}
