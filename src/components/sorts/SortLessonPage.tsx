import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { sortLessons, sortOrder } from "@/content/tris";
import type { SortAlgo } from "@/lib/algorithms/types";
import { Qcm } from "@/components/quiz/Qcm";
import { LessonStatus } from "@/components/progress/LessonStatus";
import { SortStudio } from "./SortStudio";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LessonPosition } from "@/components/ui/Lesson";
import { PagePlan } from "@/components/ui/PagePlan";
import { locate } from "@/content/sitemap";

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} data-plan={title} aria-labelledby={`${id}-t`} className="scroll-mt-20 border-t border-line py-10">
      <h2 id={`${id}-t`} className="text-xl font-bold tracking-tight sm:text-2xl">
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function SortLessonPage({ algo }: { algo: SortAlgo }) {
  const l = sortLessons[algo];
  const pos = sortOrder.indexOf(algo);
  const prev = pos > 0 ? sortLessons[sortOrder[pos - 1]] : null;
  const next = pos < sortOrder.length - 1 ? sortLessons[sortOrder[pos + 1]] : null;
  const c = l.complexity;
  const loc = locate(l.href);

  return (
    <div data-plan-root className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
      <PagePlan />
      <Breadcrumbs trail={loc.trail} />

      <header className="py-6">
        {loc.lesson && <LessonPosition lesson={loc.lesson} chapter={loc.trail[1]?.label ?? ""} />}
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{l.title}</h1>
        <p className="mt-3 max-w-2xl text-muted sm:text-lg">{l.intro}</p>
        <div className="mt-5">
          <LessonStatus chapter="tris" lesson={algo} />
        </div>
      </header>

      <Section id="principe" title="Principe">
        <ol className="max-w-3xl list-decimal space-y-2 pl-5 leading-relaxed marker:text-muted">
          {l.principle.map((p) => (
            <li key={p} className="pl-1">
              {p}
            </li>
          ))}
        </ol>
      </Section>

      <Section id="animation" title="Animation pas à pas">
        <SortStudio algo={algo} />
      </Section>

      <Section id="complexite" title="Complexité">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[20rem] max-w-2xl text-left text-sm">
            <thead className="text-muted">
              <tr className="border-b border-line">
                <th className="py-2 pr-4 font-medium">Meilleur cas</th>
                <th className="py-2 pr-4 font-medium">Cas moyen</th>
                <th className="py-2 font-medium">Pire cas</th>
              </tr>
            </thead>
            <tbody>
              <tr className="font-mono text-base">
                <td className="py-2 pr-4">{c.best}</td>
                <td className="py-2 pr-4">{c.average}</td>
                <td className="py-2">{c.worst}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-muted">Mémoire : {c.memory}.</p>
        <ul className="mt-4 max-w-3xl list-disc space-y-2 pl-5 leading-relaxed marker:text-muted">
          {c.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">
          Essaie l&apos;animation avec « Déjà trié » puis « Ordre inverse » et compare le nombre de comparaisons.
        </p>
      </Section>

      <Section id="avantages" title="Avantages et inconvénients">
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <h3 className="font-semibold text-ok">Avantages</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 marker:text-ok">
              {l.avantages.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-swp">Inconvénients</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 marker:text-swp">
              {l.inconvenients.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section id="qcm" title="QCM">
        <Qcm questions={l.qcm} chapter="tris" lesson={algo} />
      </Section>

      <nav aria-label="Tris" className="grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
        {prev ? (
          <Link href={prev.href} className="flex min-h-14 items-center gap-2 rounded-xl border border-line px-4 hover:border-muted">
            <ChevronLeft className="size-4 text-muted" />
            <span>
              <span className="block text-xs text-muted">Précédent</span>
              {prev.title}
            </span>
          </Link>
        ) : (
          <Link href="/tris" className="flex min-h-14 items-center gap-2 rounded-xl border border-line px-4 hover:border-muted">
            <ChevronLeft className="size-4 text-muted" />
            <span>
              <span className="block text-xs text-muted">Retour</span>
              Introduction aux tris
            </span>
          </Link>
        )}
        <Link
          href={next ? next.href : "/tris/comparer"}
          className="flex min-h-14 items-center justify-end gap-2 rounded-xl border border-line px-4 text-right hover:border-muted"
        >
          <span>
            <span className="block text-xs text-muted">Suivant</span>
            {next ? next.title : "Comparer les 4 tris"}
          </span>
          <ChevronRight className="size-4 text-muted" />
        </Link>
      </nav>
    </div>
  );
}
