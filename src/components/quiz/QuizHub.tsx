"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { chapters } from "@/content/chapters";
import { bank } from "@/content/quiz/bank";
import type { QuizQuestion } from "@/lib/quiz/types";
import { recordAnswers, useQuizStore } from "@/lib/quiz-progress";
import { QuizRunner } from "./QuizRunner";
import { useRun } from "@/lib/run-store";
import { EXAM_RUN, validExamRun, type ExamRun } from "@/lib/quiz/exam-run";

const hhmm = (t: number) => {
  const d = new Date(t);
  return `${d.getHours()} h ${String(d.getMinutes()).padStart(2, "0")}`;
};

/** The link to /quiz/examen: "Reprendre l'examen" while one is in progress in this tab. */
export function ExamLink() {
  const run = useRun<ExamRun>(EXAM_RUN, validExamRun);
  const runner = useRun<{ finished: boolean }>(`${EXAM_RUN}:${run?.seed ?? "none"}`);
  const going = run && !runner?.finished;
  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <Link href="/quiz/examen" className="inline-flex min-h-12 items-center rounded-xl bg-fg px-6 font-semibold text-bg hover:opacity-90">
        {going ? "Reprendre l'examen" : "Préparer un examen"}
      </Link>
      {going && (
        <p className="text-sm text-muted">
          Examen en cours · {run.n} questions · fin prévue à {hhmm(run.startedAt + run.minutes * 60_000)}
        </p>
      )}
    </div>
  );
}

const dateFmt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** One card per chapter, with the best and last training scores. */
export function ChapterQuizCards() {
  const store = useQuizStore();
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {chapters.map((c) => {
        const s = store.chapters[c.slug];
        return (
          <li key={c.slug}>
            <Link href={`/quiz/${c.slug}`} className="glass flex h-full flex-col rounded-xl p-4 transition-colors hover:border-muted sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs text-muted">Chapitre {c.number}</p>
                  <h3 className="mt-0.5 text-lg font-semibold">{c.title}</h3>
                </div>
                <ChevronRight className="mt-1 size-5 shrink-0 text-muted" aria-hidden />
              </div>
              <p className="mt-2 flex-1 text-sm text-muted">{bank[c.slug].length} questions fixes + questions générées · parties de 10 questions</p>
              <div className="mt-4">
                <div className="h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
                  <div className="h-full rounded-full bg-ok" style={{ width: `${s?.best ?? 0}%` }} />
                </div>
                <p className="mt-1.5 text-xs text-muted">{s ? `Meilleur score ${s.best} % · dernier ${s.last} %` : "Pas encore de partie"}</p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function ExamHistory() {
  const { exams } = useQuizStore();
  if (exams.length === 0) return <p className="mt-2 text-sm text-muted">Aucun examen pour l&apos;instant.</p>;
  return (
    <ol className="mt-2 divide-y divide-line rounded-xl border border-line">
      {exams.map((e) => (
        <li key={e.at} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-2.5 text-sm">
          <span className="text-muted">{dateFmt.format(e.at)}</span>
          <span className="text-muted">{e.chapters.length === chapters.length ? "Tous les chapitres" : e.chapters.map((s) => chapters.find((c) => c.slug === s)!.short).join(", ")}</span>
          <span className="font-mono font-semibold">
            {e.score} / {e.total} <span className="font-normal text-muted">({Math.round((100 * e.score) / e.total)} %)</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/** The questions answered wrong recently (any quiz), to redo. */
export function Mistakes() {
  const { missed } = useQuizStore();
  const [session, setSession] = useState<{ key: number; questions: QuizQuestion[] } | null>(null);

  if (session) {
    return (
      <QuizRunner
        key={session.key}
        questions={session.questions}
        seed={session.key}
        mode="practice"
        onFinish={recordAnswers}
        onRestart={() => setSession(null)}
        restartLabel="Terminé"
      />
    );
  }
  if (missed.length === 0) {
    return <p className="mt-2 text-sm text-muted">Aucune erreur enregistrée. Les questions ratées (QCM des leçons, quiz, examens) apparaîtront ici.</p>;
  }
  return (
    <div className="mt-2 flex flex-wrap items-center gap-3">
      <p className="text-sm">
        {missed.length} question{missed.length > 1 ? "s" : ""} à revoir. Une question réussie quitte la liste.
      </p>
      <button
        type="button"
        onClick={() => setSession({ key: Date.now() % 2_147_483_647, questions: [...missed] })}
        className="min-h-11 rounded-lg bg-fg px-4 text-sm font-semibold text-bg hover:opacity-90"
      >
        Refaire mes erreurs
      </button>
    </div>
  );
}
