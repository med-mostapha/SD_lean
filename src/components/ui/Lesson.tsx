import type { CodeLang } from "@/lib/highlight";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CodeText } from "./CodeText";
import { PagePlan } from "./PagePlan";
import { Breadcrumbs } from "./Breadcrumbs";
import { locate, type Location } from "@/content/sitemap";

/** "Leçon 2 sur 5 · Chapitre", with small ‹ › links to the neighbouring lessons. */
export function LessonPosition({ lesson, chapter }: { lesson: NonNullable<Location["lesson"]>; chapter: string }) {
  const small = "grid size-11 shrink-0 place-items-center rounded-lg border border-line hover:border-muted";
  return (
    <div className="mb-2 flex items-center gap-2 text-sm text-muted">
      <p className="min-w-0 flex-1 truncate">
        Leçon {lesson.index} sur {lesson.count} · {chapter}
      </p>
      {lesson.prev && (
        <Link href={lesson.prev.href} className={small} aria-label={`Leçon précédente : ${lesson.prev.label}`} title={lesson.prev.label}>
          <ChevronLeft className="size-4" aria-hidden />
        </Link>
      )}
      {lesson.next && (
        <Link href={lesson.next.href} className={small} aria-label={`Leçon suivante : ${lesson.next.label}`} title={lesson.next.label}>
          <ChevronRight className="size-4" aria-hidden />
        </Link>
      )}
    </div>
  );
}

type NavLink = { href: string; label: string };

/** Page frame of a lesson: breadcrumb, title, intro, content, previous / next links. */
export function LessonShell({
  path,
  title,
  intro,
  prev,
  next,
  status,
  children,
}: {
  /** The page's path: gives the breadcrumb and the lesson's place in the chapter (see locate()). */
  path: string;
  title: string;
  intro: React.ReactNode;
  prev?: NavLink;
  next?: NavLink;
  /** Lesson progress, shown under the intro. */
  status?: React.ReactNode;
  children: React.ReactNode;
}) {
  const loc = locate(path);
  return (
    <div data-plan-root className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
      <PagePlan />
      <Breadcrumbs trail={loc.trail} />
      <header className="py-6">
        {loc.lesson && <LessonPosition lesson={loc.lesson} chapter={loc.trail[1]?.label ?? ""} />}
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        <div className="mt-3 max-w-2xl text-muted sm:text-lg">{intro}</div>
        {status && <div className="mt-5">{status}</div>}
      </header>

      {children}

      {(prev || next) && (
        <nav aria-label="Leçons" className="grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
          {prev ? (
            <Link href={prev.href} className="flex min-h-14 items-center gap-2 rounded-xl border border-line px-4 hover:border-muted">
              <ChevronLeft className="size-4 shrink-0 text-muted" />
              <span>
                <span className="block text-xs text-muted">Précédent</span>
                {prev.label}
              </span>
            </Link>
          ) : (
            <span className="hidden sm:block" />
          )}
          {next && (
            <Link href={next.href} className="flex min-h-14 items-center justify-end gap-2 rounded-xl border border-line px-4 text-right hover:border-muted">
              <span>
                <span className="block text-xs text-muted">Suivant</span>
                {next.label}
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted" />
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}

export function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} data-plan={title} aria-labelledby={`${id}-t`} className="scroll-mt-20 border-t border-line py-10">
      <h2 id={`${id}-t`} className="text-xl font-bold tracking-tight sm:text-2xl">
        {title}
      </h2>
      <div className="mt-4 space-y-5">{children}</div>
    </section>
  );
}

/** Text column with a readable width. */
export function Prose({ children }: { children: React.ReactNode }) {
  return <div className="max-w-3xl space-y-3 leading-relaxed">{children}</div>;
}

/** "À retenir" box: a thin border, no decoration. */
export function Retenir({ title = "À retenir", children }: { title?: string; children: React.ReactNode }) {
  return (
    <div className="max-w-3xl rounded-xl border border-line border-l-4 border-l-fg/60 bg-elev p-4">
      <p className="text-sm font-semibold">{title}</p>
      <div className="mt-2 space-y-1.5 text-sm leading-relaxed">{children}</div>
    </div>
  );
}

/** Static code listing (C++ by default, or the course pseudo-code). */
export function Code({ children, lang = "cpp" }: { children: string; lang?: CodeLang }) {
  return (
    <pre className="max-w-3xl overflow-x-auto rounded-xl border border-line bg-bg px-4 py-3 font-mono text-[13px] leading-6">
      {children.split("\n").map((line, k) => (
        <div key={k}>{line ? <CodeText text={line} lang={lang} /> : " "}</div>
      ))}
    </pre>
  );
}

/** Inline code. */
export function C({ children }: { children: React.ReactNode }) {
  return <code className="rounded bg-elev px-1 py-0.5 font-mono text-[0.9em]">{children}</code>;
}
