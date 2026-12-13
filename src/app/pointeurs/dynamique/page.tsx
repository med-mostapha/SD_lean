import type { Metadata } from "next";
import { ptrCrumbs, ptrLesson, ptrNav } from "@/content/pointeurs";
import { C, Code, LessonShell, Prose, Retenir, Section } from "@/components/ui/Lesson";
import { MatrixScenario, MemoryScenario } from "@/components/pointeurs/Scenarios";
import { Qcm } from "@/components/quiz/Qcm";
import { LessonStatus } from "@/components/progress/LessonStatus";

const lesson = ptrLesson("dynamique");

export const metadata: Metadata = { title: lesson.title };

export default function Page() {
  return (
    <LessonShell crumbs={ptrCrumbs("dynamique")} title={lesson.title} intro={lesson.intro} {...ptrNav("dynamique")} status={<LessonStatus chapter="pointeurs" lesson="dynamique" />}>
      <Section id="dynamique" title="8. Variables dynamiques / statiques">
        <Prose>
          <p>
            Avec <C>int *p;</C>, p ne pointe sur rien. Il faut réserver l&apos;espace-mémoire nécessaire à un int avec
            l&apos;opérateur d&apos;allocation <C>new</C>. Cette fois, p contient une véritable adresse, décidée par la
            machine pendant l&apos;exécution.
          </p>
          <p>
            La variable pointée par p s&apos;appelle une <strong>variable dynamique</strong>, par opposition aux
            variables ordinaires qualifiées de <strong>statiques</strong>. Elle n&apos;est pas automatiquement
            désallouée en sortie de bloc (c&apos;est l&apos;intérêt) : il faut la libérer avec <C>delete</C>.
          </p>
        </Prose>
        <MemoryScenario id="dynamique" section="dynamique" />
      </Section>

      <Section id="tableau-dynamique" title="9. Tableau dynamique">
        <Prose>
          <p>
            Grâce aux pointeurs, on peut manipuler des structures de données dont la taille n&apos;est déterminée
            qu&apos;au moment de l&apos;exécution. <C>T = new int[n];</C> alloue un tableau dynamique de n entiers : n
            n&apos;est pas nécessairement une constante.
          </p>
        </Prose>
        <MemoryScenario id="tableau-dynamique" section="dynamique" />
        <Retenir>
          <p>
            <C>new int</C> ↔ <C>delete p;</C> et <C>new int[n]</C> ↔ <C>delete [] T;</C>
          </p>
          <p>Après delete, *p est illégal jusqu&apos;à une prochaine allocation.</p>
        </Retenir>
      </Section>

      <Section id="matrice" title="10. Le double tableau int **T">
        <Prose>
          <p>
            Une matrice 2D peut s&apos;allouer dynamiquement. C&apos;est un tableau 1D dont chaque case pointe vers un
            autre tableau 1D : un <strong>tableau de tableaux</strong>. On l&apos;implémente comme un pointeur de
            pointeurs. L&apos;allocation se déroule en deux temps :
          </p>
          <ol className="list-decimal space-y-1 pl-5 marker:text-muted">
            <li>
              <C>T = new int*[nb_row];</C> alloue le premier tableau : un tableau de pointeurs sur des entiers, chaque
              case est de type <C>int*</C> ;
            </li>
            <li>
              pour chaque i, <C>T[i] = new int[nb_col];</C> alloue une ligne de nb_col éléments de type int.
            </li>
          </ol>
        </Prose>
        <MatrixScenario />
        <Code>{`int **T = new int*[nb_row];
for (int i = 0; i < nb_row; ++i)
    T[i] = new int[nb_col];`}</Code>
      </Section>

      <Section id="qcm" title="QCM">
        <Qcm questions={lesson.qcm} chapter="pointeurs" lesson="dynamique" />
      </Section>
    </LessonShell>
  );
}
