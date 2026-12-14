import type { Metadata } from "next";
import { CompareRace } from "@/components/sorts/CompareRace";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LessonPosition } from "@/components/ui/Lesson";
import { locate } from "@/content/sitemap";

const loc = locate("/tris/comparer");

export const metadata: Metadata = { title: "Comparer les tris" };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
      <Breadcrumbs trail={loc.trail} />
      <header className="py-6">
        {loc.lesson && <LessonPosition lesson={loc.lesson} chapter={loc.trail[1]?.label ?? ""} />}
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Comparer les 4 tris</h1>
        <p className="mt-3 max-w-2xl text-muted sm:text-lg">
          Les quatre algorithmes trient le même tableau en même temps. Chaque étape est une comparaison ou un déplacement :
          regarde lequel finit le premier, et comment ça change quand le tableau est déjà trié ou inversé.
        </p>
      </header>
      <CompareRace />
    </div>
  );
}
