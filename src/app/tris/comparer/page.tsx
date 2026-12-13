import type { Metadata } from "next";
import Link from "next/link";
import { CompareRace } from "@/components/sorts/CompareRace";

export const metadata: Metadata = { title: "Comparer les tris" };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
      <nav aria-label="Fil d'Ariane" className="pt-6 text-sm text-muted">
        <Link href="/tris" className="hover:text-fg">
          Les tris
        </Link>
        <span className="mx-2">/</span>
        <span className="text-fg">Comparer</span>
      </nav>
      <header className="py-6">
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
