/**
 * Step engine shared by every animation: an algorithm is a pure function that
 * returns the list of frames; components only render frames.
 */

/** A value with a stable id, so the UI can animate it when it moves. */
export type Item = { id: number; v: number };

/** A slot of an array: an item, or empty (lifted key, element moved to T1...). */
export type Slot = Item | null;

export type Mark =
  | "compare" // en cours de comparaison (amber)
  | "swap" // échangé / déplacé (rose)
  | "min" // minimum courant, valeur à insérer (cyan)
  | "sorted" // à sa place définitive (green)
  | "part" // partie déjà triée mais pas définitive (green outline)
  | "range" // sous-tableau actif (fusion)
  | "dim"; // hors de la zone de travail

export type Pointer = { name: string; index: number; row?: "T" | "T1" | "key" };

export type Stats = {
  comparaisons: number;
  affectations: number;
  echanges: number;
};

/** A "predict the next step" question asked before going past this frame. */
export type Question = {
  prompt: string;
  options: string[];
  answer: number;
  explain: string;
};

export type MergeState = {
  t1: Slot[];
  /** Key of the active call, `${deb}-${fin}`. */
  active: string | null;
  /** Calls currently on the recursion stack (outermost first). */
  stack: string[];
  /** Calls already finished (their range is sorted). */
  done: string[];
  t1Marks: Partial<Record<number, Mark>>;
};

export type Frame = {
  array: Slot[];
  marks: Partial<Record<number, Mark>>;
  pointers: Pointer[];
  /** Id of the active pseudo-code line (see the listings in src/content). */
  line: string | null;
  message: string;
  stats: Stats;
  /** Insertion sort: the lifted value and the column it floats above. */
  key?: { item: Item; index: number } | null;
  merge?: MergeState;
  /** Label of a step that matches a line of the course slides ("Étape 2", "Itération 1"...). */
  checkpoint?: string;
  question?: Question;
};

export type SortAlgo = "selection" | "insertion" | "bulles" | "fusion";

export type SortOptions = { optimized?: boolean };

export function toItems(values: number[]): Item[] {
  return values.map((v, id) => ({ id, v }));
}

export function values(slots: Slot[]): (number | null)[] {
  return slots.map((s) => (s ? s.v : null));
}

/** Small helper that keeps the running state and pushes immutable frames. */
export class Recorder {
  frames: Frame[] = [];
  stats: Stats = { comparaisons: 0, affectations: 0, echanges: 0 };

  push(f: Omit<Frame, "stats" | "array"> & { array: Slot[] }) {
    this.frames.push({
      ...f,
      array: [...f.array],
      stats: { ...this.stats },
    });
  }
}

/** Distinct values as answer options, sorted, with the right answer's index. */
export function valueOptions(candidates: number[], answer: number) {
  const options = [...new Set(candidates)].sort((a, b) => a - b);
  return { options: options.map(String), answer: options.indexOf(answer) };
}
