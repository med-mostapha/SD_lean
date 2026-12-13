"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { chapters } from "@/content/chapters";
import { annaleLabel, questionCount, type Annale } from "@/content/annales/types";
import { paperStats, useAnnalesProgress } from "@/lib/annales-progress";

/** Card of a past paper on /annales, with the self-check progress. */
export function PaperCard({ a }: { a: Annale }) {
  const s = paperStats(useAnnalesProgress(), a.slug, questionCount(a));
  const pct = s.total ? Math.round((100 * s.ok) / s.total) : 0;
  return (
    <Link href={a.href} className="glass flex h-full flex-col rounded-xl p-4 transition-colors hover:border-muted sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">{annaleLabel(a)}</h3>
          <p className="mt-0.5 text-sm text-muted">
            {a.duration} min · {a.total} points · {a.exercises.length} exercices
          </p>
        </div>
        <ChevronRight className="mt-1 size-5 shrink-0 text-muted" aria-hidden />
      </div>
      <p className="mt-3 flex-1 text-sm leading-relaxed">{a.summary}</p>
      <p className="mt-3 text-xs text-muted">{a.chapters.map((c) => chapters.find((x) => x.slug === c)!.short).join(" · ")}</p>
      <div className="mt-4">
        <div className="h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
          <div className="h-full rounded-full bg-ok transition-[width]" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-1.5 text-xs text-muted">
          {s.ok} / {s.total} questions réussies{s.revoir > 0 && ` · ${s.revoir} à revoir`}
        </p>
      </div>
    </Link>
  );
}
