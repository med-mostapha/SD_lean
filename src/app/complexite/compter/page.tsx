import type { Metadata } from "next";
import { cxCrumbs, cxLesson, cxNav, cxTitle } from "@/content/complexite";
import { C, LessonShell, Prose, Retenir, Section } from "@/components/ui/Lesson";
import { CountLab } from "@/components/complexite/CountLab";
import { LessonStatus } from "@/components/progress/LessonStatus";
import { Qcm } from "@/components/quiz/Qcm";

const lesson = cxLesson("compter");
const title = cxTitle("compter");

export const metadata: Metadata = { title };

export default function Page() {
  return (
    <LessonShell crumbs={cxCrumbs("compter")} title={title} intro={lesson.intro} {...cxNav("compter")} status={<LessonStatus chapter="complexite" lesson="compter" />}>
      <Section id="pourquoi" title="Pourquoi mesurer ?">
        <Prose>
          <p>
            Le même programme ne met pas le même temps sur un vieux portable et sur un serveur. Le temps en secondes dépend
            de la machine, du langage et du compilateur : il ne permet pas de comparer deux <strong>algorithmes</strong>.
          </p>
          <p>
            On compte plutôt les <strong>opérations élémentaires</strong> (une comparaison, une affectation, une addition…)
            et on exprime ce nombre en fonction de la <strong>taille des données n</strong> (par exemple, le nombre
            d&apos;éléments du tableau à trier).
          </p>
          <p>Ce qui nous intéresse : comment ce nombre grandit quand n grandit.</p>
        </Prose>
      </Section>

      <Section id="boucles" title="Compter les opérations d'une boucle">
        <Prose>
          <p>
            Lance l&apos;animation : chaque case qui se remplit est une opération. Change n avec <C>−</C> / <C>+</C> et
            regarde comment le total évolue.
          </p>
        </Prose>
        <CountLab only={["simple", "double"]} />
        <Retenir>
          <p>Une boucle de n tours dont le corps coûte 1 : n opérations, Θ(n).</p>
          <p>Deux boucles imbriquées de n tours chacune : n × n = n² opérations, Θ(n²). Si n double, le coût est multiplié par 4.</p>
        </Retenir>
      </Section>

      <Section id="escalier" title="Le tri par sélection : n(n-1)/2">
        <Prose>
          <p>
            Le tri par sélection fait toujours le même nombre de comparaisons, qu&apos;importe si le tableau est déjà trié ou
            pas. Pour chaque position i, il cherche le plus petit élément dans la partie non triée :
          </p>
          <ul className="list-disc space-y-1 pl-5 marker:text-muted">
            <li>1er tour : n-1 comparaisons ;</li>
            <li>2e tour : n-2 comparaisons ;</li>
            <li>etc., jusqu&apos;au dernier tour : 1 comparaison.</li>
          </ul>
          <p>Les comparaisons dessinent un escalier : la moitié du carré n × n, moins la diagonale.</p>
        </Prose>
        <CountLab initial="triangle" only={["triangle"]} />
        <Retenir title="Total des comparaisons">
          <p className="font-mono">(n-1) + (n-2) + (n-3) + … + 1 = n(n-1)/2</p>
          <p>Résultat : complexité en temps O(n²) dans tous les cas (meilleur, moyen et pire).</p>
        </Retenir>
      </Section>

      <Section id="qcm" title="QCM">
        <Qcm questions={lesson.qcm} chapter="complexite" lesson="compter" />
      </Section>
    </LessonShell>
  );
}
