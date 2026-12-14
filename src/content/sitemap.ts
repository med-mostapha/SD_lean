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

/** Every page of the site with its label (used by the 404 suggestion and the tests). */
export function allPages(): NavLink[] {
  const out: NavLink[] = [HOME];
  for (const c of chapters) out.push({ href: c.href, label: c.title }, ...lessonPages(c).map(link));
  out.push(ANNALES, ...subPages(ANNALES.href), QUIZ, ...subPages(QUIZ.href));
  return out;
}

/** Edit distance between two short strings (paths). */
function distance(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

/** Strip accents and case so "/Complexité" matches "/complexite". */
const norm = (p: string) => clean(p).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/**
 * For a 404: the page the student probably meant. A small typo (edit distance ≤ 3, or ≤ a quarter
 * of the length) wins; otherwise the deepest known section the path starts with; otherwise nothing.
 */
export function suggest(pathname: string): NavLink | undefined {
  const path = norm(pathname || "/");
  if (path === "/") return undefined;
  const pages = allPages().filter((p) => p.href !== "/");
  let best: NavLink | undefined;
  let bestD = Infinity;
  for (const p of pages) {
    const d = distance(path, p.href);
    if (d < bestD) [best, bestD] = [p, d];
  }
  if (best && bestD > 0 && bestD <= Math.max(3, Math.floor(path.length / 4))) return best;
  if (best && bestD === 0) return best;
  return pages.filter((p) => path.startsWith(p.href + "/")).sort((x, y) => y.href.length - x.href.length)[0];
}
