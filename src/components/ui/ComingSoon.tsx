import Link from "next/link";
import { ArrowLeft } from "lucide-react";

/** Temporary page for chapters that are built in a later phase. */
export function ComingSoon({
  title,
  description,
  phase,
  topics,
}: {
  title: string;
  description: string;
  phase: number;
  topics: string[];
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-20">
      <p className="text-sm text-muted">En construction · phase {phase}</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-3 leading-relaxed text-muted">{description}</p>
      <div className="glass mt-8 rounded-2xl p-5">
        <h2 className="font-semibold">Au programme</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {topics.map((t) => (
            <li key={t} className="flex items-center gap-2 text-sm text-muted">
              <span className="size-1 rounded-full bg-muted" />
              {t}
            </li>
          ))}
        </ul>
      </div>
      <Link
        href="/"
        className="mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-active"
      >
        <ArrowLeft className="size-4" /> Retour à l&apos;accueil
      </Link>
    </div>
  );
}
