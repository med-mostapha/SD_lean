"use client";

import { Check, Circle } from "lucide-react";
import { lessonOf, type ChapterSlug } from "@/content/chapters";
import { isLessonDone, lessonPercent, quizResult, useProgress } from "@/lib/progress";

/** Under a lesson's title: what has been done in this lesson, and the QCM result. */
export function LessonStatus({ chapter, lesson }: { chapter: ChapterSlug; lesson: string }) {
  const progress = useProgress();
  const l = lessonOf(chapter, lesson);
  const done = progress[chapter]?.done ?? [];
  const pct = lessonPercent(progress, chapter, l);
  const finished = isLessonDone(progress, chapter, l);
  const quiz = l.qcm ? quizResult(progress, chapter, l.slug) : undefined;
  const left = l.parts.filter((p) => !done.includes(p.id)).length;

  const items = [
    ...l.parts.map((p) => ({ key: p.id, label: p.title, ok: done.includes(p.id), href: undefined as string | undefined })),
    ...(l.qcm
      ? [{ key: "qcm", label: quiz ? `QCM : ${quiz.last}/${quiz.total}` : "QCM", ok: !!quiz, href: "#qcm" }]
      : []),
  ];

  return (
    <div className="max-w-3xl rounded-xl border border-line p-3 sm:p-4">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className={finished ? "flex flex-wrap items-center gap-x-1.5 font-semibold text-ok" : "font-medium"}>
          {finished && <Check className="size-4" aria-hidden />}
          {finished ? "Leçon terminée" : "Ta progression dans cette leçon"}
          {finished && left > 0 && (
            <span className="font-normal text-muted">
              · encore {left} partie{left > 1 ? "s" : ""} à voir
            </span>
          )}
        </span>
        <span className="font-mono text-xs text-muted">{pct}%</span>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
        <div className={`h-full rounded-full transition-[width] duration-500 ${finished ? "bg-ok" : "bg-fg/70"}`} style={{ width: `${pct}%` }} />
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
        {items.map((it) => {
          const content = (
            <>
              {it.ok ? <Check className="size-4 shrink-0 text-ok" aria-label="fait" /> : <Circle className="size-3.5 shrink-0 text-muted" aria-label="à faire" />}
              <span className={it.ok ? "" : "text-muted"}>{it.label}</span>
            </>
          );
          return (
            <li key={it.key}>
              {it.href ? (
                <a href={it.href} className="flex min-h-8 items-center gap-1.5 hover:underline">
                  {content}
                </a>
              ) : (
                <span className="flex min-h-8 items-center gap-1.5">{content}</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
