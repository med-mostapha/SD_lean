import { Recorder, type Frame, type Item, type Mark, type Slot } from "@/lib/algorithms/types";

/**
 * Slides 29–33: a partially filled array (taille ≤ capacité).
 * Each operation returns the frames of its animation and the new state.
 * stats.affectations counts the element moves (décalages).
 */

export type ArrayState = { slots: Slot[]; taille: number; nextId: number };

export type ArrayOp =
  | { kind: "insert"; index: number; value: number }
  | { kind: "delete"; index: number }
  | { kind: "read"; index: number };

export const CAPACITE = 10;

export function initialArrayState(): ArrayState {
  const values = [12, 7, 5, 9];
  const slots: Slot[] = Array(CAPACITE).fill(null);
  values.forEach((v, i) => (slots[i] = { id: i, v }));
  return { slots, taille: values.length, nextId: values.length };
}

/** A still frame showing the current state (before any operation). */
export function arrayStateFrame(state: ArrayState, message: string): Frame {
  const marks: Partial<Record<number, Mark>> = {};
  for (let k = 0; k < state.taille; k++) marks[k] = "part";
  return {
    array: [...state.slots],
    marks,
    pointers: [{ name: "taille", index: state.taille }],
    line: null,
    message,
    stats: { comparaisons: 0, affectations: 0, echanges: 0 },
  };
}

/** Code listing for each operation, with step ids. */
export const opCode: Record<ArrayOp["kind"], [string | null, string][]> = {
  insert: [
    ["loop", "for (int k = taille; k > i; k--)"],
    ["shift", "    tab[k] = tab[k - 1];      // décalage à droite"],
    ["write", "tab[i] = v;"],
    ["size", "taille++;"],
  ],
  delete: [
    ["loop", "for (int k = i; k < taille - 1; k++)"],
    ["shift", "    tab[k] = tab[k + 1];      // décalage à gauche"],
    ["size", "taille--;"],
  ],
  read: [["read", "x = tab[i];                  // accès direct"]],
};

export function costOf(op: ArrayOp, taille: number): string {
  if (op.kind === "read") return "Θ(1)";
  if (op.kind === "insert") return op.index === taille ? "Θ(1)" : op.index === 0 ? "Θ(taille)" : "Θ(taille − i)";
  return op.index === taille - 1 ? "Θ(1)" : op.index === 0 ? "Θ(taille)" : "Θ(taille − i)";
}

export function validateOp(state: ArrayState, op: ArrayOp): string | null {
  const { taille } = state;
  if (op.kind === "insert") {
    if (taille >= CAPACITE) return `Le tableau est plein : taille = capacité = ${CAPACITE}. Impossible d'insérer.`;
    if (op.index < 0 || op.index > taille) return `Pour insérer, i doit être entre 0 et taille = ${taille}.`;
  } else {
    if (taille === 0) return "Le tableau est vide.";
    if (op.index < 0 || op.index > taille - 1) return `i doit être entre 0 et taille − 1 = ${taille - 1}.`;
  }
  return null;
}

export function runArrayOp(state: ArrayState, op: ArrayOp): { frames: Frame[]; state: ArrayState } {
  const r = new Recorder();
  const T = [...state.slots];
  let taille = state.taille;
  let nextId = state.nextId;
  const used = (extra: Partial<Record<number, Mark>> = {}) => {
    const m: Partial<Record<number, Mark>> = {};
    for (let k = 0; k < taille; k++) m[k] = "part";
    return { ...m, ...extra };
  };
  const ptrs = (more: { name: string; index: number }[] = []) => [{ name: "taille", index: taille }, ...more];

  if (op.kind === "read") {
    const i = op.index;
    r.push({
      array: T,
      marks: used({ [i]: "min" }),
      pointers: ptrs([{ name: "i", index: i }]),
      line: "read",
      message: `tab[${i}] = ${T[i]!.v}. L'adresse de tab[${i}] se calcule directement (d + ${i} × 4) : un seul accès, quel que soit i. Coût Θ(1).`,
    });
    return { frames: r.frames, state };
  }

  if (op.kind === "insert") {
    const { index: i, value } = op;
    r.push({
      array: T,
      marks: used(),
      pointers: ptrs([{ name: "i", index: i }]),
      line: null,
      message: `Insérer ${value} à l'indice ${i} (taille = ${taille}). Il faut d'abord libérer la case ${i} en décalant tab[${i}..${taille - 1}] d'une case vers la droite.`,
    });
    for (let k = taille; k > i; k--) {
      T[k] = T[k - 1];
      T[k - 1] = null;
      r.stats.affectations++;
      r.push({
        array: T,
        marks: used({ [k]: "swap" }),
        pointers: ptrs([{ name: "k", index: k }]),
        line: "shift",
        message: `tab[${k}] = tab[${k - 1}] : ${T[k]!.v} se décale à droite. (${r.stats.affectations} décalage${r.stats.affectations > 1 ? "s" : ""})`,
      });
    }
    if (taille === i) {
      r.push({
        array: T,
        marks: used(),
        pointers: ptrs([{ name: "i", index: i }]),
        line: "loop",
        message: `i = taille : la boucle ne fait aucun tour, aucun décalage n'est nécessaire.`,
      });
    }
    const item: Item = { id: nextId++, v: value };
    T[i] = item;
    r.push({
      array: T,
      marks: used({ [i]: "min" }),
      pointers: ptrs([{ name: "i", index: i }]),
      line: "write",
      message: `tab[${i}] = ${value}.`,
    });
    taille++;
    r.push({
      array: T,
      marks: used({ [i]: "min" }),
      pointers: ptrs(),
      line: "size",
      message: `taille++ → taille = ${taille}. ${r.stats.affectations} décalage${r.stats.affectations > 1 ? "s" : ""} : coût ${costOf(op, taille - 1)}.`,
    });
    return { frames: r.frames, state: { slots: T, taille, nextId } };
  }

  // delete
  const i = op.index;
  const removed = T[i]!;
  r.push({
    array: T,
    marks: used({ [i]: "swap" }),
    pointers: ptrs([{ name: "i", index: i }]),
    line: null,
    message: `Supprimer tab[${i}] = ${removed.v} (taille = ${taille}). Il faut boucher le trou en décalant tab[${i + 1}..${taille - 1}] d'une case vers la gauche.`,
  });
  T[i] = null;
  r.push({
    array: T,
    marks: used(),
    pointers: ptrs([{ name: "i", index: i }]),
    line: "loop",
    message: `${removed.v} est retiré : la case ${i} est vide.`,
  });
  for (let k = i; k < taille - 1; k++) {
    T[k] = T[k + 1];
    T[k + 1] = null;
    r.stats.affectations++;
    r.push({
      array: T,
      marks: used({ [k]: "swap" }),
      pointers: ptrs([{ name: "k", index: k }]),
      line: "shift",
      message: `tab[${k}] = tab[${k + 1}] : ${T[k]!.v} se décale à gauche. (${r.stats.affectations} décalage${r.stats.affectations > 1 ? "s" : ""})`,
    });
  }
  taille--;
  r.push({
    array: T,
    marks: used(),
    pointers: ptrs(),
    line: "size",
    message: `taille-- → taille = ${taille}. ${r.stats.affectations} décalage${r.stats.affectations > 1 ? "s" : ""} : coût ${costOf(op, taille + 1)}.`,
  });
  return { frames: r.frames, state: { slots: T, taille, nextId } };
}
