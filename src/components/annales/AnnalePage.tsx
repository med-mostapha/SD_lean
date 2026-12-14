"use client";

import { PagePlan } from "@/components/ui/PagePlan";
import { jumpTo } from "@/lib/jump";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { locate } from "@/content/sitemap";
import Link from "next/link";
import { useEffect, useState } from "react";
import { clearRun, saveRun, useRun } from "@/lib/run-store";
import { chapters } from "@/content/chapters";
import { annaleLabel, questionCount, type Annale } from "@/content/annales/types";
import { paperStats, useAnnalesProgress } from "@/lib/annales-progress";
import { Blocks } from "./Blocks";
import { QuestionCard } from "./QuestionCard";

type Mode = { kind: "libre" } | { kind: "devoir"; start: number } | { kind: "fini"; took: number };

/** The mode devoir, saved for the tab: start time, time taken once finished, drafts. */
type DevoirRun = { start: number; took?: number; drafts: Record<string, string> };
const validRun = (r: DevoirRun) => Number.isFinite(r.start) && typeof r.drafts === "object" && r.drafts !== null;

const pad = (n: number) => String(n).padStart(2, "0");
const clock = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
};
const hm = (min: number) => (min >= 60 ? `${Math.floor(min / 60)} h${min % 60 ? ` ${pad(min % 60)}` : ""}` : `${min} min`);

/** A past paper: statement, questions with corrections and animations, and a timed "mode devoir". */
export function AnnalePage({ a }: { a: Annale }) {
  const progress = useAnnalesProgress();
  const stats = paperStats(progress, a.slug, questionCount(a));
  const checks = progress[a.slug] ?? {};
  const runKey = `devoir:${a.slug}`;
  const run = useRun<DevoirRun>(runKey, validRun);
  const mode: Mode = !run ? { kind: "libre" } : run.took !== undefined ? { kind: "fini", took: run.took } : { kind: "devoir", start: run.start };
  const drafts = run?.drafts ?? {};
  const [now, setNow] = useState(0);
  const limit = a.duration * 60_000;

  // The countdown runs on the real clock, so time spent on other pages counts (as on the day).
  useEffect(() => {
    if (!run || run.took !== undefined) return;
    const tick = () => {
      const t = Date.now();
      if (t - run.start >= limit) saveRun(runKey, { ...run, took: limit });
      else setNow(t);
    };
    const first = window.setTimeout(tick, 0);
    const every = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(every);
    };
  }, [run, limit, runKey]);

  const start = () => {
    saveRun(runKey, { start: Date.now(), drafts: {} } satisfies DevoirRun);
    document.getElementById("sujet")?.scrollIntoView({ behavior: "smooth" });
  };
  const finish = () => run && run.took === undefined && saveRun(runKey, { ...run, took: Math.min(limit, Date.now() - run.start) });
  const setDraft = (id: string, v: string) => run && saveRun(runKey, { ...run, drafts: { ...run.drafts, [id]: v } });
  const locked = mode.kind === "devoir";
  const left = mode.kind === "devoir" ? limit - (Math.max(now, mode.start) - mode.start) : 0;

  return (
    <div data-plan-root className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
      <PagePlan />
      <Breadcrumbs trail={locate(a.href).trail} />

      <header className="py-6">
        <p className="text-sm text-muted">{a.title}</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">{annaleLabel(a)}</h1>
        <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <div>
            <dt className="inline text-muted">Durée : </dt>
            <dd className="inline">{hm(a.duration)}</dd>
          </div>
          <div>
            <dt className="inline text-muted">Barème : </dt>
            <dd className="inline">{a.total} points</dd>
          </div>
          <div>
            <dt className="sr-only">Conditions</dt>
            <dd className="text-muted">{a.rules}</dd>
          </div>
        </dl>
        <p className="mt-3 text-sm text-muted">
          Chapitres :{" "}
          {a.chapters.map((slug, k) => {
            const c = chapters.find((x) => x.slug === slug)!;
            return (
              <span key={slug}>
                {k > 0 && ", "}
                <Link href={c.href} className="text-fg underline underline-offset-4 hover:no-underline">
                  {c.short}
                </Link>
              </span>
            );
          })}
        </p>
        {a.notes && (
          <ul className="mt-4 max-w-3xl space-y-1 text-sm text-muted">
            {a.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        )}
      </header>

      {mode.kind === "libre" ? (
        <section aria-label="Mode devoir" className="glass flex max-w-3xl flex-col gap-3 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold">Mode devoir</p>
            <p className="mt-1 text-sm text-muted">
              Fais le devoir en {hm(a.duration)}, comme le jour J : les indices, les corrigés et les animations sont cachés jusqu&apos;à la fin. Tu peux écrire tes réponses dans un brouillon.
            </p>
          </div>
          <button type="button" onClick={start} className="min-h-11 shrink-0 rounded-lg bg-fg px-4 font-semibold text-bg hover:opacity-90">
            Commencer
          </button>
        </section>
      ) : (
        <div className="sticky top-16 z-30 -mx-4 border-y border-line bg-bg/95 px-4 py-2 backdrop-blur sm:mx-0 sm:rounded-xl sm:border">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {mode.kind === "devoir" ? (
              <p className="text-sm" aria-live="off">
                Mode devoir · temps restant <span className={`font-mono text-base font-semibold ${left < 5 * 60_000 ? "text-swp" : ""}`}>{clock(left)}</span>
              </p>
            ) : (
              <p className="text-sm" role="status">
                Devoir terminé en <span className="font-mono font-semibold">{clock(mode.took)}</span>. Ouvre les corrigés et note chaque question.
              </p>
            )}
            {mode.kind === "devoir" ? (
              <button type="button" onClick={finish} className="min-h-11 rounded-lg bg-fg px-4 text-sm font-semibold text-bg hover:opacity-90">
                Terminer
              </button>
            ) : (
              <button type="button" onClick={() => clearRun(runKey)} className="min-h-11 rounded-lg border border-line px-4 text-sm font-medium hover:border-muted">
                Quitter le mode devoir
              </button>
            )}
          </div>
        </div>
      )}

      <p className="mt-6 text-sm text-muted">
        {stats.ok} / {stats.total} questions réussies{stats.revoir > 0 && ` · ${stats.revoir} à revoir`}
      </p>
      <nav aria-label="Exercices" className="mt-2 flex flex-wrap gap-2">
        {a.exercises.map((ex, k) => (
          <a
            key={ex.id}
            href={`#${a.slug}-${ex.id}`}
            onClick={(e) => {
              // Jump without a new history entry: "back" leaves the paper in one step.
              e.preventDefault();
              jumpTo(`${a.slug}-${ex.id}`);
            }}
            className="flex min-h-11 items-center rounded-lg border border-line px-3 text-sm hover:border-muted">
            Exercice {k + 1}
            <span className="ml-1.5 text-muted">
              · {ex.points} pts{ex.bonus ? " bonus" : ""}
            </span>
          </a>
        ))}
      </nav>

      <div id="sujet" className="scroll-mt-32">
        {a.exercises.map((ex, k) => (
          <section key={ex.id} id={`${a.slug}-${ex.id}`} data-plan={`Exercice ${k + 1} · ${ex.title}`} aria-labelledby={`${a.slug}-${ex.id}-t`} className="scroll-mt-32 border-t border-line py-10 first:mt-6">
            <h2 id={`${a.slug}-${ex.id}-t`} className="text-xl font-bold tracking-tight sm:text-2xl">
              Exercice {k + 1} · {ex.title}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {ex.points} points{ex.bonus ? " · bonus" : ""}
            </p>
            {ex.statement.length > 0 && (
              <div className="mt-4">
                <Blocks blocks={ex.statement} />
              </div>
            )}
            <div className="mt-5 grid grid-cols-1 gap-4">
              {ex.questions.map((q) => (
                <QuestionCard
                  key={q.id}
                  paper={a.slug}
                  q={q}
                  locked={locked}
                  check={checks[q.id]}
                  draft={drafts[q.id] ?? ""}
                  onDraft={(v) => setDraft(q.id, v)}
                  showDraft={locked || (mode.kind === "fini" && !!drafts[q.id])}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
