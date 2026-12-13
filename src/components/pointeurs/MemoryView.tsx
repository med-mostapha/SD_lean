"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import type { CellState, MemCell, MemFrame } from "@/lib/scenarios/memory";

const boxClass: Record<CellState | "none", string> = {
  none: "border-line bg-elev",
  new: "border-active bg-active/10",
  changed: "border-swp bg-swp/15",
  read: "border-cmp bg-cmp/15",
  garbage: "border-line bg-elev",
  freed: "border-dashed border-line bg-transparent opacity-50",
};

type Path = { key: string; d: string; dangling: boolean };

/** Offset of `el` inside `root`, ignoring CSS transforms (so enter animations don't move the arrows). */
function offsetIn(el: HTMLElement, root: HTMLElement) {
  let x = 0;
  let y = 0;
  let cur: HTMLElement | null = el;
  while (cur && cur !== root) {
    x += cur.offsetLeft;
    y += cur.offsetTop;
    cur = cur.offsetParent as HTMLElement | null;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

function arrowPath(root: HTMLElement, from: string, to: string) {
  const a = root.querySelector<HTMLElement>(`[data-box="${from}"]`);
  const b = root.querySelector<HTMLElement>(`[data-box="${to}"]`);
  if (!a || !b) return null;
  const s = offsetIn(a, root);
  const t = offsetIn(b, root);
  const sy = s.y + s.h / 2;
  const ty = t.y + t.h / 2;
  if (t.x >= s.x + s.w + 16) {
    // target on the right
    const x1 = s.x + s.w;
    const x2 = t.x - 2;
    const c = (x2 - x1) / 2;
    return `M ${x1} ${sy} C ${x1 + c} ${sy}, ${x2 - c} ${ty}, ${x2} ${ty}`;
  }
  if (t.x + t.w <= s.x - 16) {
    // target on the left
    const x1 = s.x;
    const x2 = t.x + t.w + 2;
    const c = (x1 - x2) / 2;
    return `M ${x1} ${sy} C ${x1 - c} ${sy}, ${x2 + c} ${ty}, ${x2} ${ty}`;
  }
  // same column: loop on the right side
  const x1 = s.x + s.w;
  const x2 = t.x + t.w + 2;
  const out = Math.max(x1, x2) + 22 + Math.min(18, Math.abs(ty - sy) / 8);
  return `M ${x1} ${sy} C ${out} ${sy}, ${out} ${ty}, ${x2} ${ty}`;
}

function Cell({ c }: { c: MemCell }) {
  const isPtr = c.type?.includes("*");
  const state = c.state ?? "none";
  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="w-[4.5rem]"
    >
      <p className={`mb-0.5 truncate font-mono text-sm leading-tight font-semibold ${state === "freed" ? "text-muted line-through" : ""}`}>
        {c.name}
        {c.aliases && c.aliases.length > 0 && <span className="font-normal text-ptr"> ≡ {c.aliases.join(", ")}</span>}
      </p>
      <div
        data-box={c.id}
        className={`relative grid h-11 place-items-center overflow-hidden rounded-lg border font-mono text-sm font-semibold transition-colors duration-300 ${boxClass[state]}`}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={c.value}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.25 }}
            className={state === "garbage" || c.value === "?" ? "text-muted" : isPtr ? "text-ptr" : ""}
          >
            {c.value}
          </motion.span>
        </AnimatePresence>
      </div>
      <p className="mt-0.5 flex justify-between font-mono text-[10px] text-muted">
        <span>{c.type}</span>
        <span>{state === "freed" ? "libérée" : `@${c.addr}`}</span>
      </p>
    </motion.div>
  );
}

/** Memory diagram of a frame: one box per region (main, a function call, the heap), pointer arrows between cells. */
export function MemoryView({ frame }: { frame: MemFrame }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [paths, setPaths] = useState<Path[]>([]);
  const markerId = `arrow${useId().replace(/:/g, "")}`;

  const regions: string[] = [];
  for (const c of frame.cells) if (!regions.includes(c.region)) regions.push(c.region);

  // Measure the arrows after layout. The ResizeObserver callback also runs once right after observe().
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () =>
      setPaths(
        frame.arrows.flatMap((a) => {
          const d = arrowPath(root, a.from, a.to);
          return d ? [{ key: `${a.from}->${a.to}`, d, dangling: !!a.dangling }] : [];
        }),
      );
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    for (const el of root.querySelectorAll("[data-region]")) ro.observe(el);
    return () => ro.disconnect();
  }, [frame]);

  return (
    <div ref={rootRef} className="relative">
      {regions.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted">La mémoire est vide pour l&apos;instant.</p>
      ) : (
        <div className="flex flex-wrap items-start gap-x-10 gap-y-4 pr-8">
          {regions.map((r) => {
            const isHeap = r.startsWith("Tas");
            return (
              <motion.section
                key={r}
                data-region={r}
                layout="position"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`rounded-xl border p-3 ${isHeap ? "border-dashed border-muted/50" : "border-line"}`}
              >
                <h4 className="mb-2 w-0 min-w-full font-mono text-xs leading-snug text-muted">{r}</h4>
                <div className="space-y-3">
                  {frame.cells
                    .filter((c) => c.region === r)
                    .map((c) => (
                      <Cell key={c.id} c={c} />
                    ))}
                </div>
              </motion.section>
            );
          })}
        </div>
      )}
      <svg className="pointer-events-none absolute inset-0 size-full overflow-visible" aria-hidden>
        <defs>
          <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--ptr)" />
          </marker>
          <marker id={`${markerId}-d`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--swp)" />
          </marker>
        </defs>
        {paths.map((p) => (
          <motion.path
            key={`${p.key}${p.dangling ? "-d" : ""}`}
            d={p.d}
            fill="none"
            stroke={p.dangling ? "var(--swp)" : "var(--ptr)"}
            strokeWidth={2}
            strokeDasharray={p.dangling ? "5 4" : undefined}
            markerEnd={`url(#${markerId}${p.dangling ? "-d" : ""})`}
            // pathLength animates stroke-dasharray, so a dashed (dangling) arrow only fades in.
            initial={p.dangling ? { opacity: 0 } : { pathLength: 0, opacity: 0 }}
            animate={p.dangling ? { opacity: 1 } : { pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
          />
        ))}
      </svg>
    </div>
  );
}

export function MemoryLegend() {
  const items = [
    { cls: "border-active bg-active/10", label: "case créée" },
    { cls: "border-swp bg-swp/15", label: "valeur modifiée" },
    { cls: "border-cmp bg-cmp/15", label: "valeur lue" },
    { cls: "border-dashed border-line", label: "mémoire libérée" },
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
        <span className="h-0.5 w-4 bg-ptr" />
        pointeur (contient une adresse)
      </li>
      <li className="flex items-center gap-1.5">
        <span className="w-4 border-t-2 border-dashed border-swp" />
        pointeur pendant
      </li>
    </ul>
  );
}
