"use client"; // Error boundaries must be Client Components

import "./globals.css";

/**
 * Last resort, when the root layout itself fails: it replaces the whole document, so it has its
 * own <html> and <body>. Kept very simple (dark theme, the site default), in French.
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="fr" data-theme="dark">
      <body className="flex min-h-screen items-center bg-bg text-fg">
        <title>Erreur · SD Learn</title>
        <main className="mx-auto max-w-xl px-4 py-12">
          <p className="font-mono text-sm text-muted">Erreur</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Le site n&apos;a pas pu s&apos;afficher</h1>
          <p className="mt-3 text-muted">Ta progression est enregistrée dans le navigateur. Réessaie, ou recharge la page.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={() => retry()} className="min-h-11 rounded-lg bg-fg px-4 text-sm font-semibold text-bg">
              Réessayer
            </button>
            {/* A plain link: a full reload, the router may be the broken part. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className="inline-flex min-h-11 items-center rounded-lg border border-line px-4 text-sm font-medium">
              Retour à l&apos;accueil
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
