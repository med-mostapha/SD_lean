import Link from "next/link";
import { HeroSortDemo } from "@/components/home/HeroSortDemo";
import { ChapterCards } from "@/components/home/ChapterCards";

const steps = [
  {
    title: "Lire le principe.",
    text: "Chaque leçon reprend le cours : définitions, pseudo-code et exemples du professeur.",
  },
  {
    title: "Regarder chaque étape.",
    text: "Les animations avancent pas à pas : chaque comparaison, chaque échange, chaque déplacement de pointeur. Tu peux revenir en arrière.",
  },
  {
    title: "S'entraîner.",
    text: "Un QCM à la fin de chaque leçon, des exercices « prédis l'étape suivante » et un examen blanc chronométré.",
  },
];

const legend = [
  { color: "var(--active)", label: "Élément courant" },
  { color: "var(--ptr)", label: "Pointeur" },
  { color: "var(--cmp)", label: "Comparaison" },
  { color: "var(--swp)", label: "Échange" },
  { color: "var(--ok)", label: "Trié / correct" },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      {/* Hero */}
      <section className="grid items-center gap-10 py-10 sm:py-16 lg:grid-cols-2 lg:gap-12 lg:py-20">
        <div>
          <p className="text-sm text-muted">Structures de données · 2025/2026</p>
          <h1 className="mt-3 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Les structures de données, étape par étape.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Complexité, pointeurs, tableaux, tris, listes et piles : regarde chaque
            algorithme s&apos;exécuter, avance au rythme que tu veux, puis vérifie
            ce que tu as compris avec des QCM.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/complexite"
              className="flex min-h-12 items-center justify-center rounded-xl bg-fg px-6 font-semibold text-bg transition-opacity hover:opacity-90"
            >
              Commencer le cours
            </Link>
            <Link
              href="/quiz"
              className="flex min-h-12 items-center justify-center rounded-xl border border-line px-6 font-semibold transition-colors hover:border-muted"
            >
              Tester mes connaissances
            </Link>
          </div>
        </div>
        <HeroSortDemo />
      </section>

      {/* Chapters */}
      <section aria-labelledby="chapitres" className="py-8">
        <h2 id="chapitres" className="text-2xl font-bold tracking-tight sm:text-3xl">
          Les chapitres
        </h2>
        <p className="mt-2 text-muted">
          Suis-les dans l&apos;ordre ou va directement à celui qui te pose problème.
        </p>
        <div className="mt-6">
          <ChapterCards />
        </div>
        <Link
          href="/annales"
          className="mt-4 flex min-h-14 items-center justify-between gap-3 rounded-xl border border-line px-4 py-3 transition-colors hover:border-muted"
        >
          <span>
            <span className="font-semibold">Annales</span>
            <span className="text-muted"> · les devoirs des années précédentes, corrigés et animés</span>
          </span>
          <span aria-hidden className="text-muted">→</span>
        </Link>
      </section>

      {/* Method: plain numbered list */}
      <section aria-labelledby="methode" className="py-12">
        <h2 id="methode" className="text-2xl font-bold tracking-tight sm:text-3xl">
          Comment apprendre ici
        </h2>
        <ol className="mt-5 max-w-3xl list-decimal space-y-3 pl-5 leading-relaxed marker:text-muted">
          {steps.map((s) => (
            <li key={s.title} className="pl-1">
              <span className="font-semibold">{s.title}</span>{" "}
              <span className="text-muted">{s.text}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Color legend */}
      <section aria-labelledby="couleurs" className="border-t border-line py-8">
        <h2 id="couleurs" className="font-semibold">
          Le code couleur des animations
        </h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:gap-6">
          {legend.map((l) => (
            <li key={l.label} className="flex items-center gap-2 text-sm text-muted">
              <span className="size-3 rounded-sm" style={{ backgroundColor: l.color }} />
              {l.label}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
