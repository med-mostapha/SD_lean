"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { markSectionDone } from "@/lib/progress";

const T = [10, 20, 30, 40];
const d = 1000;
const t = 4;

/** Slides 27–28: T[i] occupies the bytes d + i·t … d + (i+1)·t − 1. */
export function AddressCalc() {
  const [i, setI] = useState(2);
  const start = d + i * t;

  return (
    <div className="glass space-y-5 rounded-xl p-4 sm:p-5">
      <p className="font-mono text-sm">
        int T[4] = {"{"}10, 20, 30, 40{"}"}; <span className="text-muted">{"// d = 1000, t = 4 octets"}</span>
      </p>

      <div>
        <p className="mb-2 text-sm text-muted">Choisis un élément :</p>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Indice i">
          {T.map((_, k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={i === k}
              onClick={() => {
                setI(k);
                markSectionDone("pointeurs", "memoire");
              }}
              className={`min-h-11 min-w-14 rounded-lg border px-3 font-mono text-sm transition-colors ${i === k ? "border-active bg-active text-bg" : "border-line hover:border-muted"}`}
            >
              T[{k}]
            </button>
          ))}
        </div>
      </div>

      {/* Bytes of memory: 4 groups of 4 bytes. */}
      <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
        {T.map((v, k) => {
          const on = k === i;
          return (
            <div key={k} className="min-w-0">
              <div className={`rounded-lg border p-1 transition-colors duration-300 ${on ? "border-active bg-active/10" : "border-line"}`}>
                <p className={`text-center font-mono text-sm font-semibold ${on ? "text-active" : ""}`}>{v}</p>
                <div className="mt-1 grid grid-cols-4 gap-0.5">
                  {Array.from({ length: t }, (_, b) => (
                    <motion.span
                      key={b}
                      initial={false}
                      animate={{ opacity: on ? 1 : 0.35, scaleY: on ? 1 : 0.6 }}
                      transition={{ delay: on ? b * 0.06 : 0 }}
                      className={`h-3 rounded-[2px] ${on ? "bg-active" : "bg-muted"}`}
                      title={`octet ${d + k * t + b}`}
                    />
                  ))}
                </div>
              </div>
              <p className="mt-1 text-center font-mono text-[10px] text-muted sm:text-[11px]">{d + k * t}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-lg border border-line bg-bg p-3 font-mono text-sm leading-7">
        <p>
          adresse de T[{i}] = d + i × t = {d} + {i} × {t} = <span className="font-semibold text-active">{start}</span>
        </p>
        <p className="text-muted">
          T[{i}] occupe les cases {start} → {start + t - 1}
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[18rem] text-left text-sm">
          <thead className="text-muted">
            <tr className="border-b border-line">
              <th className="py-2 pr-3 font-medium">Élément</th>
              <th className="py-2 pr-3 font-medium">Calcul d&apos;adresse</th>
              <th className="py-2 font-medium">Cases mémoire occupées</th>
            </tr>
          </thead>
          <tbody className="font-mono">
            {T.map((_, k) => (
              <tr key={k} className={`border-b border-line/60 transition-colors ${k === i ? "bg-active/10" : ""}`}>
                <td className="py-2 pr-3">T[{k}]</td>
                <td className="py-2 pr-3">
                  d + {k}×4 = {d + k * t}
                </td>
                <td className="py-2">
                  {d + k * t} → {d + k * t + t - 1}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
