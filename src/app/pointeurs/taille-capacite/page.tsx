import type { Metadata } from "next";
import { arrayCostTable, ptrCrumbs, ptrLesson, ptrNav } from "@/content/pointeurs";
import { C, Code, LessonShell, Prose, Retenir, Section } from "@/components/ui/Lesson";
import { ArrayOpsLab } from "@/components/pointeurs/ArrayOpsLab";
import { Qcm } from "@/components/quiz/Qcm";
import { LessonStatus } from "@/components/progress/LessonStatus";

const lesson = ptrLesson("taille-capacite");

export const metadata: Metadata = { title: lesson.title };

export default function Page() {
  return (
    <LessonShell crumbs={ptrCrumbs("taille-capacite")} title={lesson.title} intro={lesson.intro} {...ptrNav("taille-capacite")} status={<LessonStatus chapter="pointeurs" lesson="taille-capacite" />}>
      <Section id="principe" title="Principe">
        <Retenir title="Retenir">
          <p>Pour simuler un tableau de taille variable, on peut :</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              réserver une certaine quantité de mémoire appelée <strong>capacité</strong> ;
            </li>
            <li>
              et ranger les valeurs <strong>au début du tableau</strong>.
            </li>
          </ul>
        </Retenir>
        <Prose>
          <p>
            Organisation : indices <C>0 … taille − 1</C> utilisés, indices <C>taille … capacité − 1</C> libres, avec{" "}
            <C>0 ≤ i &lt; taille ≤ capacité</C>.
          </p>
          <p>Exemple 1 du cours :</p>
        </Prose>
        <Code>{`int tab[10];   // capacité = 10
int taille = 4;
tab[0] = 12; tab[1] = 7; tab[2] = 5; tab[3] = 9;
// [ 12 | 7 | 5 | 9 |   |   |   |   |   |   ]
//   utilisés (0–3)     libres (4–9)`}</Code>
        <Prose>
          <p>Exemple 2, ajout d&apos;un élément à la fin :</p>
        </Prose>
        <Code>{`tab[taille] = 15;
taille++;
// [ 12 | 7 | 5 | 9 | 15 |   |   |   |   |   ]`}</Code>
      </Section>

      <Section id="taille-capacite" title="Insérer, supprimer, lire : à toi de jouer">
        <Prose>
          <p>
            Le tableau part de l&apos;exemple du cours. Essaie d&apos;insérer au début, puis à la fin, et compare le
            nombre de décalages.
          </p>
        </Prose>
        <ArrayOpsLab />
      </Section>

      <Section id="couts" title="Les opérations de base et leur coût">
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="bg-elev text-muted">
              <tr>
                <th className="px-3 py-2 font-medium">Opération</th>
                <th className="px-3 py-2 font-medium">Signification</th>
                <th className="px-3 py-2 font-medium">Complexité</th>
                <th className="px-3 py-2 font-medium">Explication</th>
              </tr>
            </thead>
            <tbody>
              {arrayCostTable.map(([op, sig, cx, ex]) => (
                <tr key={op} className="border-t border-line align-top">
                  <th scope="row" className="px-3 py-2 font-medium">
                    {op}
                  </th>
                  <td className="px-3 py-2">{sig}</td>
                  <td className="px-3 py-2 font-mono whitespace-nowrap">{cx}</td>
                  <td className="px-3 py-2">{ex}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="qcm" title="QCM">
        <Qcm questions={lesson.qcm} chapter="pointeurs" lesson="taille-capacite" />
      </Section>
    </LessonShell>
  );
}
