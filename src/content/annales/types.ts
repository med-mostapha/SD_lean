import type { ChapterSlug } from "@/content/chapters";

/**
 * Past papers (devoirs, examens). One file per paper; text uses `backticks` for inline code.
 * Never put scans, handwriting or full student names here.
 */
export type Block =
  | { t: "p"; text: string }
  | { t: "code"; code: string; lang?: "cpp" | "pseudo" }
  | { t: "list"; items: string[]; ordered?: boolean; start?: number }
  | { t: "table"; head: string[]; rows: string[][] }
  | { t: "out"; lines: string[] }
  | { t: "note"; text: string }
  | { t: "figure"; id: FigureId };

export type FigureId = "cc25-liste" | "cc24-terrain";

export type DemoId = "boucle" | "structs-cc24" | "structs-cc25" | "ldc" | "pile-genre" | "circulaire";

export type AQuestion = {
  id: string;
  /** "a", "b", "1"… */
  label: string;
  prompt: Block[];
  hint?: string;
  /** The official correction, as written. */
  official?: Block[];
  /** Our fixed version when the official correction has a mistake. */
  fixed?: { why: string; solution: Block[] };
  /** "Corrigé proposé (non officiel)" when there is no official correction. */
  proposed?: Block[];
  demo?: DemoId;
  review?: { href: string; label: string }[];
};

export type Exercise = {
  id: string;
  title: string;
  points: number;
  bonus?: boolean;
  statement: Block[];
  questions: AQuestion[];
};

export type Annale = {
  slug: string;
  href: string;
  kind: "devoir" | "examen";
  title: string;
  year: string;
  /** Minutes. */
  duration: number;
  rules: string;
  total: number;
  chapters: ChapterSlug[];
  /** Short summary for the index card. */
  summary: string;
  /** What was changed from the original paper (names, typos), shown on the page. */
  notes?: string[];
  exercises: Exercise[];
};

export const questionCount = (a: Annale) => a.exercises.reduce((s, e) => s + e.questions.length, 0);

export const annaleLabel = (a: Pick<Annale, "kind" | "year">) => `${a.kind === "devoir" ? "Devoir" : "Examen"} ${a.year}`;
