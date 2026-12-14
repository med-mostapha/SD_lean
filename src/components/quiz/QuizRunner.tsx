"use client";

import Link from "next/link";
import { Check, ChevronLeft, ChevronRight, RotateCcw, X } from "lucide-react";
import { useEffect, useId, useMemo, useState } from "react";
import { chapters, type ChapterSlug } from "@/content/chapters";
import { codePreview, kindLabel } from "@/content/quiz/labels";
import { rngOf, scrambled } from "@/lib/quiz/generate";
import { isComplete, isCorrect, type Answer, type QuizQuestion, type QuizResultItem } from "@/lib/quiz/types";
import { Code } from "@/components/ui/Lesson";
import { Rich } from "@/components/ui/Rich";
import { Cells, ChoiceItem, NumberItem, OrderItem } from "./Items";
import { parseRun, readRun, saveRun } from "@/lib/run-store";

/** What is saved for the tab when the runner has a `persist` key. */
type RunnerState = { answers: (Answer | null)[]; locked: boolean[]; finished: boolean; phase: "quiz" | "result"; k: number };

function restore(key: string | undefined, n: number): RunnerState | null {
  if (!key) return null;
  const s = parseRun<RunnerState>(readRun(key));
  return s && s.answers?.length === n && s.locked?.length === n && s.k >= 0 && s.k < n ? s : null;
}

const navBtn =
  "grid size-11 shrink-0 place-items-center rounded-xl border border-line transition-colors hover:border-muted disabled:opacity-35 disabled:hover:border-line";
const mainBtn = "inline-flex min-h-11 items-center gap-1 rounded-lg bg-fg px-4 text-sm font-semibold text-bg disabled:opacity-40";

const pad = (n: number) => String(n).padStart(2, "0");
const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
};

export const verdict = (score: number, total: number) =>
  score === total ? "Parfait !" : score >= total / 2 ? "Bien. Relis les explications de tes erreurs." : "Revois les leçons proposées puis réessaie.";

type Props = {
  questions: QuizQuestion[];
  /** practice: feedback after each answer. exam: answers can change until "Terminer", feedback at the end. */
  mode: "practice" | "exam";
  /** Seed for the display order of the "order" steps. */
  seed?: number;
  /** Exam timer. */
  exam?: { minutes: number; startedAt: number };
  onFinish?: (results: QuizResultItem[]) => void;
  onRestart?: () => void;
  restartLabel?: string;
  /** Extra content under the result (links…). */
  resultExtra?: React.ReactNode;
  /**
   * Saves answers and position for the tab under this key (run-store), and starts from them.
   * Only for a runner mounted after hydration (it reads sessionStorage when it mounts).
   */
  persist?: string;
};

/**
 * A quiz in one card: one question at a time, dots and ‹ › to move, then a result view with the review.
 * Handles every question kind (QCM, order, output, next array state, number).
 */
export function QuizRunner({ questions, mode, seed = 1, exam, onFinish, onRestart, restartLabel = "Recommencer", resultExtra, persist }: Props) {
  const n = questions.length;
  const ids = useId();
  const shuffles = useMemo(() => {
    const rng = rngOf(seed);
    return questions.map((q) => (q.kind === "order" ? scrambled(rng, q.steps.length) : []));
  }, [questions, seed]);
  const [saved] = useState(() => restore(persist, n));
  const [answers, setAnswers] = useState<(Answer | undefined)[]>(() => saved?.answers.map((a) => a ?? undefined) ?? questions.map(() => undefined));
  const [locked, setLocked] = useState<boolean[]>(() => saved?.locked ?? questions.map(() => false));
  const [finished, setFinished] = useState(saved?.finished ?? false);
  const [phase, setPhase] = useState<"quiz" | "result">(saved?.phase ?? "quiz");
  const [k, setK] = useState(saved?.k ?? 0);
  // A restored exam counts the time spent away: start from the real clock, not from startedAt.
  const [now, setNow] = useState(() => (exam ? (saved ? Date.now() : exam.startedAt) : 0));

  useEffect(() => {
    if (persist) saveRun(persist, { answers: answers.map((a) => a ?? null), locked, finished, phase, k } satisfies RunnerState);
  }, [persist, answers, locked, finished, phase, k]);

  const results = (a = answers): QuizResultItem[] => questions.map((q, i) => ({ q, answer: a[i], right: isCorrect(q, a[i]) }));
  const score = results().filter((r) => r.right).length;

  const finish = () => {
    if (finished) return;
    setFinished(true);
    setLocked(questions.map(() => true));
    setPhase("result");
    onFinish?.(results());
  };

  // Exam countdown (the callback, not the effect body, updates the state).
  const limit = exam ? exam.minutes * 60_000 : 0;
  useEffect(() => {
    if (!exam || finished) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [exam, finished]);
  const left = exam ? limit - (now - exam.startedAt) : 0;
  useEffect(() => {
    if (!exam || finished || left > 0) return;
    const t = window.setTimeout(finish, 0);
    return () => window.clearTimeout(t);
  });

  const q = questions[k];
  const reveal = mode === "practice" ? locked[k] : finished;
  const value = answers[k];
  const right = isCorrect(q, value);
  const disabled = reveal || finished;

  const setAnswer = (v: Answer) => setAnswers((a) => a.map((x, i) => (i === k ? v : x)));
  const lock = (i = k) => setLocked((l) => l.map((x, j) => (j === i ? true : x)));
  const choose = (oi: number) => {
    setAnswer(oi);
    if (mode === "practice") lock();
  };
  const validate = () => isComplete(q, value) && mode === "practice" && lock();

  const nextOpen = () => {
    for (let d = 1; d <= n; d++) {
      const i = (k + d) % n;
      if (!locked[i]) return i;
    }
    return null;
  };
  const allLocked = locked.every(Boolean);
  const answeredCount = answers.filter((a, i) => isComplete(questions[i], a)).length;

  if (phase === "result") {
    const res = results();
    const byChapter = [...new Set(questions.map((x) => x.chapter))];
    return (
      <div className="glass max-w-3xl rounded-xl p-4 sm:p-5" aria-live="polite">
        <p className="text-sm text-muted">Résultat</p>
        <p className="mt-1 text-3xl font-bold">
          {score} / {n}
          <span className="ml-3 text-base font-normal text-muted">{Math.round((100 * score) / n)} %</span>
        </p>
        <p className="mt-1 text-sm text-muted">{verdict(score, n)}</p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
          <div className="h-full rounded-full bg-ok" style={{ width: `${(score / n) * 100}%` }} />
        </div>
        {byChapter.length > 1 && (
          <table className="mt-4 w-full text-sm">
            <caption className="sr-only">Score par chapitre</caption>
            <tbody>
              {byChapter.map((c: ChapterSlug) => {
                const rs = res.filter((r) => r.q.chapter === c);
                const ok = rs.filter((r) => r.right).length;
                return (
                  <tr key={c} className="border-t border-line">
                    <th scope="row" className="py-1.5 text-left font-normal">
                      {chapters.find((x) => x.slug === c)!.short}
                    </th>
                    <td className="py-1.5 text-right font-mono">
                      {ok} / {rs.length}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        <p className="mt-5 text-sm text-muted">Touche une question pour revoir la correction.</p>
        <ol className="mt-2 grid gap-2">
          {res.map((r, i) => (
            <li key={r.q.id}>
              <button
                type="button"
                onClick={() => {
                  setK(i);
                  setPhase("quiz");
                }}
                className="flex min-h-11 w-full items-start gap-2 rounded-lg border border-line px-3 py-2 text-left text-sm hover:border-muted"
              >
                {r.right ? <Check className="mt-0.5 size-4 shrink-0 text-ok" aria-label="juste" /> : <X className="mt-0.5 size-4 shrink-0 text-swp" aria-label="faux" />}
                <span className="min-w-0">
                  <span className="mr-1 font-mono text-muted">{i + 1}.</span>
                  <Rich text={r.q.q} />
                  <span className="ml-1.5 text-xs text-muted">· {kindLabel[r.q.kind]}</span>
                  {codePreview(r.q) && <span className="mt-0.5 block truncate font-mono text-xs text-muted">{codePreview(r.q)}</span>}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {onRestart && (
            <button type="button" onClick={onRestart} className={mainBtn}>
              <RotateCcw className="size-4" /> {restartLabel}
            </button>
          )}
          {resultExtra}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      {exam && !finished && (
        <div className="sticky top-16 z-30 -mx-4 mb-3 border-y border-line bg-bg/95 px-4 py-2 backdrop-blur sm:mx-0 sm:rounded-xl sm:border">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm">
              Temps restant <span className={`font-mono text-base font-semibold ${left < 60_000 ? "text-swp" : ""}`}>{clock(left)}</span>
              <span className="ml-2 text-muted">
                · {answeredCount} / {n} répondues
              </span>
            </p>
            <button type="button" onClick={finish} className={mainBtn}>
              Terminer
            </button>
          </div>
        </div>
      )}

      <div className="glass rounded-xl p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium">
            Question {k + 1} <span className="text-muted">/ {n}</span>
          </p>
          <p className="text-xs text-muted">{kindLabel[q.kind]}</p>
        </div>
        <div className="mt-2 flex flex-wrap gap-1" role="tablist" aria-label="Questions">
          {questions.map((qq, i) => {
            const a = answers[i];
            const shown = mode === "practice" ? locked[i] : finished;
            const state = shown ? (isCorrect(qq, a) ? "bg-ok" : "bg-swp") : isComplete(qq, a) ? "bg-fg/60" : "bg-line";
            return (
              <button
                key={qq.id}
                type="button"
                role="tab"
                aria-selected={i === k}
                aria-label={`Question ${i + 1}${shown ? (isCorrect(qq, a) ? ", juste" : ", fausse") : isComplete(qq, a) ? ", répondue" : ""}`}
                onClick={() => setK(i)}
                className="grid h-8 min-w-6 flex-1 place-items-center"
              >
                <span className={`h-1.5 w-full rounded-full ${state} ${i === k ? "outline-2 outline-offset-2 outline-fg/60" : ""}`} />
              </button>
            );
          })}
        </div>

        <p className="mt-4 leading-relaxed font-medium">
          <Rich text={q.q} />
        </p>
        {q.code && (
          <div className="mt-3">
            <Code lang={q.lang ?? "cpp"}>{q.code}</Code>
          </div>
        )}
        {q.kind === "array" && (
          <div className="mt-3">
            <p className="mb-1.5 text-xs text-muted">Tableau</p>
            <Cells values={q.before} />
          </div>
        )}

        <div className="mt-4">
          {(q.kind === "qcm" || q.kind === "output" || q.kind === "array") && (
            <ChoiceItem q={q} value={value} onChoose={choose} reveal={reveal} disabled={disabled || (mode === "practice" && value !== undefined)} />
          )}
          {q.kind === "order" && (
            <OrderItem
              q={q}
              shuffle={shuffles[k]}
              value={(value as number[] | undefined) ?? []}
              onChange={setAnswer}
              reveal={reveal}
              disabled={disabled}
              right={right}
            />
          )}
          {q.kind === "number" && (
            <NumberItem
              id={`${ids}-${k}`}
              value={(value as string | undefined) ?? ""}
              onChange={setAnswer}
              onSubmit={validate}
              reveal={reveal}
              disabled={disabled}
              answer={q.answer}
              right={right}
            />
          )}
        </div>

        {reveal && (
          <div className="mt-4 space-y-2 text-sm" aria-live="polite">
            <p className="text-muted">
              <span className={right ? "font-semibold text-ok" : "font-semibold text-swp"}>
                {right ? "Correct. " : value === undefined ? "Pas de réponse. " : "Faux. "}
              </span>
              <Rich text={q.explain} />
            </p>
            {q.review && (
              <p className="text-muted">
                Revoir :{" "}
                <Link href={q.review.href} className="text-fg underline underline-offset-4 hover:no-underline">
                  {q.review.label}
                </Link>
              </p>
            )}
          </div>
        )}

        <div className="mt-5 flex items-center gap-2 border-t border-line pt-4">
          <button type="button" className={navBtn} onClick={() => setK(k - 1)} disabled={k === 0} aria-label="Question précédente">
            <ChevronLeft className="size-5" />
          </button>
          <button type="button" className={navBtn} onClick={() => setK(k + 1)} disabled={k === n - 1} aria-label="Question suivante">
            <ChevronRight className="size-5" />
          </button>
          <div className="ml-auto flex flex-wrap justify-end gap-2">
            {finished || (mode === "practice" && allLocked) ? (
              <button type="button" onClick={finished ? () => setPhase("result") : finish} className={mainBtn}>
                Voir le résultat
              </button>
            ) : mode === "practice" ? (
              locked[k] ? (
                <button type="button" onClick={() => setK(nextOpen() ?? k)} className={mainBtn}>
                  Suivant <ChevronRight className="size-4" />
                </button>
              ) : (
                (q.kind === "order" || q.kind === "number") && (
                  <button type="button" onClick={validate} disabled={!isComplete(q, value)} className={mainBtn}>
                    Valider
                  </button>
                )
              )
            ) : k < n - 1 ? (
              <button type="button" onClick={() => setK(k + 1)} className={mainBtn}>
                Suivant <ChevronRight className="size-4" />
              </button>
            ) : (
              <button type="button" onClick={finish} className={mainBtn}>
                Terminer
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
