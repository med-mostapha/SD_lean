import { cc2024 } from "./cc-2024";
import { cc2025 } from "./cc-2025";
import type { Annale } from "./types";

/** All past papers, most recent first. To add an exam: a new file here + a folder in src/app/annales/. */
export const annales: Annale[] = [cc2025, cc2024];

export const annale = (slug: string) => annales.find((a) => a.slug === slug)!;
export const devoirs = annales.filter((a) => a.kind === "devoir");
export const examens = annales.filter((a) => a.kind === "examen");

export type { Annale, AQuestion, Block, Exercise } from "./types";
export { annaleLabel, questionCount } from "./types";
