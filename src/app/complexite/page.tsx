import type { Metadata } from "next";
import { chapter } from "@/content/chapters";
import { cxLessons } from "@/content/complexite";
import { LessonCard } from "@/components/progress/LessonCard";
import { Retenir } from "@/components/ui/Lesson";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { locate } from "@/content/sitemap";

const ch = chapter("complexite");

export const metadata: Metadata = { title: ch.title };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
      <Breadcrumbs trail={locate("/complexite").trail} />
      <header className="py-6 sm:py-8">
        <p className="text-sm text-muted">Chapitre {ch.number}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{ch.title}</h1>
        <p className="mt-3 max-w-2xl text-muted sm:text-lg">
          Deux algorithmes peuvent résoudre le même problème, l&apos;un en une fraction de seconde, l&apos;autre en plusieurs
          heures. La complexité mesure ce coût en fonction de la taille n des données, sans dépendre de la machine.
        </p>
      </header>

      <section aria-labelledby="lecons" className="pb-10">
        <h2 id="lecons" className="sr-only">
          Les leçons du chapitre
        </h2>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {cxLessons.map((l, k) => (
            <li key={l.slug}>
              <LessonCard chapter="complexite" lesson={l.slug} index={k + 1} intro={l.intro} />
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-line py-10">
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">L&apos;essentiel en une minute</h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Retenir title="Mesurer">
            <p>On compte les opérations élémentaires (comparaisons, affectations) en fonction de n.</p>
            <p>Une boucle de n tours : n opérations. Deux boucles imbriquées : n². Le tri par sélection : n(n-1)/2.</p>
          </Retenir>
          <Retenir title="Comparer">
            <p>O : borne supérieure, Ω : borne inférieure, Θ : les deux.</p>
            <p>1 &lt; log n &lt; n &lt; n log n &lt; n² : sélection, insertion et bulles sont en O(n²), fusion en O(n log n).</p>
          </Retenir>
        </div>
      </section>
    </div>
  );
}
