import type { CodeLang } from "@/lib/highlight";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CodeText } from "./CodeText";

type Crumb = { href?: string; label: string };
type NavLink = { href: string; label: string };

/** Page frame of a lesson: breadcrumb, title, intro, content, previous / next links. */
export function LessonShell({
  crumbs,
  title,
  intro,
  prev,
  next,
  status,
  children,
}: {
  crumbs: Crumb[];
  title: string;
  intro: React.ReactNode;
  prev?: NavLink;
  next?: NavLink;
  /** Lesson progress, shown under the intro. */
  status?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
      <nav aria-label="Fil d'Ariane" className="pt-6 text-sm text-muted">
        {crumbs.map((c, k) => (
          <span key={c.label}>
            {k > 0 && <span className="mx-2">/</span>}
            {c.href ? (
              <Link href={c.href} className="hover:text-fg">
                {c.label}
              </Link>
            ) : (
              <span className="text-fg">{c.label}</span>
            )}
          </span>
        ))}
      </nav>
      <header className="py-6">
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
    <section id={id} aria-labelledby={`${id}-t`} className="scroll-mt-20 border-t border-line py-10">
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
