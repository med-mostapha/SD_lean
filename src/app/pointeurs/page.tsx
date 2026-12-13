import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { chapters } from "@/content/chapters";
import { ptrLessons } from "@/content/pointeurs";
import { Retenir } from "@/components/ui/Lesson";

const chapter = chapters.find((c) => c.slug === "pointeurs")!;

export const metadata: Metadata = { title: chapter.title };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
      <header className="py-8 sm:py-12">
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
              <Link href={l.href} className="glass flex h-full min-h-20 items-center justify-between gap-4 rounded-xl p-4 transition-colors hover:border-muted">
                <span>
                  <span className="font-mono text-xs text-muted">{k + 1}</span>
                  <span className="ml-2 font-semibold">{l.title}</span>
                  <span className="mt-1 block text-sm text-muted">{l.intro}</span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-muted" />
              </Link>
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
