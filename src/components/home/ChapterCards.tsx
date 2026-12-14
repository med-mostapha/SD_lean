"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowDownUp, ChevronRight, Gauge, Layers, MemoryStick } from "lucide-react";
import { chapters, type ChapterSlug } from "@/content/chapters";
import { chapterPercent, lessonsDone, useProgress } from "@/lib/progress";
import { useQuizStore } from "@/lib/quiz-progress";

const icons: Record<ChapterSlug, typeof Gauge> = {
  complexite: Gauge,
  pointeurs: MemoryStick,
  tris: ArrowDownUp,
  "listes-piles": Layers,
};

export function ChapterCards() {
  const progress = useProgress();
  const quiz = useQuizStore();

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {chapters.map((c, i) => {
        const Icon = icons[c.slug];
        const pct = chapterPercent(progress, c.slug);
        const ld = lessonsDone(progress, c.slug);
        const accent = `var(--${c.accent})`;
        return (
          <motion.li
            key={c.slug}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ delay: i * 0.08, duration: 0.4 }}
          >
            <Link
              href={c.href}
              className="glass group flex h-full flex-col gap-4 rounded-2xl p-5 transition-colors hover:border-muted"
            >
              <div className="flex items-center gap-2 text-muted">
                <Icon className="size-4" aria-hidden />
                <span className="font-mono text-xs">Chapitre {c.number}</span>
              </div>

              <div className="flex-1">
                <h3 className="text-lg font-semibold">{c.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{c.description}</p>
              </div>

              <ul className="flex flex-wrap gap-1.5" aria-label="Leçons">
                {c.lessons.slice(0, 4).map((l) => (
                  <li key={l.slug} className="rounded-md border border-line px-2 py-0.5 text-xs text-muted">
                    {l.title}
                  </li>
                ))}
                {c.lessons.length > 4 && <li className="px-1 py-0.5 text-xs text-muted">+{c.lessons.length - 4}</li>}
              </ul>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-muted">
                    Progression · {ld.done} / {ld.total} leçon{ld.total > 1 ? "s" : ""} terminée{ld.done > 1 ? "s" : ""}
                  </span>
                  <span className="font-mono" style={{ color: accent }}>
                    {pct}%
                  </span>
                </div>
                <div
                  className="h-1.5 overflow-hidden rounded-full bg-line"
                  role="progressbar"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Progression : ${c.title}`}
                >
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: accent }}
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                </div>
                {quiz.chapters[c.slug] && <p className="mt-1.5 text-xs text-muted">Meilleur quiz : {quiz.chapters[c.slug]!.best} %</p>}
              </div>

              <span className="flex items-center gap-1 text-sm font-medium" style={{ color: accent }}>
                {pct > 0 ? "Continuer" : "Commencer"}
                <ChevronRight className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </motion.li>
        );
      })}
    </ul>
  );
}
