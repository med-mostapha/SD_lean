import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { sortLessons, sortOrder, summaryTable } from "@/content/tris";
import { MarkDone } from "@/components/ui/MarkDone";

export const metadata: Metadata = { title: "Les algorithmes de tri" };

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line py-10">
      <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
      <div className="mt-4 max-w-3xl leading-relaxed">{children}</div>
    </section>
  );
}

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
      <MarkDone chapter="tris" section="introduction" />
      <header className="py-8 sm:py-12">
        <p className="text-sm text-muted">Chapitre 3</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Les algorithmes de tri</h1>
        <p className="mt-3 max-w-2xl text-muted sm:text-lg">
          « Trier » signifie répartir des objets suivant certains critères. En algorithmique, c&apos;est classer une
          suite d&apos;éléments dans un ordre donné.
        </p>
      </header>

      <section aria-labelledby="liste" className="pb-10">
        <h2 id="liste" className="sr-only">
          Les quatre tris du cours
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {sortOrder.map((a, k) => {
            const l = sortLessons[a];
            return (
              <li key={a}>
                <Link
                  href={l.href}
                  className="glass flex h-full min-h-20 items-center justify-between gap-4 rounded-xl p-4 transition-colors hover:border-muted"
                >
                  <span>
                    <span className="font-mono text-xs text-muted">{k + 1}</span>
                    <span className="ml-2 font-semibold">{l.title}</span>
                    <span className="mt-1 block text-sm text-muted">{l.intro}</span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-muted" />
                </Link>
              </li>
            );
          })}
          <li className="sm:col-span-2">
            <Link
              href="/tris/comparer"
              className="flex min-h-14 items-center justify-between gap-4 rounded-xl border border-dashed border-line px-4 transition-colors hover:border-muted"
            >
              <span>
                <span className="font-semibold">Comparer les 4 tris</span>
                <span className="ml-2 text-sm text-muted">sur le même tableau, en même temps</span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted" />
            </Link>
          </li>
        </ul>
      </section>

      <Section title="Exemples de tris">
        <ul className="list-disc space-y-1.5 pl-5 marker:text-muted">
          <li>Trier N entiers dans l&apos;ordre croissant.</li>
          <li>Trier N étudiants dans l&apos;ordre décroissant de leurs moyennes (réels).</li>
          <li>Trier N noms dans l&apos;ordre alphabétique croissant.</li>
          <li>Trier des fichiers selon leurs tailles.</li>
        </ul>
        <p className="mt-4 text-muted">
          D&apos;une façon générale, tout ensemble muni d&apos;un ordre total peut fournir une suite d&apos;éléments à trier.
        </p>
      </Section>

      <Section title="Tris internes et tris externes">
        <dl className="space-y-4">
          <div>
            <dt className="font-semibold">Tris internes</dt>
            <dd className="text-muted">
              Pour des masses de données limitées, stockées dans une structure en mémoire centrale (exemple : un tableau).
              Ce sont les tris de ce chapitre.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Tris externes</dt>
            <dd className="text-muted">Pour de grandes masses de données, stockées dans des fichiers.</dd>
          </div>
        </dl>
      </Section>

      <Section title="Pourquoi trier ?">
        <p>Le tri est fondamental : une fois les données triées, beaucoup de problèmes deviennent faciles.</p>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 marker:text-muted">
          <li>La recherche d&apos;un élément.</li>
          <li>L&apos;unicité des éléments : après le tri, il suffit de tester les éléments voisins.</li>
          <li>Trouver le plus petit et le plus grand élément.</li>
          <li>Trouver le k-ième plus grand élément.</li>
        </ul>
      </Section>

      <Section title="Les familles de tris">
        <dl className="space-y-4">
          <div>
            <dt className="font-semibold">Tris simples</dt>
            <dd className="text-muted">
              Faciles à comprendre et à implémenter, mais peu performants sur de grandes données : sélection, insertion, bulles.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Tris efficaces</dt>
            <dd className="text-muted">
              Plus complexes, mais beaucoup plus rapides sur de grands volumes : fusion (MergeSort), tri rapide (QuickSort),
              tri par tas (HeapSort).
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Tris spécialisés</dt>
            <dd className="text-muted">
              Exploitent la nature des données au lieu de comparer les éléments un à un : tri par comptage, tri radix, tri
              par casier.
            </dd>
          </div>
        </dl>
      </Section>

      <section className="border-t border-line py-10">
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">Récapitulatif</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="text-muted">
              <tr className="border-b border-line">
                <th className="py-2 pr-4 font-medium">Tri</th>
                <th className="py-2 pr-4 font-medium">Meilleur cas</th>
                <th className="py-2 pr-4 font-medium">Cas moyen</th>
                <th className="py-2 pr-4 font-medium">Pire cas</th>
                <th className="py-2 pr-4 font-medium">En place</th>
                <th className="py-2 font-medium">Stable</th>
              </tr>
            </thead>
            <tbody>
              {summaryTable.map((r) => (
                <tr key={r.algo} className="border-b border-line">
                  <td className="py-2 pr-4">
                    <Link href={r.href} className="font-medium underline-offset-4 hover:underline">
                      {r.title}
                    </Link>
                  </td>
                  <td className="py-2 pr-4 font-mono">{r.best}</td>
                  <td className="py-2 pr-4 font-mono">{r.average}</td>
                  <td className="py-2 pr-4 font-mono">{r.worst}</td>
                  <td className="py-2 pr-4">{r.enPlace ? "oui" : "non (T1)"}</td>
                  <td className="py-2">{r.stable ? "oui" : "non"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-muted">
          Stable : deux éléments égaux gardent leur ordre d&apos;origine. Le tri par sélection ne l&apos;est pas, car un échange
          peut faire passer un élément devant un autre élément égal.
        </p>
      </section>
    </div>
  );
}
