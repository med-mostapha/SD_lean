import type { Question } from "@/lib/algorithms/types";

/**
 * Memory scenarios: a small program is played line by line, and each step is a
 * snapshot of the memory (cells, pointer arrows, console output).
 */

export type CellState =
  | "new" // vient d'être créée
  | "changed" // sa valeur vient de changer
  | "read" // on lit sa valeur / son adresse
  | "garbage" // valeur indéterminée (non initialisée)
  | "freed"; // mémoire libérée (delete)

export type MemCell = {
  id: string;
  /** Region shown as a group header: "main", "swap(a, b)", "Tas (new)"... */
  region: string;
  name: string;
  /** Other names for the same cell (references). */
  aliases?: string[];
  addr: number;
  /** Displayed value; for a pointer, the address it holds. */
  value: string;
  /** For a pointer: id of the cell it points to (draws an arrow). */
  pointsTo?: string | null;
  type?: string;
  state?: CellState;
};

export type MemArrow = { from: string; to: string; dangling?: boolean };

export type MemFrame = {
  cells: MemCell[];
  arrows: MemArrow[];
  /** Index (0-based) of the active code line, or null. */
  line: number | null;
  message: string;
  output: string[];
  /** Expression being evaluated, shown as "expr = value". */
  expr?: { text: string; value: string };
  question?: Question;
};

export type Scenario = {
  id: string;
  title: string;
  code: string[];
  frames: MemFrame[];
};

type StepOpts = {
  expr?: { text: string; value: string };
  read?: string[];
  question?: Question;
};

/** Builder: mutate the memory, then call `step()` to record a frame. Changed cells are detected automatically. */
export class Scene {
  private cells: MemCell[] = [];
  private output: string[] = [];
  private prev = new Map<string, string>();
  private freed = new Set<string>();
  private garbage = new Set<string>();
  private dangling = new Set<string>();
  frames: MemFrame[] = [];

  constructor(
    public id: string,
    public title: string,
    public code: string[],
  ) {}

  /** Create a variable. `value: undefined` means not initialised ("?"). */
  alloc(c: { id: string; region: string; name: string; addr: number; value?: string; pointsTo?: string | null; type?: string; aliases?: string[] }) {
    this.cells.push({ ...c, value: c.value ?? "?" });
    if (c.value === undefined) this.garbage.add(c.id);
    return this;
  }

  set(id: string, value: string, pointsTo?: string | null) {
    const c = this.get(id);
    c.value = value;
    if (pointsTo !== undefined) c.pointsTo = pointsTo;
    this.garbage.delete(id);
    this.freed.delete(id);
    if (pointsTo !== undefined) this.dangling.delete(id);
    return this;
  }

  alias(id: string, name: string) {
    const c = this.get(id);
    c.aliases = [...(c.aliases ?? []), name];
    return this;
  }

  unalias(id: string, name: string) {
    const c = this.get(id);
    c.aliases = (c.aliases ?? []).filter((a) => a !== name);
    return this;
  }

  /** delete: the cell is freed; pointers to it become dangling. */
  free(id: string) {
    this.freed.add(id);
    for (const c of this.cells) if (c.pointsTo === id) this.dangling.add(c.id);
    return this;
  }

  /** Remove cells for good (end of a function, freed block that is no longer shown). */
  remove(pred: (c: MemCell) => boolean) {
    this.cells = this.cells.filter((c) => !pred(c));
    return this;
  }

  print(s: string) {
    this.output.push(s);
    return this;
  }

  get(id: string) {
    const c = this.cells.find((x) => x.id === id);
    if (!c) throw new Error(`cellule inconnue : ${id}`);
    return c;
  }

  step(line: number | null, message: string, opts: StepOpts = {}) {
    const cells = this.cells.map((c) => {
      const before = this.prev.get(c.id);
      let state: CellState | undefined;
      if (this.freed.has(c.id)) state = "freed";
      else if (before === undefined) state = "new";
      else if (before !== c.value + "|" + (c.aliases ?? []).join(",")) state = "changed";
      else if (opts.read?.includes(c.id)) state = "read";
      else if (this.garbage.has(c.id)) state = "garbage";
      if (state === "new" && this.garbage.has(c.id)) state = "garbage";
      return { ...c, aliases: c.aliases ? [...c.aliases] : undefined, state };
    });
    const ids = new Set(this.cells.map((c) => c.id));
    const arrows: MemArrow[] = this.cells
      .filter((c) => c.pointsTo && ids.has(c.pointsTo))
      .map((c) => ({ from: c.id, to: c.pointsTo!, dangling: this.dangling.has(c.id) }));
    this.frames.push({
      cells,
      arrows,
      line,
      message,
      output: [...this.output],
      expr: opts.expr,
      question: opts.question,
    });
    this.prev = new Map(this.cells.map((c) => [c.id, c.value + "|" + (c.aliases ?? []).join(",")]));
    return this;
  }

  build(): Scenario {
    return { id: this.id, title: this.title, code: this.code, frames: this.frames };
  }
}
