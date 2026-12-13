"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { LNode, ListPtr, NodeMark } from "@/lib/scenarios/linkedList";

const nodeCls: Record<NodeMark | "none", string> = {
  none: "border-line",
  new: "border-active bg-active/10",
  active: "border-active bg-active/10",
  read: "border-cmp bg-cmp/15",
  freed: "border-dashed border-line opacity-50",
};

type Props = {
  nodes: LNode[];
  ptrs: ListPtr[];
  marks?: Record<string, NodeMark>;
  cell?: { id: string; field: "val" | "next" };
  link?: "suiv" | "prec";
  /** Show the pointer variables (with the address they hold) above the chain. */
  vars?: boolean;
  /** Text shown when there is no node. */
  empty?: string;
};

/** Arrow between two nodes: down on phones (vertical chain), right from md. */
function Arrow({ muted }: { muted?: boolean }) {
  return (
    <span aria-hidden className={`flex shrink-0 items-center justify-center self-center ${muted ? "text-muted" : "text-ptr"} h-6 w-6 md:h-auto md:w-7`}>
      <svg viewBox="0 0 24 24" className="size-5 rotate-90 md:rotate-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 12h17M14 6l6 6-6 6" />
      </svg>
    </span>
  );
}

function addrText(nodes: LNode[], to: string | null | undefined) {
  if (to === undefined) return "?";
  if (to === null) return "NULL";
  return String(nodes.find((n) => n.id === to)?.addr ?? "?");
}

/**
 * A singly linked chain of nodes [val | suiv] (or [val | prec] for a stack), with their addresses
 * and the pointers that point at them. Vertical on phones, horizontal from 768 px.
 */
export function ListView({ nodes, ptrs, marks = {}, cell, link = "suiv", vars = true, empty = "liste vide" }: Props) {
  const reduce = useReducedMotion();
  const tagsOf = (id: string) => ptrs.filter((p) => p.to === id).map((p) => p.name);
  const lastLinked = nodes.length > 0 && nodes[nodes.length - 1].next === null;

  return (
    <div className="space-y-4">
      {vars && ptrs.length > 0 && (
        <div className="flex flex-wrap gap-2" aria-label="Pointeurs">
          {ptrs.map((p) => (
            <motion.div layout={!reduce} key={p.name} className="rounded-lg border border-ptr/60 px-2.5 py-1.5 font-mono text-sm">
              <span className="font-semibold text-ptr">{p.name}</span>
              <span className="text-muted"> = </span>
              <span className={p.to === undefined ? "text-muted" : ""}>{addrText(nodes, p.to)}</span>
            </motion.div>
          ))}
        </div>
      )}

      <div className="flex flex-col items-center md:flex-row md:flex-wrap md:items-end md:justify-start md:gap-y-4">
        {nodes.length === 0 && <p className="py-6 font-mono text-sm text-muted">{empty} (NULL)</p>}
        <AnimatePresence initial={false} mode="popLayout">
          {nodes.map((n, k) => {
            const mark = marks[n.id] ?? "none";
            const tags = tagsOf(n.id);
            const linkedNext = n.next !== undefined && n.next !== null && nodes[k + 1]?.id === n.next;
            return (
              <motion.div
                key={n.id}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, scale: 0.85 }}
                animate={{ opacity: mark === "freed" ? 0.5 : 1, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.35 }}
                className="flex flex-col items-center md:flex-row md:items-end"
              >
                <div className="flex flex-col items-center">
                  <div className="flex min-h-6 flex-wrap justify-center gap-1">
                    {tags.map((t) => (
                      <span key={t} className="rounded bg-ptr/15 px-1.5 font-mono text-[11px] font-semibold text-ptr">
                        {t} ↓
                      </span>
                    ))}
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] text-muted">{mark === "freed" ? "libérée" : `@${n.addr}`}</p>
                  <div className={`mt-0.5 grid w-36 grid-cols-2 md:w-[7.5rem] overflow-hidden rounded-lg border-2 transition-colors ${nodeCls[mark]}`}>
                    <span className="border-r border-line/70 py-0.5 text-center text-[10px] text-muted">val</span>
                    <span className="py-0.5 text-center text-[10px] text-muted">{link}</span>
                    <span
                      className={`border-t border-r border-line/70 py-2 text-center font-mono text-base font-semibold transition-colors ${
                        cell?.id === n.id && cell.field === "val" ? "bg-swp/20" : ""
                      } ${n.val === null ? "text-muted" : ""}`}
                    >
                      {n.val ?? "?"}
                    </span>
                    <span
                      className={`border-t border-line/70 py-2 text-center font-mono text-sm transition-colors ${
                        cell?.id === n.id && cell.field === "next" ? "bg-swp/20" : ""
                      } ${n.next === undefined ? "text-muted" : n.next === null ? "text-swp" : "text-ptr"}`}
                    >
                      {addrText(nodes, n.next)}
                    </span>
                  </div>
                </div>
                {linkedNext ? <Arrow /> : k < nodes.length - 1 ? <span className="h-6 w-6 md:w-7" aria-hidden /> : null}
              </motion.div>
            );
          })}
        </AnimatePresence>
        {lastLinked && (
          <motion.div layout={!reduce} className="flex flex-col items-center md:flex-row md:items-end">
            <Arrow muted />
            <span className="py-2 font-mono text-sm font-semibold text-swp md:pb-3">NULL</span>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export function ListLegend() {
  const items = [
    { cls: "border-active bg-active/10", label: "nœud créé / pointé" },
    { cls: "border-swp bg-swp/20", label: "champ modifié" },
    { cls: "border-cmp bg-cmp/15", label: "valeur lue" },
    { cls: "border-dashed border-line", label: "nœud libéré" },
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
