"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, ChevronLeft } from "lucide-react";
import { suggest } from "@/content/sitemap";

/** On the 404 page: the page the student probably meant, and a way back. */
export function NotFoundHelp() {
  const pathname = usePathname();
  const router = useRouter();
  const guess = suggest(pathname);
  const back = () => (window.history.length > 1 ? router.back() : router.push("/"));

  return (
    <div className="mt-6 space-y-4">
      <p className="text-sm text-muted">
        Adresse demandée : <code className="break-all rounded bg-elev px-1 py-0.5 font-mono text-fg">{pathname}</code>
      </p>
      {guess && (
        <Link
          href={guess.href}
          className="flex min-h-14 max-w-xl items-center justify-between gap-3 rounded-xl border border-line bg-card px-4 hover:border-muted"
        >
          <span>
            <span className="block text-xs text-muted">Tu cherchais peut-être</span>
            <span className="font-medium">{guess.label}</span>
          </span>
          <ArrowRight className="size-4 shrink-0 text-muted" aria-hidden />
        </Link>
      )}
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={back} className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-line px-4 text-sm font-medium hover:border-muted">
          <ChevronLeft className="size-4" aria-hidden />
          Page précédente
        </button>
        <Link href="/" className="inline-flex min-h-11 items-center rounded-lg bg-fg px-4 text-sm font-semibold text-bg hover:opacity-90">
          Retour à l&apos;accueil
        </Link>
      </div>
    </div>
  );
}
