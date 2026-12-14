import type { Annale } from "./types";

/** Light list of the papers for the navigation (the full content stays out of the navbar bundle). Kept equal to `annales` by a test. */
export const annalesMeta: Pick<Annale, "slug" | "href" | "kind" | "year">[] = [
  { slug: "cc-2025", href: "/annales/cc-2025", kind: "devoir", year: "2024-2025" },
  { slug: "cc-2024", href: "/annales/cc-2024", kind: "devoir", year: "2023-2024" },
];
