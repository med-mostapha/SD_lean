import type { Metadata } from "next";
import { lpCrumbs, lpLesson, lpNav, lpTitle, pileNotions, pileStructTable } from "@/content/listes";
import { C, Code, LessonShell, Prose, Retenir, Section } from "@/components/ui/Lesson";
import { ListScenario } from "@/components/listes/Scenarios";
import { LessonStatus } from "@/components/progress/LessonStatus";
import { Qcm } from "@/components/quiz/Qcm";

const lesson = lpLesson("implementation");
const title = lpTitle("implementation");

export const metadata: Metadata = { title };

function Table({ head, rows, mono = [0] }: { head: string[]; rows: string[][]; mono?: number[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line">
      <table className="w-full min-w-[32rem] text-left text-sm">
        <thead className="bg-elev text-muted">
          <tr>
            {head.map((h) => (
              <th key={h} className="px-3 py-2 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]} className="border-t border-line align-top">
              {r.map((c, k) => (
                <td key={k} className={`px-3 py-2 ${mono.includes(k) ? "font-mono text-xs whitespace-nowrap" : ""}`}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Page() {
  return (
    <LessonShell
      crumbs={lpCrumbs("implementation")}
      title={title}
      intro={lesson.intro}
      {...lpNav("implementation")}
      status={<LessonStatus chapter="listes-piles" lesson="implementation" />}
    >
      <Section id="structure" title="La structure">
        <Code>{`typedef struct Place Place;
struct Place
{
    int val;
    Place *prec;
};
typedef Place* Pile;`}</Code>
        <Table head={["Instruction", "Explication simple", "Rôle"]} rows={pileStructTable} />
        <Table head={["Notion", "Signification", "Exemple"]} rows={pileNotions} mono={[0, 2]} />
        <Prose>
          <p>
            Comparé à la liste chaînée, le champ s&apos;appelle <C>prec</C> au lieu de <C>suiv</C> : depuis le sommet, on
            descend vers l&apos;élément empilé juste avant.
          </p>
        </Prose>
      </Section>

      <Section id="empiler" title="pileVide et empiler">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="min-w-0 space-y-2">
            <h3 className="font-semibold">pileVide</h3>
            <Code lang="pseudo">{`pileVide(P : Pile)
Sortie : P
P ← NULL (ou retourner NULL)`}</Code>
          </div>
          <div className="min-w-0 space-y-2">
            <h3 className="font-semibold">Empiler</h3>
            <Code lang="pseudo">{`empiler(P : pile, E : Élément)
Entrée : P, E
Sortie : P
Q → Allouer(Q) (Q de type *Place)
Q->val ← E
Q->prec ← P
P ← Q (ou retourner Q)`}</Code>
          </div>
        </div>
        <Prose>
          <p>
            Comment fonctionne l&apos;empilement ? La pile est vide (p = NULL), puis on empile 10, 20 et 30. À chaque fois : on
            crée un nouveau nœud, on règle son précédent (<C>nouveau-&gt;prec = p</C>), puis on change le sommet (
            <C>p = nouveau</C>).
          </p>
        </Prose>
        <ListScenario id="empiler" section="empiler" />
        <Retenir>
          <p>
            L&apos;ordre compte : <C>nouveau-&gt;prec = p</C> d&apos;abord, <C>p = nouveau</C> ensuite. Résultat final : p →
            [30 | →] → [20 | →] → [10 | NULL].
          </p>
        </Retenir>
      </Section>

      <Section id="depiler" title="Dépiler (complément)">
        <Prose>
          <p>
            Les diapositives donnent pileVide et empiler ; voici l&apos;opération inverse, écrite avec les mêmes notions. On
            garde l&apos;adresse du sommet dans q, on lit sa valeur, on fait descendre p sur <C>prec</C>, puis on libère
            l&apos;ancien sommet avec <C>delete</C>.
          </p>
        </Prose>
        <ListScenario id="depiler" section="depiler" />
      </Section>

      <Section id="qcm" title="QCM">
        <Qcm questions={lesson.qcm} chapter="listes-piles" lesson="implementation" />
      </Section>
    </LessonShell>
  );
}
