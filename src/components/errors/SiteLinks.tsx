import Link from "next/link";
import { chapters } from "@/content/chapters";
import { lessonPages } from "@/content/sitemap";

/** Every section with its lessons: the way out of a 404 or an error. */
export function SiteLinks() {
  return (
    <nav aria-label="Toutes les pages" className="mt-10 border-t border-line pt-8">
      <h2 className="font-semibold">Toutes les pages</h2>
      <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {chapters.map((c) => (
          <div key={c.slug}>
            <Link href={c.href} className="flex min-h-11 items-center font-medium hover:underline">
              {c.number}. {c.title}
            </Link>
            <ul className="border-l border-line pl-3">
              {lessonPages(c).map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="flex min-h-11 items-center text-sm text-muted hover:text-fg">
                    {l.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <Link href="/annales" className="flex min-h-11 items-center font-medium hover:underline">
            Annales
          </Link>
          <Link href="/quiz" className="flex min-h-11 items-center font-medium hover:underline">
            Quiz et examen blanc
          </Link>
        </div>
      </div>
    </nav>
  );
}
