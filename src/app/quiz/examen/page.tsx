import type { Metadata } from "next";
import { ExamPage } from "@/components/quiz/ExamPage";

export const metadata: Metadata = { title: "Examen blanc · Quiz" };

export default function Page() {
  return <ExamPage />;
}
