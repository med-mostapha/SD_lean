import type { Metadata } from "next";
import { chapter } from "@/content/chapters";
import { QuizChapterPage } from "@/components/quiz/QuizChapterPage";

export const metadata: Metadata = { title: `Quiz · ${chapter("listes-piles").short}` };

export default function Page() {
  return <QuizChapterPage slug="listes-piles" />;
}
