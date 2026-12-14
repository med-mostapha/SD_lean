import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { Crumb } from "@/content/sitemap";

/**
 * Where am I: on phones a single "‹ Parent" link (big touch target), from 640 px the full trail
 * "Accueil / Chapitre / Leçon". The last crumb is the current page.
 */
export function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  if (trail.length < 2) return null;
  const parent = [...trail.slice(0, -1)].reverse().find((c) => c.href)!;
  return (
    <nav aria-label="Fil d'Ariane" className="pt-4 text-sm text-muted">
      <Link href={parent.href!} className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-lg px-2 hover:text-fg sm:hidden">
        <ChevronLeft className="size-4" aria-hidden />
        {parent.label}
      </Link>
      <ol className="hidden flex-wrap items-center sm:flex">
        {trail.map((c, k) => (
          <li key={`${k}-${c.label}`} className="flex items-center">
            {k > 0 && (
              <span aria-hidden className="mx-2">
                /
              </span>
            )}
            {c.href && k < trail.length - 1 ? (
              <Link href={c.href} className="inline-flex min-h-11 items-center hover:text-fg">
                {c.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-fg">
                {c.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
