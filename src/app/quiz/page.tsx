import type { Metadata } from "next";
import Link from "next/link";
import { ChapterQuizCards, ExamHistory, Mistakes } from "@/components/quiz/QuizHub";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { locate } from "@/content/sitemap";

export const metadata: Metadata = { title: "Quiz & QCM" };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
      <Breadcrumbs trail={locate("/quiz").trail} />
      <header className="py-6 sm:py-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Quiz & QCM</h1>
        <p className="mt-3 max-w-2xl text-muted sm:text-lg">
          Entraîne-toi chapitre par chapitre, puis passe un examen blanc chronométré. Il y a des QCM, des étapes à remettre
          dans l&apos;ordre, du code dont il faut prévoir l&apos;affichage, l&apos;état suivant d&apos;un tableau pendant un tri et des calculs.
        </p>
      </header>

      <section aria-labelledby="chapitres" className="pb-10">
        <h2 id="chapitres" className="text-xl font-bold tracking-tight sm:text-2xl">
          S&apos;entraîner par chapitre
        </h2>
        <p className="mt-1 text-sm text-muted">La correction s&apos;affiche après chaque réponse.</p>
        <div className="mt-4">
          <ChapterQuizCards />
        </div>
      </section>

      <section aria-labelledby="examen" className="border-t border-line py-10">
        <h2 id="examen" className="text-xl font-bold tracking-tight sm:text-2xl">
          Examen blanc
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          10 ou 20 questions mélangées, 15 ou 30 minutes. Pas de correction avant la fin, puis ton score par chapitre.
        </p>
        <Link href="/quiz/examen" className="mt-4 inline-flex min-h-12 items-center rounded-xl bg-fg px-6 font-semibold text-bg hover:opacity-90">
          Préparer un examen
        </Link>
        <h3 className="mt-6 text-sm font-semibold">Derniers examens</h3>
        <div className="max-w-3xl">
          <ExamHistory />
        </div>
      </section>

      <section aria-labelledby="erreurs" className="border-t border-line py-10">
        <h2 id="erreurs" className="text-xl font-bold tracking-tight sm:text-2xl">
          Mes erreurs
        </h2>
        <Mistakes />
      </section>

      <section className="border-t border-line py-8 text-sm text-muted">
        Pour t&apos;entraîner sur de vrais sujets, va voir les{" "}
        <Link href="/annales" className="text-fg underline underline-offset-4 hover:no-underline">
          annales
        </Link>
        .
      </section>
    </div>
  );
}
