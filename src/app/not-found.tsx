import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { NotFoundHelp } from "@/components/errors/NotFoundHelp";
import { SiteLinks } from "@/components/errors/SiteLinks";
import { locate } from "@/content/sitemap";

export const metadata: Metadata = { title: "Page introuvable" };

/** 404 for every unknown address: inside the normal layout (navbar, theme), in French. */
export default function NotFound() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
      <Breadcrumbs trail={locate("/404-introuvable").trail} />
      <header className="py-6">
        <p className="font-mono text-sm text-muted">Erreur 404</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">Page introuvable</h1>
        <p className="mt-3 max-w-2xl text-muted sm:text-lg">
          Cette adresse ne correspond à aucune page du site. Le lien est peut-être mal écrit, ou la page a changé de place.
        </p>
        <Suspense fallback={null}>
          <NotFoundHelp />
        </Suspense>
      </header>
      <SiteLinks />
    </div>
  );
}
