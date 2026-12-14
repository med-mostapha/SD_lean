import { chapters, type Chapter, type ChapterSlug, type Lesson } from "./chapters";
import { annalesMeta as annales } from "./annales/meta";
import { annaleLabel } from "./annales/types";

/** A link of the breadcrumb; the last crumb (current page) has no href. */
export type Crumb = { href?: string; label: string };
export type NavLink = { href: string; label: string };

export type Location = {
  /** Top section shown in the header on phones (absent on the home page). */
  section?: NavLink;
  /** Breadcrumb, always starting at Accueil; the last item is the current page. */
  trail: Crumb[];
  /** On a lesson page: its place in the chapter. */
  lesson?: { chapter: ChapterSlug; slug: string; index: number; count: number; prev?: NavLink; next?: NavLink };
};

const HOME: NavLink = { href: "/", label: "Accueil" };
const ANNALES: NavLink = { href: "/annales", label: "Annales" };
const QUIZ: NavLink = { href: "/quiz", label: "Quiz" };

const clean = (p: string) => (p.length > 1 ? p.replace(/[#?].*$/, "").replace(/\/+$/, "") : p);
const link = (l: { href: string; title: string }): NavLink => ({ href: l.href, label: l.title });

/** Lessons that have a page of their own (the tris "introduction" is the chapter page itself). */
export const lessonPages = (c: Chapter): Lesson[] => c.lessons.filter((l) => l.href !== c.href);

/** Where is this path in the site? Pure, so it is unit-tested on every route. */
export function locate(pathname: string): Location {
  const path = clean(pathname || "/");
  if (path === "/") return { trail: [{ label: "Accueil" }] };

  for (const c of chapters) {
    const section = { href: c.href, label: c.short };
    if (path === c.href) return { section, trail: [HOME, { label: c.title }] };
    const pages = lessonPages(c);
    const k = pages.findIndex((l) => l.href === path);
    if (k >= 0) {
      const l = pages[k];
      return {
        section,
        trail: [HOME, { href: c.href, label: c.title }, { label: l.title }],
        lesson: {
          chapter: c.slug,
          slug: l.slug,
          index: k + 1,
          count: pages.length,
          prev: k > 0 ? link(pages[k - 1]) : undefined,
          next: k < pages.length - 1 ? link(pages[k + 1]) : undefined,
        },
      };
    }
  }

  if (path === ANNALES.href) return { section: ANNALES, trail: [HOME, { label: "Annales" }] };
  const paper = annales.find((a) => a.href === path);
  if (paper) return { section: ANNALES, trail: [HOME, ANNALES, { label: annaleLabel(paper) }] };

  if (path === QUIZ.href) return { section: QUIZ, trail: [HOME, { label: "Quiz" }] };
  if (path === "/quiz/examen") return { section: QUIZ, trail: [HOME, QUIZ, { label: "Examen blanc" }] };
  const qc = chapters.find((c) => path === `/quiz/${c.slug}`);
  if (qc) return { section: QUIZ, trail: [HOME, QUIZ, { label: qc.short }] };

  return { trail: [HOME, { label: "Page introuvable" }] };
}

/** A sub-page in the phone menu; a lesson carries its chapter so the menu can show ✓ when it is done. */
export type SubPage = NavLink & { lesson?: { chapter: ChapterSlug; lesson: Lesson } };

/** Sub-pages listed under a section in the phone menu. */
export function subPages(href: string): SubPage[] {
  const c = chapters.find((x) => x.href === href);
  if (c) return lessonPages(c).map((l) => ({ ...link(l), lesson: { chapter: c.slug, lesson: l } }));
  if (href === ANNALES.href) return annales.map((a) => ({ href: a.href, label: annaleLabel(a) }));
  if (href === QUIZ.href) return [...chapters.map((x) => ({ href: `/quiz/${x.slug}`, label: `Quiz · ${x.short}` })), { href: "/quiz/examen", label: "Examen blanc" }];
  return [];
}
