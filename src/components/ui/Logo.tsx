import Link from "next/link";

/** Logo: three bars of an array being sorted + the site name. */
export function Logo({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link
      href="/"
      onNavigate={onNavigate}
      className="flex min-h-11 items-center gap-2.5 font-semibold tracking-tight"
      aria-label="SD Learn — accueil"
    >
      <span className="flex h-7 items-end gap-[3px]" aria-hidden>
        <span className="w-1.5 rounded-sm bg-ok" style={{ height: "40%" }} />
        <span className="w-1.5 rounded-sm bg-active" style={{ height: "70%" }} />
        <span className="w-1.5 rounded-sm bg-ptr" style={{ height: "100%" }} />
      </span>
      <span className="text-lg">
        SD<span className="text-muted">Learn</span>
      </span>
    </Link>
  );
}
