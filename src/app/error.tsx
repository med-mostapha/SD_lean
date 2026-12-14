"use client"; // Error boundaries must be Client Components

import Link from "next/link";
import { useEffect } from "react";
import { RotateCcw } from "lucide-react";

/** An error while showing a page: in French, with "Réessayer" and a way home. The navbar stays. */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const digest = error instanceof Error && "digest" in error ? String((error as Error & { digest?: string }).digest ?? "") : "";

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="font-mono text-sm text-muted">Erreur</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">Cette page n&apos;a pas pu s&apos;afficher</h1>
      <p className="mt-3 max-w-2xl text-muted sm:text-lg">
        Un problème est survenu pendant l&apos;affichage. Ta progression, tes scores et le quiz en cours sont enregistrés dans le navigateur : rien n&apos;est
        perdu.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={() => retry()} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-fg px-4 text-sm font-semibold text-bg hover:opacity-90">
          <RotateCcw className="size-4" aria-hidden />
          Réessayer
        </button>
        <Link href="/" className="inline-flex min-h-11 items-center rounded-lg border border-line px-4 text-sm font-medium hover:border-muted">
          Retour à l&apos;accueil
        </Link>
      </div>
      {digest && <p className="mt-6 font-mono text-xs text-muted">Référence : {digest}</p>}
    </div>
  );
}
