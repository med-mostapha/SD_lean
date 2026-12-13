"use client";

import { motion } from "motion/react";
import { useId } from "react";
import type { MatrixFrame } from "@/lib/scenarios/arrays";

const CELL_W = 46;
const CELL_H = 34;
const GAP = 8;
const T_X = 4;
const PA_X = 78; // pointer array
const PA_W = 58;
const ROW_X = 172;
const TOP = 22;

/** Slide 23: T → array of int* → one row of int per T[i]. Scales with its viewBox. */
export function MatrixView({ frame }: { frame: MatrixFrame }) {
  const mid = useId().replace(/:/g, "");
  const { rows, cols } = frame;
  const rowY = (i: number) => TOP + i * (CELL_H + GAP);
  const width = ROW_X + cols * CELL_W + 4;
  const height = TOP + rows * (CELL_H + GAP);
  const paVisible = frame.ptrArray !== "none";
  const paFreed = frame.ptrArray === "freed";

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="mx-auto block w-full max-w-xl" role="img" aria-label="Schéma mémoire du double tableau T">
      <defs>
        <marker id={mid} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--ptr)" />
        </marker>
        <marker id={`${mid}-d`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--swp)" />
        </marker>
      </defs>

      {/* T (int **) */}
      <text x={T_X + 26} y={TOP - 8} textAnchor="middle" className="fill-muted font-mono text-[10px]">
        T (int**)
      </text>
      <rect x={T_X} y={TOP} width={52} height={CELL_H} rx={6} className="fill-elev stroke-line" strokeWidth={1} />
      <text x={T_X + 26} y={TOP + CELL_H / 2 + 4} textAnchor="middle" className={`font-mono text-[12px] font-semibold ${frame.tState === "garbage" ? "fill-muted" : "fill-ptr"}`}>
        {frame.tState === "garbage" ? "?" : "•"}
      </text>
      {frame.tState !== "garbage" && (
        <motion.path
          key={`t-${frame.tState}`}
          d={`M ${T_X + 40} ${TOP + CELL_H / 2} L ${PA_X - 3} ${TOP + CELL_H / 2}`}
          stroke={frame.tState === "dangling" ? "var(--swp)" : "var(--ptr)"}
          strokeDasharray={frame.tState === "dangling" ? "4 3" : undefined}
          strokeWidth={2}
          fill="none"
          markerEnd={`url(#${mid}${frame.tState === "dangling" ? "-d" : ""})`}
          initial={frame.tState === "dangling" ? { opacity: 0 } : { pathLength: 0 }}
          animate={frame.tState === "dangling" ? { opacity: 1 } : { pathLength: 1 }}
          transition={{ duration: 0.4 }}
        />
      )}

      {/* Array of pointers (int*) */}
      <motion.g initial={false} animate={{ opacity: paVisible ? (paFreed ? 0.4 : 1) : 0 }} transition={{ duration: 0.3 }}>
        <text x={PA_X + PA_W / 2} y={TOP - 8} textAnchor="middle" className="fill-muted font-mono text-[10px]">
          int*[{rows}]
        </text>
        {Array.from({ length: rows }, (_, i) => {
          const focus = frame.focus?.row === i;
          return (
            <g key={i}>
              <rect
                x={PA_X}
                y={rowY(i)}
                width={PA_W}
                height={CELL_H}
                rx={4}
                className={focus ? "fill-active/15 stroke-active" : "fill-elev stroke-line"}
                strokeWidth={focus ? 2 : 1}
                strokeDasharray={paFreed ? "4 3" : undefined}
              />
              <text x={PA_X + PA_W / 2} y={rowY(i) + CELL_H / 2 + 4} textAnchor="middle" className="fill-fg font-mono text-[11px]">
                T[{i}]
              </text>
            </g>
          );
        })}
      </motion.g>

      {/* Column numbers of the rows */}
      <motion.g initial={false} animate={{ opacity: frame.rowState.some((r) => r !== "none") ? 1 : 0 }}>
        {Array.from({ length: cols }, (_, j) => (
          <text key={j} x={ROW_X + j * CELL_W + CELL_W / 2} y={TOP - 8} textAnchor="middle" className="fill-muted font-mono text-[11px]">
            [{j}]
          </text>
        ))}
      </motion.g>

      {/* Rows */}
      {Array.from({ length: rows }, (_, i) => {
        const st = frame.rowState[i];
        const y = rowY(i);
        return (
          <motion.g key={i} initial={false} animate={{ opacity: st === "none" ? 0 : st === "freed" ? 0.35 : 1 }} transition={{ duration: 0.35 }}>
            {st !== "none" && (
              <motion.path
                key={`a-${i}-${st}`}
                d={`M ${PA_X + PA_W - 6} ${y + CELL_H / 2} L ${ROW_X - 3} ${y + CELL_H / 2}`}
                stroke={st === "freed" ? "var(--swp)" : "var(--ptr)"}
                strokeDasharray={st === "freed" ? "4 3" : undefined}
                strokeWidth={2}
                fill="none"
                markerEnd={`url(#${mid}${st === "freed" ? "-d" : ""})`}
                initial={st === "freed" ? { opacity: 0 } : { pathLength: 0 }}
                animate={st === "freed" ? { opacity: 1 } : { pathLength: 1 }}
                transition={{ duration: 0.35 }}
              />
            )}
            {Array.from({ length: cols }, (_, j) => {
              const v = frame.values[i][j];
              const focus = frame.focus?.cell?.[0] === i && frame.focus.cell[1] === j;
              return (
                <g key={j}>
                  <rect
                    x={ROW_X + j * CELL_W}
                    y={y}
                    width={CELL_W}
                    height={CELL_H}
                    className={focus ? "fill-swp/20 stroke-swp" : "fill-elev stroke-line"}
                    strokeWidth={focus ? 2 : 1}
                    strokeDasharray={st === "freed" ? "4 3" : undefined}
                  />
                  <text
                    x={ROW_X + j * CELL_W + CELL_W / 2}
                    y={y + CELL_H / 2 + 4}
                    textAnchor="middle"
                    className={`font-mono text-[13px] ${v !== null ? "fill-fg font-semibold" : "fill-muted"}`}
                  >
                    {v !== null ? v : "?"}
                  </text>
                </g>
              );
            })}
          </motion.g>
        );
      })}
    </svg>
  );
}
