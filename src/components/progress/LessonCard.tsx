"use client";

import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";
import { lessonOf, type ChapterSlug } from "@/content/chapters";
import { isLessonDone, lessonPercent, quizResult, useProgress } from "@/lib/progress";

/** Link to a lesson with its progress, a "Terminé" mark and the QCM result. */
export function LessonCard({ chapter, lesson, index, intro }: { chapter: ChapterSlug; lesson: string; index: number; intro: string }) {
  const progress = useProgress();
  const l = lessonOf(chapter, lesson);
  const pct = lessonPercent(progress, chapter, l);
  const done = isLessonDone(progress, chapter, l);
  const quiz = l.qcm ? quizResult(progress, chapter, l.slug) : undefined;

  return (
    <Link
      href={l.href}
      className={`glass flex h-full flex-col gap-3 rounded-xl p-4 transition-colors hover:border-muted ${done ? "border-ok/50" : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <span>
          <span className="font-mono text-xs text-muted">{index}</span>
          <span className="ml-2 font-semibold">{l.title}</span>
        </span>
        {done ? (
          <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-ok">
            <Check className="size-4" aria-hidden /> Terminé
          </span>
        ) : (
          <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden />
        )}
      </div>
      <p className="flex-1 text-sm text-muted">{intro}</p>
      <div>
        <div className="mb-1 flex items-center justify-between gap-2 text-xs">
          <span className="text-muted">
            {quiz ? (
              <>
                QCM : <span className="font-mono text-fg">{quiz.last}/{quiz.total}</span>
                {quiz.best > quiz.last && <span> (meilleur {quiz.best}/{quiz.total})</span>}
              </>
            ) : l.qcm ? (
              "QCM pas encore fait"
            ) : (
              "Progression"
            )}
          </span>
          <span className="font-mono text-muted">{pct}%</span>
        </div>
        <div className="h-1 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`Progression : ${l.title}`}>
          <div className={`h-full rounded-full transition-[width] duration-500 ${done ? "bg-ok" : "bg-fg/70"}`} style={{ width: `${pct}%` }} />
        </div>
      </div>
    </Link>
  );
}
