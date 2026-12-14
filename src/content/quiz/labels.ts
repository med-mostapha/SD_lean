import type { QuizQuestion } from "@/lib/quiz/types";

export const kindLabel: Record<QuizQuestion["kind"], string> = {
  qcm: "QCM",
  order: "Remettre dans l'ordre",
  output: "Que va afficher ce code ?",
  array: "État suivant du tableau",
  number: "Calcul",
};

/** First meaningful line of the code, to tell apart questions with the same wording in a list. */
export function codePreview(q: QuizQuestion): string | null {
  if (!q.code) return null;
  const line = q.code.split("\n").find((l) => l.trim() && !l.trim().startsWith("//") && !l.startsWith("#"));
  return line ? line.trim() + (q.code.trim().includes("\n") ? " …" : "") : null;
}
