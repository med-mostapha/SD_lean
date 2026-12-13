import type { LNode, ListFrame, ListPtr, NodeMark } from "@/lib/scenarios/linkedList";

/**
 * CC 2023-2024, exercice 3c: insert e into a sorted doubly linked list (LDC).
 * Two versions: the fixed one (LDC &L, the 4 links are set) and a replay of the official correction,
 * which shows its mistakes (L passed by value, temp->prec->suiv never set).
 */

export type LdcCase = "vide" | "debut" | "milieu" | "fin";

export const ldcCases: { id: LdcCase; label: string; values: number[]; e: number }[] = [
  { id: "vide", label: "Liste vide", values: [], e: 10 },
  { id: "debut", label: "Au début", values: [10, 20, 30], e: 5 },
  { id: "milieu", label: "Au milieu", values: [10, 20, 30], e: 25 },
  { id: "fin", label: "À la fin", values: [10, 20, 30], e: 40 },
];

export const ldcFixedCode = [
  "void Ajout_element_dans_LDC_croissante(LDC &L, int e){",
  "    LDC Q = new Place; Q->val = e;",
  "    if (L == NULL || e <= L->val) {    // vide ou en tête",
  "        Q->prec = NULL;",
  "        Q->suiv = L;",
  "        if (L != NULL) L->prec = Q;",
  "        L = Q;",
  "        return;",
  "    }",
  "    LDC temp = L;",
  "    while (temp->suiv != NULL && temp->suiv->val < e)",
  "        temp = temp->suiv;             // temp : dernier élément < e",
  "    Q->suiv = temp->suiv;",
  "    Q->prec = temp;",
  "    if (temp->suiv != NULL) temp->suiv->prec = Q;",
  "    temp->suiv = Q;",
  "}",
];

/** The official correction, as written (only new[Place] → new Place and → → ->). */
export const ldcOfficialCode = [
  "void Ajout_element_dans_LDC_croissante(LDC L, int e){",
  "   LDC Q= new Place ; Q->val=e;",
  "   if(L==NULL){",
  "      Q->suiv = Q->prec = NULL ;",
  "      L=Q;",
  "   } else {",
  "      LDC temp = L;",
  "      while(temp->suiv != NULL && temp->val < e)",
  "           temp = temp->suiv;",
  "      if(temp->suiv == NULL && temp->val <= e) {",
  "         temp->suiv = Q;",
  "         Q->prec = temp ;",
  "         Q->suiv = NULL;",
  "      }",
  "      if(temp->suiv != NULL && temp->val >= e) {",
  "         Q->suiv = temp;",
  "         Q->prec = temp->prec;",
  "         temp->prec=Q;",
  "      }",
  "      if(temp->suiv == NULL && temp->val >= e) {",
  "         Q->suiv = temp;",
  "         Q->prec = temp->prec;",
  "         temp->prec=Q;",
  "      }",
  "   }",
  "}",
];

const addr = (v: number) => v * 100;
const id = (v: number) => `d${v}`;

class DScene {
  nodes: LNode[] = [];
  ptrs: ListPtr[] = [];
  frames: ListFrame[] = [];
  output: string[] = [];
  constructor(values: number[]) {
    this.nodes = values.map((v, k) => ({
      id: id(v),
      addr: addr(v),
      val: v,
      next: k + 1 < values.length ? id(values[k + 1]) : null,
      prev: k > 0 ? id(values[k - 1]) : null,
    }));
  }
  n(nid: string) {
    return this.nodes.find((x) => x.id === nid)!;
  }
  ptr(name: string, to: string | null | undefined) {
    const p = this.ptrs.find((x) => x.name === name);
    if (p) p.to = to;
    else this.ptrs.push({ name, to });
  }
  to(name: string) {
    return this.ptrs.find((p) => p.name === name)?.to ?? null;
  }
  drop(name: string) {
    this.ptrs = this.ptrs.filter((p) => p.name !== name);
  }
  /** Q is drawn at its sorted place, so a missing link shows as a gap. */
  allocSorted(v: number) {
    const k = this.nodes.findIndex((x) => (x.val ?? 0) >= v);
    const node: LNode = { id: id(v), addr: addr(v), val: v, next: undefined, prev: undefined };
    if (k < 0) this.nodes.push(node);
    else this.nodes.splice(k, 0, node);
    return node.id;
  }
  step(line: number | null, message: string, extra: { marks?: Record<string, NodeMark>; cell?: ListFrame["cell"]; question?: ListFrame["question"] } = {}) {
    this.frames.push({
      nodes: this.nodes.map((x) => ({ ...x })),
      ptrs: this.ptrs.map((p) => ({ ...p })),
      marks: extra.marks ?? {},
      cell: extra.cell,
      link: "suiv",
      line,
      message,
      output: [...this.output],
      question: extra.question,
    });
  }
}

/** Values met when walking from `start` with suiv (stops on a cycle). */
export function walkSuiv(nodes: LNode[], start: string | null | undefined) {
  const out: number[] = [];
  let cur = start ?? null;
  const seen = new Set<string>();
  while (cur && !seen.has(cur)) {
    seen.add(cur);
    const n = nodes.find((x) => x.id === cur)!;
    out.push(n.val!);
    cur = n.next ?? null;
  }
  return out;
}

/** Values met when walking back from the last node reachable by suiv, with prec. */
export function walkPrecFromEnd(nodes: LNode[], start: string | null | undefined) {
  let cur = start ?? null;
  let last: string | null = null;
  const seen = new Set<string>();
  while (cur && !seen.has(cur)) {
    seen.add(cur);
    last = cur;
    cur = nodes.find((x) => x.id === cur)!.next ?? null;
  }
  const out: number[] = [];
  seen.clear();
  cur = last;
  while (cur && !seen.has(cur)) {
    seen.add(cur);
    const n = nodes.find((x) => x.id === cur)!;
    out.push(n.val!);
    cur = n.prev ?? null;
  }
  return out;
}

function conclude(s: DScene, head: string, e: number) {
  const fwd = walkSuiv(s.nodes, s.to(head));
  const back = walkPrecFromEnd(s.nodes, s.to(head));
  s.output.push(`suiv depuis ${head} : ${fwd.join(" ") || "(vide)"}`);
  s.output.push(`prec depuis la fin : ${back.join(" ") || "(vide)"}`);
  return { fwd, back, ok: fwd.includes(e) && fwd.every((v, k) => k === 0 || fwd[k - 1] <= v) && back.join() === [...fwd].reverse().join() };
}

export function ldcFixedScenario(c: LdcCase) {
  const { values, e } = ldcCases.find((x) => x.id === c)!;
  const s = new DScene(values);
  s.ptr("L", values.length ? id(values[0]) : null);
  s.step(0, `L = [${values.join(", ")}]${values.length ? "" : " (vide)"}. On insère e = ${e} en gardant la liste triée.`);
  const q = s.allocSorted(e);
  s.ptr("Q", q);
  s.n(q).val = e;
  s.step(1, `Q = new Place ; Q->val = ${e}. Ses liens ne sont pas encore réglés.`, { marks: { [q]: "new" } });
  const L = s.to("L");
  if (L === null || e <= s.n(L).val!) {
    s.step(2, L === null ? "L == NULL : la liste est vide, Q devient l'unique élément." : `${e} <= ${s.n(L).val} : Q doit aller en tête.`, { marks: { [q]: "new" } });
    s.n(q).prev = null;
    s.step(3, "Q->prec = NULL : rien avant la tête.", { marks: { [q]: "new" }, cell: { id: q, field: "prev" } });
    s.n(q).next = L;
    s.step(4, L === null ? "Q->suiv = L = NULL." : `Q->suiv = L : Q pointe vers l'ancienne tête ${s.n(L).val}.`, { marks: { [q]: "new" }, cell: { id: q, field: "next" } });
    if (L !== null) {
      s.n(L).prev = q;
      s.step(5, `L->prec = Q : l'ancienne tête ${s.n(L).val} pointe en arrière vers Q.`, { marks: { [q]: "new" }, cell: { id: L, field: "prev" } });
    }
    s.ptr("L", q);
    s.step(6, "L = Q : L est passé par référence (LDC &L), donc la liste de l'appelant commence bien à Q.", { marks: { [q]: "active" } });
  } else {
    s.step(2, `${e} > ${s.n(L).val} : on cherche la place après la tête.`);
    s.ptr("temp", L);
    s.step(9, "temp = L.", { marks: { [L]: "active" } });
    let t = L;
    for (;;) {
      const nx = s.n(t).next;
      const goOn = nx !== null && nx !== undefined && s.n(nx).val! < e;
      s.step(10, nx ? `temp->suiv->val = ${s.n(nx).val} ${goOn ? "<" : "≥"} ${e} : ${goOn ? "on avance" : "on s'arrête"}.` : "temp->suiv == NULL : on s'arrête sur le dernier élément.", {
        marks: { [t]: "active" },
      });
      if (!goOn) break;
      t = nx!;
      s.ptr("temp", t);
      s.step(11, `temp = temp->suiv : temp est sur ${s.n(t).val}.`, { marks: { [t]: "active" } });
    }
    const after = s.n(t).next ?? null;
    s.n(q).next = after;
    s.step(12, after ? `Q->suiv = temp->suiv : Q pointe vers ${s.n(after).val}.` : "Q->suiv = temp->suiv = NULL : Q sera le dernier.", {
      marks: { [q]: "new", [t]: "active" },
      cell: { id: q, field: "next" },
    });
    s.n(q).prev = t;
    s.step(13, `Q->prec = temp : Q pointe en arrière vers ${s.n(t).val}.`, { marks: { [q]: "new", [t]: "active" }, cell: { id: q, field: "prev" } });
    if (after) {
      s.n(after).prev = q;
      s.step(14, `temp->suiv->prec = Q : ${s.n(after).val} pointe maintenant en arrière vers Q.`, {
        marks: { [q]: "new" },
        cell: { id: after, field: "prev" },
        question: {
          prompt: "Il reste un lien à changer. Lequel ?",
          options: ["temp->suiv = Q", "Q->suiv = NULL", "L = Q"],
          answer: 0,
          explain: `${s.n(t).val} pointe encore vers ${s.n(after).val} : il faut faire temp->suiv = Q, sinon un parcours avec suiv saute Q.`,
        },
      });
    } else s.step(14, "temp->suiv == NULL : pas de suivant à mettre à jour.", { marks: { [q]: "new" } });
    s.n(t).next = q;
    s.step(15, `temp->suiv = Q : ${s.n(t).val} pointe vers Q. Les 4 liens sont réglés.`, { marks: { [q]: "active" }, cell: { id: t, field: "next" } });
    s.drop("temp");
  }
  s.drop("Q");
  const r = conclude(s, "L", e);
  s.step(null, `Vérification : avec suiv on lit ${r.fwd.join(", ")} ; avec prec depuis la fin ${r.back.join(", ")}. La liste est triée dans les deux sens.`);
  return { frames: s.frames, code: ldcFixedCode, ...r };
}

export function ldcOfficialScenario(c: LdcCase) {
  const { values, e } = ldcCases.find((x) => x.id === c)!;
  const s = new DScene(values);
  const head = values.length ? id(values[0]) : null;
  s.ptr("L (main)", head);
  s.ptr("L (copie)", head);
  s.step(0, `L est passé par valeur : la fonction travaille sur une copie « L (copie) » du pointeur de l'appelant « L (main) ». On insère e = ${e}.`);
  const q = s.allocSorted(e);
  s.ptr("Q", q);
  s.n(q).val = e;
  s.step(1, `Q = new Place ; Q->val = ${e}.`, { marks: { [q]: "new" } });
  if (head === null) {
    s.step(2, "L == NULL : liste vide.");
    s.n(q).next = null;
    s.n(q).prev = null;
    s.step(3, "Q->suiv = Q->prec = NULL.", { marks: { [q]: "new" }, cell: { id: q, field: "next" } });
    s.ptr("L (copie)", q);
    s.step(4, "L = Q : seule la copie locale change !", { marks: { [q]: "new" } });
    s.drop("L (copie)");
    s.drop("Q");
    s.step(25, "Fin de la fonction : la copie disparaît. Pour l'appelant, L vaut toujours NULL et le nœud Q est perdu (fuite de mémoire).", { marks: { [q]: "lost" } });
  } else {
    s.ptr("temp", head);
    s.step(6, "temp = L.", { marks: { [head]: "active" } });
    let t = head;
    for (;;) {
      const nx = s.n(t).next ?? null;
      const goOn = nx !== null && s.n(t).val! < e;
      s.step(7, `temp->suiv ${nx ? "!= NULL" : "== NULL"}, temp->val = ${s.n(t).val} ${s.n(t).val! < e ? "<" : "≥"} ${e} : ${goOn ? "on avance" : "on s'arrête"}.`, { marks: { [t]: "active" } });
      if (!goOn) break;
      t = nx!;
      s.ptr("temp", t);
      s.step(8, `temp = temp->suiv : temp est sur ${s.n(t).val}.`, { marks: { [t]: "active" } });
    }
    const tv = s.n(t).val!;
    if (s.n(t).next === null && tv <= e) {
      s.step(9, `temp->suiv == NULL et ${tv} <= ${e} : insertion à la fin.`, { marks: { [t]: "active" } });
      s.n(t).next = q;
      s.n(q).prev = t;
      s.n(q).next = null;
      s.step(12, "temp->suiv = Q ; Q->prec = temp ; Q->suiv = NULL : ce cas est correct.", { marks: { [q]: "new" }, cell: { id: t, field: "next" } });
    }
    const second = s.n(t).next !== null && s.n(t).next !== undefined && tv >= e;
    const third = s.n(t).next === null && tv >= e;
    if (second || third) {
      s.step(second ? 14 : 19, `${second ? "temp->suiv != NULL" : "temp->suiv == NULL"} et ${tv} >= ${e} : on insère Q avant temp.`, { marks: { [t]: "active" } });
      s.n(q).next = t;
      s.n(q).prev = s.n(t).prev ?? null;
      s.n(t).prev = q;
      const before = s.n(q).prev;
      s.step(
        second ? 17 : 22,
        before
          ? `Q->suiv = temp ; Q->prec = temp->prec ; temp->prec = Q. Mais ${s.n(before).val}->suiv pointe toujours vers ${tv} : le lien temp->prec->suiv = Q manque !`
          : `Q->suiv = temp ; Q->prec = NULL ; temp->prec = Q. Mais Q est la nouvelle tête et L n'est jamais mis à jour !`,
        { marks: { [q]: "new", ...(before ? { [before]: "read" } : {}) }, cell: { id: t, field: "prev" } },
      );
    }
    s.drop("temp");
    s.drop("L (copie)");
    s.drop("Q");
    const fwd = walkSuiv(s.nodes, s.to("L (main)"));
    s.step(
      25,
      fwd.includes(e)
        ? `Fin : avec suiv depuis L on lit ${fwd.join(", ")}. Dans ce cas, le code du corrigé fonctionne.`
        : `Fin : avec suiv depuis L on lit ${fwd.join(", ")} : ${e} n'apparaît pas ! Le nœud n'est accessible que par un lien prec.`,
      { marks: fwd.includes(e) ? {} : { [q]: "lost" } },
    );
  }
  const fwd = walkSuiv(s.nodes, s.to("L (main)"));
  s.output.push(`suiv depuis L : ${fwd.join(" ") || "(vide)"}`);
  s.frames[s.frames.length - 1].output = [...s.output];
  return { frames: s.frames, code: ldcOfficialCode, fwd };
}
