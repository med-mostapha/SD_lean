import type { Metadata } from "next";
import { lpCrumbs, lpLesson, lpNav, lpTitle } from "@/content/listes";
import { listOps } from "@/lib/scenarios/linkedList";
import { C, Code, LessonShell, Prose, Retenir, Section } from "@/components/ui/Lesson";
import { ListOpsLab } from "@/components/listes/ListOpsLab";
import { Axioms } from "@/components/listes/Axioms";
import { LessonStatus } from "@/components/progress/LessonStatus";
import { Qcm } from "@/components/quiz/Qcm";

const lesson = lpLesson("operations");
const title = lpTitle("operations");

export const metadata: Metadata = { title };

const examples: Record<string, string> = {
  listeVide: "L = ListeVide() → L = NULL",
  tete: "tête(L) → position du nœud contenant 10",
  contenu: "Contenu(tête(L)) → 10",
  cons: "Cons(L, 5) → [5, 10, 20, 30]",
  succ: "Succ(tête(L)) → position du nœud contenant 20",
  premier: "Premier(L) → 10",
  fin: "Fin(L) → [20, 30]",
};

export default function Page() {
  return (
    <LessonShell crumbs={lpCrumbs("operations")} title={title} intro={lesson.intro} {...lpNav("operations")} status={<LessonStatus chapter="listes-piles" lesson="operations" />}>
      <Section id="operations" title="Types et opérations">
        <Prose>
          <p>
            Types : <strong>Liste</strong>, <strong>Place</strong>. Utilise : <strong>Élément</strong>. Une Place est la
            position d&apos;un nœud (son adresse) ; un Élément est une valeur.
          </p>
        </Prose>
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="bg-elev text-muted">
              <tr>
                <th className="px-3 py-2 font-medium">Opération</th>
                <th className="px-3 py-2 font-medium">Signature</th>
                <th className="px-3 py-2 font-medium">Rôle</th>
                <th className="px-3 py-2 font-medium">Exemple (L = [10, 20, 30])</th>
              </tr>
            </thead>
            <tbody>
              {listOps.map((o) => (
                <tr key={o.id} className="border-t border-line align-top">
                  <th scope="row" className="px-3 py-2 font-medium">
                    {o.label}
                  </th>
                  <td className="whitespace-nowrap px-3 py-2 font-mono text-xs">{o.signature}</td>
                  <td className="px-3 py-2">{o.role}</td>
                  <td className="px-3 py-2 font-mono text-xs">{examples[o.id]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Prose>
          <p>Essaie chaque opération sur la liste du cours :</p>
        </Prose>
        <ListOpsLab />
        <Retenir title="La différence essentielle">
          <p>
            <C>tête(L)</C> donne l&apos;adresse du premier nœud. <C>Contenu(P)</C> donne la valeur stockée à l&apos;adresse P.
          </p>
        </Retenir>
      </Section>

      <Section id="axiomes" title="Quelques axiomes">
        <Prose>
          <p>Les axiomes décrivent comment les opérations se combinent. Vérifie chacun sur l&apos;exemple du cours.</p>
        </Prose>
        <Axioms />
      </Section>

      <Section id="implementation" title="Implémentation de quelques opérations">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="min-w-0 space-y-2">
            <h3 className="font-semibold">ListeVide</h3>
            <Code lang="pseudo">{`ListeVide(L : Liste)
L ← NULL (ou retourner NULL)`}</Code>
          </div>
          <div className="min-w-0 space-y-2">
            <h3 className="font-semibold">Contenu</h3>
            <Code lang="pseudo">{`contenu(E : Élément, P : Place)
Entrée : P
Sortie : E
E = P.val (ou retourner P.val)`}</Code>
            <p className="text-sm text-muted">
              Place : l&apos;adresse d&apos;un nœud. P : l&apos;adresse reçue en entrée. P.val : la valeur contenue dans le
              nœud pointé par P. E : la valeur retournée.
            </p>
          </div>
          <div className="min-w-0 space-y-2">
            <h3 className="font-semibold">succ</h3>
            <Code lang="pseudo">{`succ(P, Q : Place)
Entrée : P
Sortie : Q
Si P.suiv = NULL Alors erreur
Sinon Q ← *(P.suiv)`}</Code>
            <p className="text-sm text-muted">
              Si P.suiv = NULL, P est le dernier maillon : il n&apos;a pas de successeur (erreur). Sinon, *(P.suiv) permet
              d&apos;accéder au maillon suivant, qu&apos;on affecte à Q.
            </p>
          </div>
          <div className="min-w-0 space-y-2">
            <h3 className="font-semibold">Fin</h3>
            <Code lang="pseudo">{`fin(L1 : Liste, L2 : Liste)
Entrée : L1
Sortie : L2
Si L1 = NULL Alors erreur
Sinon L2 ← L1->suiv`}</Code>
            <p className="text-sm text-muted">
              Si L1 = NULL, la liste est vide : erreur (axiome 1). Sinon, L2 reçoit l&apos;adresse du maillon suivant L1.
            </p>
          </div>
        </div>
      </Section>

      <Section id="qcm" title="QCM">
        <Qcm questions={lesson.qcm} chapter="listes-piles" lesson="operations" />
      </Section>
    </LessonShell>
  );
}
