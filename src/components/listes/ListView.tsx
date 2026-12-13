"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { LNode, ListPtr, NodeMark } from "@/lib/scenarios/linkedList";

const nodeCls: Record<NodeMark | "none", string> = {
  none: "border-line",
  new: "border-active bg-active/10",
  active: "border-active bg-active/10",
  read: "border-cmp bg-cmp/15",
  freed: "border-dashed border-line opacity-50",
  lost: "border-dashed border-swp/70",
};

type Props = {
  nodes: LNode[];
  ptrs: ListPtr[];
  marks?: Record<string, NodeMark>;
  cell?: { id: string; field: "val" | "next" | "prev" };
  link?: "suiv" | "prec";
  /** Show the pointer variables (with the address they hold) above the chain. */
  vars?: boolean;
  /** Text shown when there is no node. */
  empty?: string;
  /** Extra tags under a node (e.g. "Mil"), by node id. */
  extraTags?: Record<string, string[]>;
};

const ARROW = "M3 12h17M14 6l6 6-6 6";

/** Connector between two nodes: down on phones (vertical chain), right from md. Doubly linked: a forward and a backward arrow. */
function Connector({ fwd, back, doubly, muted }: { fwd: boolean; back: boolean; doubly: boolean; muted?: boolean }) {
  const color = muted ? "text-muted" : "text-ptr";
  if (!doubly) {
    return (
      <span aria-hidden className={`flex h-6 w-6 shrink-0 items-center justify-center self-center md:h-auto md:w-7 ${color}`}>
        {fwd && (
          <svg viewBox="0 0 24 24" className="size-5 rotate-90 md:rotate-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d={ARROW} />
          </svg>
        )}
      </span>
    );
  }
  return (
    <span aria-hidden className="flex h-7 w-10 shrink-0 flex-row items-center justify-center gap-0.5 self-center md:h-10 md:w-6 md:flex-col">
      <svg viewBox="0 0 24 24" className={`size-4 rotate-90 md:rotate-0 ${fwd ? "text-ptr" : "opacity-0"}`} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d={ARROW} />
      </svg>
      <svg viewBox="0 0 24 24" className={`size-4 -rotate-90 md:rotate-180 ${back ? "text-ptr" : "opacity-0"}`} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d={ARROW} />
      </svg>
    </span>
  );
}

function addrText(nodes: LNode[], to: string | null | undefined) {
  if (to === undefined) return "?";
  if (to === null) return "NULL";
  return String(nodes.find((n) => n.id === to)?.addr ?? "?");
}

const linkCls = (to: string | null | undefined) => (to === undefined ? "text-muted" : to === null ? "text-swp" : "text-ptr");

/**
 * A linked chain of nodes [val | suiv] (or [val | prec] for a stack, or [prec | val | suiv] for a doubly
 * linked list), with their addresses and the pointers that point at them. Vertical on phones, horizontal from 768 px.
 */
export function ListView({ nodes, ptrs, marks = {}, cell, link = "suiv", vars = true, empty = "liste vide", extraTags = {} }: Props) {
  const reduce = useReducedMotion();
  const tagsOf = (id: string) => [...ptrs.filter((p) => p.to === id).map((p) => p.name), ...(extraTags[id] ?? [])];
  const doubly = nodes.some((n) => "prev" in n);
  const last = nodes[nodes.length - 1];
  const lastLinked = nodes.length > 0 && last.next === null;
  const circular = nodes.length > 0 && last.next === nodes[0].id;
  const hl = (id: string, f: "val" | "next" | "prev") => (cell?.id === id && cell.field === f ? "bg-swp/20" : "");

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
            const nextNode = nodes[k + 1];
            const fwd = n.next !== undefined && n.next !== null && nextNode?.id === n.next;
            const back = !!nextNode && nextNode.prev === n.id;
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
                  <div className="flex min-h-6 max-w-44 flex-wrap justify-center gap-1">
                    {tags.map((t) => (
                      <span key={t} className="rounded bg-ptr/15 px-1.5 font-mono text-[11px] font-semibold text-ptr">
                        {t} ↓
                      </span>
                    ))}
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] text-muted">{mark === "freed" ? "libérée" : mark === "lost" ? `@${n.addr} · perdu` : `@${n.addr}`}</p>
                  <div
                    className={`mt-0.5 grid overflow-hidden rounded-lg border-2 transition-colors ${nodeCls[mark]} ${
                      doubly ? "w-44 grid-cols-3 md:w-32" : "w-36 grid-cols-2 md:w-[7.5rem]"
                    }`}
                  >
                    {doubly && <span className="border-r border-line/70 py-0.5 text-center text-[10px] text-muted">prec</span>}
                    <span className="border-r border-line/70 py-0.5 text-center text-[10px] text-muted">val</span>
                    <span className="py-0.5 text-center text-[10px] text-muted">{link}</span>
                    {doubly && (
                      <span className={`border-t border-r border-line/70 py-2 text-center font-mono text-xs transition-colors ${hl(n.id, "prev")} ${linkCls(n.prev)}`}>
                        {addrText(nodes, n.prev)}
                      </span>
                    )}
                    <span
                      className={`border-t border-r border-line/70 py-2 text-center font-mono text-base font-semibold transition-colors ${hl(n.id, "val")} ${
                        n.val === null ? "text-muted" : ""
                      }`}
                    >
                      {n.val ?? "?"}
                    </span>
                    <span className={`border-t border-line/70 py-2 text-center font-mono transition-colors ${doubly ? "text-xs" : "text-sm"} ${hl(n.id, "next")} ${linkCls(n.next)}`}>
                      {addrText(nodes, n.next)}
                    </span>
                  </div>
                </div>
                {k < nodes.length - 1 && <Connector fwd={fwd} back={back} doubly={doubly} />}
              </motion.div>
            );
          })}
        </AnimatePresence>
        {lastLinked && (
          <motion.div layout={!reduce} className="flex flex-col items-center md:flex-row md:items-end">
            <Connector fwd back={false} doubly={false} muted />
            <span className="py-2 font-mono text-sm font-semibold text-swp md:pb-3">NULL</span>
          </motion.div>
        )}
      </div>
      {circular && (
        <p className="text-xs text-muted">
          ↺ Liste circulaire : le <span className="font-mono">suiv</span> du dernier ({last.val}) est la tête ({nodes[0].val})
          {nodes[0].prev === last.id && (
            <>
              , et le <span className="font-mono">prec</span> de la tête est le dernier
            </>
          )}
          .
        </p>
      )}
    </div>
  );
}

export function ListLegend({ doubly = false }: { doubly?: boolean }) {
  const items = [
    { cls: "border-active bg-active/10", label: "nœud créé / pointé" },
    { cls: "border-swp bg-swp/20", label: "champ modifié" },
    { cls: "border-cmp bg-cmp/15", label: "valeur lue" },
    { cls: "border-dashed border-line", label: "nœud libéré" },
    ...(doubly ? [{ cls: "border-dashed border-swp/70", label: "nœud perdu (inaccessible)" }] : []),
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
        {doubly ? "lien suiv" : "pointeur (adresse)"}
      </li>
      {doubly && (
        <li className="flex items-center gap-1.5">
          <span className="font-mono text-[11px] font-semibold text-ptr">←</span>
          lien prec
        </li>
      )}
    </ul>
  );
}
