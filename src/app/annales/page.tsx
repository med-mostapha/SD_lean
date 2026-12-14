import type { Metadata } from "next";
import { devoirs, examens } from "@/content/annales";
import { PaperCard } from "@/components/annales/PaperCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { locate } from "@/content/sitemap";

export const metadata: Metadata = { title: "Annales" };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
      <Breadcrumbs trail={locate("/annales").trail} />
      <header className="py-6 sm:py-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Annales</h1>
        <p className="mt-3 max-w-2xl text-muted sm:text-lg">
          Les devoirs des années précédentes, retapés, avec le corrigé. Quand le corrigé officiel contient une
          erreur, une version corrigée l&apos;explique ; quand il n&apos;y en a pas, une solution est proposée.
          Les questions difficiles ont une animation qui montre la réponse pas à pas.
        </p>
      </header>

      <section aria-labelledby="comment" className="max-w-3xl pb-8">
        <h2 id="comment" className="font-semibold">
          Comment s&apos;entraîner
        </h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-muted">
          <li>Lance le « mode devoir » : chronomètre, sans indice ni corrigé.</li>
          <li>À la fin, ouvre le corrigé de chaque question et compare avec ta réponse.</li>
          <li>Note chaque question « Réussi » ou « À revoir », puis relis les leçons proposées pour celles à revoir.</li>
        </ol>
      </section>

      <section aria-labelledby="devoirs" className="border-t border-line py-8">
        <h2 id="devoirs" className="text-xl font-bold tracking-tight sm:text-2xl">
          Devoirs
        </h2>
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {devoirs.map((a) => (
            <li key={a.slug}>
              <PaperCard a={a} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="examens" className="border-t border-line py-8">
        <h2 id="examens" className="text-xl font-bold tracking-tight sm:text-2xl">
          Examens
        </h2>
        {examens.length === 0 ? (
          <p className="mt-3 text-muted">Les examens des années précédentes seront ajoutés ici bientôt.</p>
        ) : (
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {examens.map((a) => (
              <li key={a.slug}>
                <PaperCard a={a} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
