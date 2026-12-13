import type { LNode } from "@/lib/scenarios/linkedList";

/**
 * CC 2024-2025, exercice 3: sorted circular doubly linked list with a pointer on the head (tête),
 * a pointer on the middle element (Mil) and the parity of the number of elements.
 * Conventions (from the figure: 5 elements, parité = 0, Mil on the 3rd):
 *  - parité = 1 if the number of elements is even, 0 otherwise (the empty list counts as even);
 *  - Mil is the element of index ⌊(n − 1) / 2⌋ (the lower middle when n is even).
 * Every operation is done with the pointers only, like the C++ solution: the count n is never stored.
 */

export type CNode = { id: number; val: number; suiv: number; prec: number };
export type CListe = { nodes: Record<number, CNode>; tete: number | null; mil: number | null; parite: 0 | 1; nextId: number };

export const listeVide = (): CListe => ({ nodes: {}, tete: null, mil: null, parite: 1, nextId: 1 });

const clone = (L: CListe): CListe => ({ ...L, nodes: Object.fromEntries(Object.entries(L.nodes).map(([k, n]) => [k, { ...n }])) });

export type OpTrace = { liste: CListe; steps: string[]; newId?: number; removedId?: number };

export function inserer(src: CListe, e: number): OpTrace {
  const L = clone(src);
  const steps: string[] = [];
  const q: CNode = { id: L.nextId, val: e, suiv: L.nextId, prec: L.nextId };
  L.nextId++;
  L.nodes[q.id] = q;
  if (L.tete === null) {
    L.tete = L.mil = q.id;
    L.parite = 0;
    steps.push("Liste vide : Q devient la tête et le milieu ; Q->suiv = Q->prec = Q (un seul élément, la liste boucle sur lui-même).", "parité = 0 (1 élément, impair).");
    return { liste: L, steps, newId: q.id };
  }
  const N = (id: number) => L.nodes[id];
  let p: number;
  if (e < N(L.tete).val) {
    p = N(L.tete).prec; // insert after the last one, then Q becomes the head
    steps.push(`${e} < ${N(L.tete).val} (tête) : Q se place avant la tête, donc après le dernier élément, et devient la nouvelle tête.`);
  } else {
    p = L.tete;
    let k = 0;
    while (N(p).suiv !== L.tete && N(N(p).suiv).val <= e) {
      p = N(p).suiv;
      k++;
    }
    steps.push(`On avance depuis la tête tant que le suivant est ≤ ${e} (${k} pas) : Q se place après ${N(p).val}.`);
  }
  const s = N(p).suiv;
  q.prec = p;
  q.suiv = s;
  N(s).prec = q.id;
  N(p).suiv = q.id;
  steps.push(`Q->prec = ${N(p).val}, Q->suiv = ${N(s).val} ; ${N(p).val}->suiv = Q et ${N(s).val}->prec = Q.`);
  if (e < N(L.tete).val) L.tete = q.id;
  const avantMil = e < N(L.mil!).val;
  if (L.parite === 0) {
    // n odd → n + 1 even: the middle index does not change
    if (avantMil) {
      L.mil = N(L.mil!).prec;
      steps.push(`n était impair (parité 0) et Q est avant Mil : Mil recule d'un élément (Mil = Mil->prec).`);
    } else steps.push(`n était impair (parité 0) et Q est après Mil : Mil ne bouge pas.`);
  } else {
    // n even → n + 1 odd: the middle index grows by one
    if (avantMil) steps.push(`n était pair (parité 1) et Q est avant Mil : Mil ne bouge pas (son rang augmente déjà de 1).`);
    else {
      L.mil = N(L.mil!).suiv;
      steps.push(`n était pair (parité 1) et Q est après Mil : Mil avance d'un élément (Mil = Mil->suiv).`);
    }
  }
  L.parite = L.parite === 0 ? 1 : 0;
  steps.push(`parité = ${L.parite} (le nombre d'éléments est maintenant ${L.parite === 1 ? "pair" : "impair"}).`);
  return { liste: L, steps, newId: q.id };
}

/** Delete the element at position i (1 = the head). */
export function supprimer(src: CListe, i: number): OpTrace {
  const L = clone(src);
  const steps: string[] = [];
  if (L.tete === null) return { liste: L, steps: ["La liste est vide : rien à supprimer (erreur)."] };
  const N = (id: number) => L.nodes[id];
  let p = L.tete;
  let passeMil = p === L.mil;
  for (let k = 1; k < i; k++) {
    p = N(p).suiv;
    if (p === L.tete) return { liste: src, steps: [`La position ${i} n'existe pas : la liste a moins de ${i} éléments (on est revenu à la tête).`] };
    if (p === L.mil) passeMil = true;
  }
  steps.push(`On avance de la tête jusqu'à la position ${i} : l'élément ${N(p).val}.`);
  const removed = p;
  if (N(p).suiv === p) {
    L.nodes = {};
    L.tete = L.mil = null;
    L.parite = 1;
    steps.push("C'était le seul élément : la liste devient vide (tête = Mil = NULL, parité = 1).");
    return { liste: L, steps, removedId: removed };
  }
  const rel = p === L.mil ? "est Mil" : passeMil ? "est après Mil" : "est avant Mil";
  if (L.parite === 0) {
    // n odd → n − 1 even: the middle index goes down by one
    if (p === L.mil || passeMil) {
      L.mil = N(L.mil!).prec;
      steps.push(`n impair (parité 0) et l'élément ${rel} : Mil = Mil->prec.`);
    } else steps.push(`n impair (parité 0) et l'élément ${rel} : Mil ne bouge pas.`);
  } else {
    // n even → n − 1 odd: the middle index stays the same
    if (!passeMil || p === L.mil) {
      L.mil = N(L.mil!).suiv;
      steps.push(`n pair (parité 1) et l'élément ${rel} : Mil = Mil->suiv.`);
    } else steps.push(`n pair (parité 1) et l'élément ${rel} : Mil ne bouge pas.`);
  }
  N(N(p).prec).suiv = N(p).suiv;
  N(N(p).suiv).prec = N(p).prec;
  if (L.tete === p) {
    L.tete = N(p).suiv;
    steps.push("On supprimait la tête : tête = tête->suiv.");
  }
  steps.push(`On relie ${N(N(p).prec).val} et ${N(N(p).suiv).val}, puis delete.`);
  delete L.nodes[p];
  L.parite = L.parite === 0 ? 1 : 0;
  steps.push(`parité = ${L.parite}.`);
  return { liste: L, steps, removedId: removed };
}

/** Count the elements walking only from the head to Mil. */
export function compter(L: CListe): { n: number; pas: number; chemin: number[] } {
  if (L.tete === null) return { n: 0, pas: 0, chemin: [] };
  let p = L.tete;
  let k = 0;
  const chemin = [p];
  while (p !== L.mil) {
    p = L.nodes[p].suiv;
    chemin.push(p);
    k++;
  }
  return { n: L.parite === 1 ? 2 * k + 2 : 2 * k + 1, pas: k, chemin };
}

/** The list in order from the head (walking with suiv once around). */
export function ordre(L: CListe): CNode[] {
  if (L.tete === null) return [];
  const out: CNode[] = [];
  let p = L.tete;
  do {
    out.push(L.nodes[p]);
    p = L.nodes[p].suiv;
  } while (p !== L.tete && out.length <= Object.keys(L.nodes).length);
  return out;
}

export const addrOfC = (id: number) => 2000 + id * 40;

/** Nodes for ListView (doubly linked, the last one points back to the head). */
export function toListNodes(L: CListe): LNode[] {
  return ordre(L).map((n) => ({ id: `c${n.id}`, addr: addrOfC(n.id), val: n.val, next: `c${n.suiv}`, prev: `c${n.prec}` }));
}

export function fromValues(values: number[]): CListe {
  return values.reduce((L, v) => inserer(L, v).liste, listeVide());
}

/** The figure of the paper: 6, 9, 10, 11, 67. */
export const figureCC25 = [6, 9, 10, 11, 67];
