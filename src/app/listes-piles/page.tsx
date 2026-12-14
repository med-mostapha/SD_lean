import type { Metadata } from "next";
import { chapter } from "@/content/chapters";
import { lpLessons } from "@/content/listes";
import { LessonCard } from "@/components/progress/LessonCard";
import { Retenir } from "@/components/ui/Lesson";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { locate } from "@/content/sitemap";

const ch = chapter("listes-piles");

export const metadata: Metadata = { title: ch.title };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
      <Breadcrumbs trail={locate("/listes-piles").trail} />
      <header className="py-6 sm:py-8">
        <p className="text-sm text-muted">Chapitre {ch.number}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{ch.title}</h1>
        <p className="mt-3 max-w-2xl text-muted sm:text-lg">
          Une liste linéaire est une suite d&apos;éléments de même type repérés par leur emplacement. Son nombre
          d&apos;éléments n peut varier pendant l&apos;exécution : on la construit avec des nœuds reliés par des pointeurs.
          Une pile est une liste où l&apos;on ajoute et retire toujours du même côté.
        </p>
      </header>

      <section aria-labelledby="lecons" className="pb-10">
        <h2 id="lecons" className="sr-only">
          Les leçons du chapitre
        </h2>
        <ol className="grid gap-3 sm:grid-cols-2">
          {lpLessons.map((l, k) => (
            <li key={l.slug}>
              <LessonCard chapter="listes-piles" lesson={l.slug} index={k + 1} intro={l.intro} />
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-line py-10">
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">L&apos;essentiel en une minute</h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Retenir title="Liste chaînée">
            <p>Chaque nœud contient une valeur (val) et l&apos;adresse du nœud suivant (suiv) ; le dernier pointe vers NULL.</p>
            <p>On y accède à partir de la tête, de façon séquentielle. Les nœuds ne sont pas contigus en mémoire.</p>
          </Retenir>
          <Retenir title="Pile">
            <p>On empile et on dépile au sommet : le dernier entré est le premier sorti (LIFO).</p>
            <p>En mémoire : des Place [val | prec] ; la Pile est un pointeur vers le sommet, NULL si elle est vide.</p>
          </Retenir>
        </div>
      </section>
    </div>
  );
}
