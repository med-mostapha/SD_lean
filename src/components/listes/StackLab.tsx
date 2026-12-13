"use client";

import { useState } from "react";
import { stackOp, type StackOp } from "@/lib/scenarios/stack";
import { StackView } from "./StackView";

const VALUES = [100, 17, 42, 8, 25, 63, 4, 31];

type Item = { id: number; v: number };
type LogLine = { n: number; text: string; value?: string; error?: boolean; op: StackOp["op"] };

/** Free play with a stack: empiler / dépiler / sommet / estVide. */
export function StackLab() {
  const [items, setItems] = useState<Item[]>([]);
  const [count, setCount] = useState(0);
  const [log, setLog] = useState<LogLine[]>([]);
  const [popped, setPopped] = useState<Item | null>(null);

  const next = VALUES[count % VALUES.length];
  const run = (o: StackOp) => {
    const r = stackOp(
      items.map((i) => i.v),
      o,
    );
    if (!r.error && o.op === "empiler") {
      setItems([...items, { id: count, v: o.value }]);
      setCount(count + 1);
    }
    if (!r.error && o.op === "depiler") {
      setPopped(items[items.length - 1]);
      setItems(items.slice(0, -1));
    } else setPopped(null);
    setLog((l) => [{ n: (l[0]?.n ?? 0) + 1, text: r.text, value: r.value, error: r.error, op: o.op }, ...l].slice(0, 5));
  };

  const top = items[items.length - 1];
  const btn = "min-h-11 rounded-lg border border-line px-3 font-mono text-sm hover:border-muted";

  return (
    <div className="glass grid gap-4 rounded-xl p-4 sm:grid-cols-2 sm:p-5">
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className={btn} onClick={() => run({ op: "empiler", value: next })}>
            empiler(P, {next})
          </button>
          <button type="button" className={btn} onClick={() => run({ op: "depiler" })}>
            dépiler(P)
          </button>
          <button type="button" className={btn} onClick={() => run({ op: "sommet" })}>
            sommet(P)
          </button>
          <button type="button" className={btn} onClick={() => run({ op: "estVide" })}>
            estVide(P)
          </button>
        </div>
        <button
          type="button"
          className="min-h-11 text-sm text-muted underline-offset-4 hover:text-fg hover:underline"
          onClick={() => {
            setItems([]);
            setLog([]);
            setPopped(null);
          }}
        >
          Vider la pile
        </button>
        <ol className="space-y-1 font-mono text-sm" aria-live="polite" aria-label="Dernières opérations">
          {log.map((l, i) => (
            <li key={l.n} className={i === 0 ? "" : "opacity-60"}>
              {l.text}
              {l.value && <span className={l.error ? "text-swp" : "text-active"}> → {l.value}</span>}
            </li>
          ))}
        </ol>
      </div>
      <StackView
        items={items.map((i) => ({ id: `lab${i.id}`, label: String(i.v) }))}
        popped={popped ? { id: `out${popped.id}`, label: String(popped.v) } : undefined}
        marks={top && log[0]?.op === "sommet" ? { [`lab${top.id}`]: "read" } : {}}
      />
    </div>
  );
}
