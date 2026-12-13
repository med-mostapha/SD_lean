"use client";

import { useEffect, useId, useRef, useState } from "react";

export type Series = { id: string; label: string; color: string; f: (x: number) => number };

type Props = {
  series: Series[];
  xMin: number;
  xMax: number;
  /** "log": logarithmic y axis (values below 1 are drawn at 1). */
  yScale?: "lin" | "log";
  /** Upper bound of the y axis; defaults to the largest value. */
  yMax?: number;
  xLabel?: string;
  /** Shaded zone x ≥ from, with a dashed line and a label (e.g. n₀). */
  zone?: { from: number; label: string };
  ariaLabel: string;
  formatY?: (y: number) => string;
  /** Extra line in the tooltip for the hovered x. */
  tooltipExtra?: (x: number) => React.ReactNode;
  /** x values shown in the table view. */
  tableXs: number[];
};

const fmt = (y: number) => (Number.isInteger(y) ? y.toLocaleString("fr-FR") : y.toLocaleString("fr-FR", { maximumFractionDigits: 1 }));

function niceTicks(max: number, count = 4) {
  const raw = max / count;
  const p = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw) ?? raw;
  const ticks: number[] = [];
  for (let v = 0; v <= max + 1e-9; v += step) ticks.push(v);
  return ticks;
}

/**
 * Line chart drawn at its real pixel width (text never shrinks on phones):
 * recessive grid, 2px lines, direct labels at the line ends, legend, hover crosshair + tooltip, table view.
 */
export function LineChart({ series, xMin, xMax, yScale = "lin", yMax, xLabel = "n", zone, ariaLabel, formatY = fmt, tooltipExtra, tableXs }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [hover, setHover] = useState<number | null>(null);
  const clipId = `clip${useId().replace(/:/g, "")}`;

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const narrow = width < 480;
  const H = narrow ? 240 : 300;
  const M = { l: narrow ? 40 : 52, r: narrow ? 64 : 92, t: 14, b: 34 };
  const pw = Math.max(40, width - M.l - M.r);
  const ph = H - M.t - M.b;

  const top = yMax ?? Math.max(...series.map((s) => s.f(xMax)), 1);
  const logTop = Math.log10(Math.max(top, 10));
  const xPx = (x: number) => M.l + ((x - xMin) / (xMax - xMin)) * pw;
  const yPx = (y: number) =>
    yScale === "log" ? M.t + ph - (Math.log10(Math.max(y, 1)) / logTop) * ph : M.t + ph - (Math.min(y, top * 1.05) / top) * ph;

  // One point per pixel column at most.
  const samples = Math.min(200, Math.max(20, Math.round(pw / 3)));
  const xs = Array.from({ length: samples + 1 }, (_, k) => xMin + ((xMax - xMin) * k) / samples);
  const path = (s: Series) => xs.map((x, k) => `${k ? "L" : "M"} ${xPx(x).toFixed(1)} ${yPx(s.f(x)).toFixed(1)}`).join(" ");

  const yTicks =
    yScale === "log"
      ? Array.from({ length: Math.floor(logTop) + 1 }, (_, k) => 10 ** k)
      : niceTicks(top).filter((v) => v <= top * 1.05);
  const xTicks = [xMin, ...niceTicks(xMax, narrow ? 3 : 5).filter((v) => v > xMin + (xMax - xMin) * 0.08 && v <= xMax)];

  // Direct labels at the line ends, pushed apart so they never overlap.
  const ends = series
    .map((s) => ({ s, y: yPx(s.f(xMax)) }))
    .sort((a, b) => a.y - b.y)
    .reduce<{ s: Series; y: number; ly: number }[]>((acc, e) => {
      const prev = acc[acc.length - 1];
      acc.push({ ...e, ly: prev ? Math.max(e.y, prev.ly + 14) : Math.max(e.y, M.t + 4) });
      return acc;
    }, []);
  const overflow = ends.length ? ends[ends.length - 1].ly - (M.t + ph + 4) : 0;
  if (overflow > 0) for (const e of ends) e.ly -= overflow;

  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = xMin + ((e.clientX - r.left) / r.width) * (xMax - xMin);
    setHover(Math.max(xMin, Math.min(xMax, Math.round(x))));
  };

  const tipLeft = hover !== null ? xPx(hover) : 0;
  const tipOnLeft = tipLeft > M.l + pw / 2;

  return (
    <div className="space-y-3">
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted" aria-label="Légende">
        {series.map((s) => (
          <li key={s.id} className="flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded-full" style={{ background: s.color }} />
            {s.label}
          </li>
        ))}
      </ul>
      <div ref={boxRef} className="relative w-full">
        <svg width={width} height={H} role="img" aria-label={ariaLabel} className="block max-w-full">
          <defs>
            <clipPath id={clipId}>
              <rect x={M.l} y={M.t - 2} width={pw} height={ph + 4} />
            </clipPath>
          </defs>
          {zone && (
            <g>
              <rect x={xPx(zone.from)} y={M.t} width={M.l + pw - xPx(zone.from)} height={ph} className="fill-fg/[0.04]" />
              <line x1={xPx(zone.from)} x2={xPx(zone.from)} y1={M.t} y2={M.t + ph} className="stroke-muted" strokeDasharray="4 4" />
              <text x={xPx(zone.from) + 6} y={M.t + 12} className="fill-muted text-[11px]">
                {zone.label}
              </text>
            </g>
          )}
          {yTicks.map((v) => (
            <g key={v}>
              <line x1={M.l} x2={M.l + pw} y1={yPx(v)} y2={yPx(v)} className="stroke-line" />
              <text x={M.l - 6} y={yPx(v) + 4} textAnchor="end" className="fill-muted font-mono text-[10px]">
                {yScale === "log" ? (v >= 1000 ? `10^${Math.round(Math.log10(v))}` : v) : v >= 10000 ? `${v / 1000}k` : v}
              </text>
            </g>
          ))}
          {xTicks.map((v) => (
            <text key={v} x={xPx(v)} y={M.t + ph + 16} textAnchor="middle" className="fill-muted font-mono text-[10px]">
              {v}
            </text>
          ))}
          <text x={M.l + pw} y={H - 4} textAnchor="end" className="fill-muted text-[11px]">
            {xLabel}
          </text>
          <line x1={M.l} x2={M.l + pw} y1={M.t + ph} y2={M.t + ph} className="stroke-muted/60" />

          <g clipPath={`url(#${clipId})`}>
            {series.map((s) => (
              <path key={s.id} d={path(s)} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
            ))}
          </g>

          {ends.map((e) => (
            <g key={e.s.id}>
              {Math.abs(e.ly - e.y) > 3 && <line x1={M.l + pw + 2} y1={e.y} x2={M.l + pw + 8} y2={e.ly} stroke={e.s.color} strokeWidth={1} />}
              <circle cx={M.l + pw} cy={e.y} r={2.5} fill={e.s.color} />
              <text x={M.l + pw + 10} y={e.ly + 4} className="fill-fg text-[11px]">
                {e.s.label}
              </text>
            </g>
          ))}

          {hover !== null && (
            <g pointerEvents="none">
              <line x1={xPx(hover)} x2={xPx(hover)} y1={M.t} y2={M.t + ph} className="stroke-muted" />
              {series.map((s) => (
                <circle key={s.id} cx={xPx(hover)} cy={yPx(s.f(hover))} r={4} fill={s.color} className="stroke-bg" strokeWidth={2} />
              ))}
            </g>
          )}
          <rect
            x={M.l}
            y={M.t}
            width={pw}
            height={ph}
            fill="transparent"
            style={{ touchAction: "pan-y" }}
            onPointerMove={onMove}
            onPointerDown={onMove}
            onPointerLeave={() => setHover(null)}
          />
        </svg>
        {hover !== null && (
          <div
            className="pointer-events-none absolute top-3 z-10 min-w-36 rounded-lg border border-line bg-elev px-3 py-2 text-xs shadow-sm"
            style={tipOnLeft ? { right: width - tipLeft + 10 } : { left: tipLeft + 10 }}
          >
            <p className="mb-1 font-mono font-semibold">
              {xLabel} = {hover}
            </p>
            {series.map((s) => (
              <p key={s.id} className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 text-muted">
                  <span className="size-2 rounded-full" style={{ background: s.color }} />
                  {s.label}
                </span>
                <span className="font-mono">{formatY(s.f(hover))}</span>
              </p>
            ))}
            {tooltipExtra?.(hover)}
          </div>
        )}
      </div>
      <details className="text-sm">
        <summary className="min-h-11 cursor-pointer content-center text-muted hover:text-fg">Voir les valeurs dans un tableau</summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[20rem] text-right font-mono text-xs">
            <thead className="text-muted">
              <tr className="border-b border-line">
                <th className="py-1.5 pr-3 text-left font-sans font-medium">{xLabel}</th>
                {series.map((s) => (
                  <th key={s.id} className="py-1.5 pr-3 font-sans font-medium">
                    {s.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableXs.map((x) => (
                <tr key={x} className="border-b border-line/60">
                  <td className="py-1.5 pr-3 text-left">{x}</td>
                  {series.map((s) => (
                    <td key={s.id} className="py-1.5 pr-3">
                      {formatY(s.f(x))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
