import { describe, expect, it } from "vitest";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { chapters } from "@/content/chapters";
import { annalesMeta } from "@/content/annales/meta";
import { allPages, lessonPages, locate, subPages, suggest } from "@/content/sitemap";

describe("locate", () => {
  it("home has no section and a one-crumb trail", () => {
    expect(locate("/")).toEqual({ trail: [{ label: "Accueil" }] });
  });

  it("every lesson knows its chapter, its place and its neighbours", () => {
    for (const c of chapters) {
      const pages = lessonPages(c);
      pages.forEach((l, k) => {
        const loc = locate(l.href);
        expect(loc.section).toEqual({ href: c.href, label: c.short });
        expect(loc.trail.map((t) => t.label)).toEqual(["Accueil", c.title, l.title]);
        expect(loc.lesson).toMatchObject({ chapter: c.slug, slug: l.slug, index: k + 1, count: pages.length });
        expect(loc.lesson?.prev?.href).toBe(pages[k - 1]?.href);
        expect(loc.lesson?.next?.href).toBe(pages[k + 1]?.href);
      });
    }
  });

  it("ignores a trailing slash, a hash and a query", () => {
    expect(locate("/pointeurs/bases/#refs").lesson?.slug).toBe("bases");
    expect(locate("/quiz?x=1").section?.href).toBe("/quiz");
  });

  it("annales, quiz and unknown pages", () => {
    for (const a of annalesMeta) expect(locate(a.href).trail[1]).toEqual({ href: "/annales", label: "Annales" });
    expect(locate("/quiz/examen").trail.at(-1)?.label).toBe("Examen blanc");
    expect(locate("/quiz/tris").section?.href).toBe("/quiz");
    expect(locate("/nulle-part").section).toBeUndefined();
  });

  it("every page but the current one in a trail is a link", () => {
    const paths = ["/tris/fusion", "/annales", ...annalesMeta.map((a) => a.href), "/quiz/pointeurs"];
    for (const p of paths) {
      const t = locate(p).trail;
      expect(t.slice(0, -1).every((c) => c.href)).toBe(true);
      expect(t.at(-1)?.href).toBeUndefined();
    }
  });
});

describe("subPages", () => {
  it("lists the lessons of a chapter with their chapter, for the ✓ in the menu", () => {
    for (const c of chapters) {
      const subs = subPages(c.href);
      expect(subs.map((s) => s.href)).toEqual(lessonPages(c).map((l) => l.href));
      expect(subs.every((s) => s.lesson?.chapter === c.slug)).toBe(true);
    }
  });

  it("every sub-page is a known page of its section", () => {
    for (const href of ["/annales", "/quiz", ...chapters.map((c) => c.href)]) {
      for (const s of subPages(href)) expect(locate(s.href).section?.href).toBe(href);
    }
  });
});

describe("404 suggestion", () => {
  it("every page of allPages() is located", () => {
    for (const p of allPages()) expect(locate(p.href).trail.at(-1)?.label).not.toBe("Page introuvable");
  });

  it("a typo, a missing letter or accents lead to the right page", () => {
    expect(suggest("/tris/selections")?.href).toBe("/tris/selection");
    expect(suggest("/tris/bule")?.href).toBe("/tris/bulles");
    expect(suggest("/Complexité")?.href).toBe("/complexite");
    expect(suggest("/pointeur/bases")?.href).toBe("/pointeurs/bases");
    expect(suggest("/listes-piles/pile")?.href).toBe("/listes-piles/piles");
  });

  it("an unknown page inside a section suggests the section; nonsense suggests nothing", () => {
    expect(suggest("/pointeurs/une-page-qui-n-existe-pas")?.href).toBe("/pointeurs");
    expect(suggest("/annales/cc-2019-rattrapage-session-2")?.href).toBe("/annales");
    expect(suggest("/zzzzzzzzzzzzzzzzzzzzzzzzz")).toBeUndefined();
    expect(suggest("/")).toBeUndefined();
  });
});

describe("every route of src/app is in the site map", () => {
  // Routes on disk: every folder of src/app holding a page.tsx.
  const routes = (dir: string, base = ""): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? routes(join(dir, e.name), `${base}/${e.name}`) : e.name === "page.tsx" ? [base || "/"] : [],
    );
  const onDisk = routes(join(__dirname, "../src/app")).sort();

  it("allPages() lists exactly the pages on disk", () => {
    expect(allPages().map((p) => p.href).sort()).toEqual(onDisk);
  });

  it("every page but the home has a section and a breadcrumb back to Accueil", () => {
    for (const r of onDisk.filter((r) => r !== "/")) {
      const loc = locate(r);
      expect(loc.section, r).toBeDefined();
      expect(loc.trail[0], r).toEqual({ href: "/", label: "Accueil" });
      expect(loc.trail.at(-1)?.label, r).not.toBe("Page introuvable");
    }
  });
});
