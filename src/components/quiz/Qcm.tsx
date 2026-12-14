"use client";

import { Check, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import type { ChapterSlug } from "@/content/chapters";
import type { QcmQuestion } from "@/content/tris";
import { lessonQuestion } from "@/lib/quiz/lesson";
import { quizResult, saveQuizResult, useProgress } from "@/lib/progress";
import { recordAnswers } from "@/lib/quiz-progress";
import { QuizRunner, verdict } from "./QuizRunner";

/**
 * The lesson's QCM in one card: one question at a time, ‹ › to move, "Suivant" after each answer,
 * then the result, saved in localStorage (shown on the lesson card). Mistakes go to "Mes erreurs" in /quiz.
 */
export function Qcm({ questions, chapter, lesson }: { questions: QcmQuestion[]; chapter: ChapterSlug; lesson: string }) {
  const progress = useProgress();
  const stored = quizResult(progress, chapter, lesson);
  const qs = useMemo(() => questions.map((q, i) => lessonQuestion(chapter, lesson, q, i)), [questions, chapter, lesson]);
  // 0 = not started; each new attempt gets a new key so the runner starts fresh.
  const [attempt, setAttempt] = useState(0);

  if (attempt === 0 && stored) {
    return (
      <div className="glass max-w-3xl rounded-xl p-5">
        <p className="flex items-center gap-2 font-semibold text-ok">
          <Check className="size-5" aria-hidden /> QCM déjà fait
        </p>
        <p className="mt-2 text-2xl font-bold">
          {stored.last} / {stored.total}
          <span className="ml-3 text-sm font-normal text-muted">
            dernier résultat{stored.best > stored.last ? ` · meilleur ${stored.best}/${stored.total}` : ""}
          </span>
        </p>
        <p className="mt-1 text-sm text-muted">{verdict(stored.last, stored.total)}</p>
        <button type="button" onClick={() => setAttempt(1)} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg bg-fg px-4 text-sm font-semibold text-bg">
          <RotateCcw className="size-4" /> Refaire le QCM
        </button>
      </div>
    );
  }

  return (
    <QuizRunner
      key={attempt}
      questions={qs}
      mode="practice"
      onFinish={(res) => {
        saveQuizResult(chapter, lesson, res.filter((r) => r.right).length, res.length);
        recordAnswers(res);
      }}
      onRestart={() => setAttempt((a) => a + 1)}
      restartLabel="Refaire le QCM"
    />
  );
}
