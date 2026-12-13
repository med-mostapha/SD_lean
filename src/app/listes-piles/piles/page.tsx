import type { Metadata } from "next";
import { lpCrumbs, lpLesson, lpNav, lpTitle } from "@/content/listes";
import { LessonShell, Prose, Retenir, Section } from "@/components/ui/Lesson";
import { StackScenario } from "@/components/listes/Scenarios";
import { StackLab } from "@/components/listes/StackLab";
import { LessonStatus } from "@/components/progress/LessonStatus";
import { Qcm } from "@/components/quiz/Qcm";

const lesson = lpLesson("piles");
const title = lpTitle("piles");

export const metadata: Metadata = { title };

export default function Page() {
  return (
    <LessonShell crumbs={lpCrumbs("piles")} title={title} intro={lesson.intro} {...lpNav("piles")} status={<LessonStatus chapter="listes-piles" lesson="piles" />}>
      <Section id="lifo" title="Définition : une pile d'assiettes">
        <Prose>
          <p>
            Une pile est une liste où les éléments sont ajoutés et retirés d&apos;un seul côté. On n&apos;utilise qu&apos;une
            extrémité, qu&apos;on appelle le <strong>sommet</strong> de la pile (top en anglais).
          </p>
          <p>
            Comme une pile d&apos;assiettes : on pose une assiette au-dessus, on retire une assiette au-dessus. On
            n&apos;accède jamais directement à celle du bas.
          </p>
          <ul className="list-disc space-y-1 pl-5 marker:text-muted">
            <li>
              <span className="font-mono">push(x)</span> : on ajoute x en haut ;
            </li>
            <li>
              <span className="font-mono">pop()</span> : on enlève ce qui est en haut.
            </li>
          </ul>
          <p>
            Une pile est <strong>LIFO</strong> : Last In, First Out. Le dernier ajouté est le premier sorti.
          </p>
        </Prose>
        <StackScenario id="lifo" section="lifo" />
        <Prose>
          <p>À toi : empile, dépile, consulte le sommet.</p>
        </Prose>
        <StackLab />
      </Section>

      <Section id="exemple" title="L'exemple du cours">
        <Prose>
          <p>
            Huit instructions sur une pile P. Active le mode « prédis l&apos;étape » pour deviner ce qui s&apos;affiche avant
            de le voir.
          </p>
        </Prose>
        <StackScenario id="exemple" section="exemple" />
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <thead className="bg-elev text-muted">
              <tr>
                <th className="px-3 py-2 font-medium">N°</th>
                <th className="px-3 py-2 font-medium">Instruction</th>
                <th className="px-3 py-2 font-medium">État de P (du sommet vers le bas)</th>
                <th className="px-3 py-2 font-medium">Résultat affiché</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["P → pileVide", "Vide", "—"],
                ["empiler(P, 100)", "100", "—"],
                ["empiler(P, 17)", "17, 100", "—"],
                ["afficher(sommet(P))", "17, 100", "17"],
                ["dépiler(P)", "100", "—"],
                ["afficher(sommet(P))", "100", "100"],
                ["dépiler(P)", "Vide", "—"],
                ["afficher(estVide(P))", "Vide", "VRAI"],
              ].map(([ins, st, res], k) => (
                <tr key={k} className="border-t border-line">
                  <td className="px-3 py-2 text-muted">{k + 1}</td>
                  <td className="px-3 py-2 font-mono text-xs">{ins}</td>
                  <td className="px-3 py-2 font-mono text-xs">{st}</td>
                  <td className="px-3 py-2 font-mono text-xs font-semibold">{res}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="appels" title="Application : l'appel des fonctions récursives">
        <Prose>
          <p>
            Chaque appel de fonction est posé sur la pile d&apos;exécution. Exemple : f(3) → f(2) → f(1) → f(0). Quand f(0)
            finit, on remonte : f(1), f(2), f(3). C&apos;est exactement du LIFO.
          </p>
        </Prose>
        <StackScenario id="appels" section="appels" />
        <Retenir>
          <p>On ne touche qu&apos;au sommet : empiler pose au-dessus, dépiler retire le dessus, sommet le consulte sans le retirer.</p>
          <p>Le dernier entré est le premier sorti (LIFO) : c&apos;est aussi l&apos;ordre de fin des appels de fonctions.</p>
        </Retenir>
      </Section>

      <Section id="qcm" title="QCM">
        <Qcm questions={lesson.qcm} chapter="listes-piles" lesson="piles" />
      </Section>
    </LessonShell>
  );
}
