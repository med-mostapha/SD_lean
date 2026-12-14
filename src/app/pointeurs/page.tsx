import type { Metadata } from "next";
import { chapters } from "@/content/chapters";
import { ptrLessons } from "@/content/pointeurs";
import { Retenir } from "@/components/ui/Lesson";
import { LessonCard } from "@/components/progress/LessonCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { locate } from "@/content/sitemap";

const chapter = chapters.find((c) => c.slug === "pointeurs")!;

export const metadata: Metadata = { title: chapter.title };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
      <Breadcrumbs trail={locate("/pointeurs").trail} />
      <header className="py-6 sm:py-8">
        <p className="text-sm text-muted">Chapitre {chapter.number}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Pointeurs & tableaux</h1>
        <p className="mt-3 max-w-2xl text-muted sm:text-lg">
          La mémoire d&apos;un ordinateur est un ensemble de cases repérées par une adresse. Les pointeurs permettent de
          manipuler ces adresses : passer des variables à une fonction, parcourir un tableau, réserver de la mémoire
          pendant l&apos;exécution.
        </p>
      </header>

      <section aria-labelledby="lecons" className="pb-10">
        <h2 id="lecons" className="sr-only">
          Les leçons du chapitre
        </h2>
        <ol className="grid gap-3 sm:grid-cols-2">
          {ptrLessons.map((l, k) => (
            <li key={l.slug}>
              <LessonCard chapter="pointeurs" lesson={l.slug} index={k + 1} intro={l.intro} />
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-line py-10">
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">L&apos;essentiel en une minute</h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Retenir title="Les opérateurs">
            <p>
              <code className="font-mono">&amp;x</code> : l&apos;adresse de x.
            </p>
            <p>
              <code className="font-mono">int *p = &amp;x;</code> : p est un pointeur, il contient l&apos;adresse de x.
            </p>
            <p>
              <code className="font-mono">*p</code> : la variable pointée par p (ici x).
            </p>
            <p>
              <code className="font-mono">int &amp;r = x;</code> : r est une référence, un autre nom pour x.
            </p>
          </Retenir>
          <Retenir title="Tableaux et mémoire">
            <p>
              <code className="font-mono">T ≡ &amp;T[0]</code> et <code className="font-mono">T[i] ≡ *(T + i)</code>.
            </p>
            <p>Adresse de T[i] = d + i × t : accès en Θ(1).</p>
            <p>
              <code className="font-mono">new</code> / <code className="font-mono">delete</code>,{" "}
              <code className="font-mono">new int[n]</code> / <code className="font-mono">delete [] T</code>.
            </p>
            <p>Tableau partiellement rempli : taille ≤ capacité ; insérer au début coûte Θ(taille).</p>
          </Retenir>
        </div>
      </section>
    </div>
  );
}
