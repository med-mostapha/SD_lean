import Link from "next/link";
import { navLinks } from "@/content/chapters";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line">
      <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-muted sm:px-6">
        <nav aria-label="Pied de page">
          <ul className="grid grid-cols-2 gap-x-6 sm:flex sm:flex-wrap">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="flex min-h-11 items-center hover:text-fg">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-4 flex flex-col gap-2 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Basé sur le cours <span className="text-fg">Structures de données</span> — 2025/2026.
          </p>
          <p>Mohamed Elmoustapha Mohamedhen</p>
        </div>
      </div>
    </footer>
  );
}
