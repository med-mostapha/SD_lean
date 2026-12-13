import type { Metadata } from "next";
import { ptrCrumbs, ptrLesson, ptrNav } from "@/content/pointeurs";
import { C, LessonShell, Prose, Retenir, Section } from "@/components/ui/Lesson";
import { ArrayScenario } from "@/components/pointeurs/Scenarios";
import { AddressCalc } from "@/components/pointeurs/AddressCalc";
import { Qcm } from "@/components/quiz/Qcm";
import { LessonStatus } from "@/components/progress/LessonStatus";

const lesson = ptrLesson("tableaux");

export const metadata: Metadata = { title: lesson.title };

export default function Page() {
  return (
    <LessonShell crumbs={ptrCrumbs("tableaux")} title={lesson.title} intro={lesson.intro} {...ptrNav("tableaux")} status={<LessonStatus chapter="pointeurs" lesson="tableaux" />}>
      <Section id="memoire" title="Un tableau en mémoire">
        <Retenir title="Définition">
          <p>
            Un <strong>tableau</strong> est une structure de données T qui permet de stocker un certain nombre
            d&apos;éléments T[i] repérés par un index i. Les tableaux vérifient généralement les propriétés suivantes :
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>tous les éléments ont le même type de base ;</li>
            <li>le nombre d&apos;éléments stockés est fixé ;</li>
            <li>
              l&apos;accès et la modification de l&apos;élément numéro i est en temps constant Θ(1), indépendant de i et
              du nombre d&apos;éléments.
            </li>
          </ul>
        </Retenir>
        <Prose>
          <p>
            Dans le tableau, tous les éléments ont la même taille mémoire. Avec n éléments de taille t, si le tableau
            commence à l&apos;adresse d :
          </p>
          <ul className="list-disc space-y-1 pl-5 font-mono text-sm marker:text-muted">
            <li>T[0] occupe les cases d à d + t − 1 ;</li>
            <li>T[1] occupe les cases d + t à d + 2t − 1 ;</li>
            <li>T[i] occupe les cases d + it à d + (i + 1)t − 1 ;</li>
            <li>le tableau entier occupe les cases d à d + nt − 1.</li>
          </ul>
          <p>
            C&apos;est pour cela que l&apos;accès est en Θ(1) : peu importe la position de l&apos;élément (début, milieu
            ou fin), son adresse se calcule directement.
          </p>
        </Prose>
        <AddressCalc />
      </Section>

      <Section id="tableaux" title="7. Pointeurs et tableaux">
        <Prose>
          <p>
            En C/C++, le nom du tableau <C>T</C> n&apos;est pas vraiment une variable ordinaire : c&apos;est un{" "}
            <strong>pointeur constant vers le premier élément</strong> du tableau. Autrement dit <C>T ≡ &amp;T[0]</C> : T
            contient l&apos;adresse mémoire du premier élément.
          </p>
          <p>
            Avec <C>int *p = T;</C>, p pointe sur T[0]. Ajouter i à un pointeur le fait avancer de i{" "}
            <strong>éléments</strong> (i × t octets) : <C>*(p + i) ≡ p[i] ≡ T[i]</C>.
          </p>
        </Prose>
        <ArrayScenario id="arithmetique" section="tableaux" />
      </Section>

      <Section id="parcours" title="Parcourir un tableau avec un pointeur">
        <Prose>
          <p>
            Au lieu d&apos;un indice, on peut déplacer un pointeur de case en case avec <C>p++</C>, et s&apos;arrêter
            quand il atteint <C>T + 4</C>, l&apos;adresse juste après la dernière case.
          </p>
        </Prose>
        <ArrayScenario id="parcours" section="tableaux" />
      </Section>

      <Section id="parametre" title="Passer un tableau à une fonction">
        <Prose>
          <p>Le passage d&apos;un tableau en paramètre d&apos;une fonction se fait par valeur (la valeur de l&apos;adresse), et :</p>
          <ul className="list-disc space-y-1 pl-5 marker:text-muted">
            <li>il n&apos;y a pas de recopie du contenu du tableau (gain de temps) ;</li>
            <li>la fonction peut modifier le contenu du tableau.</li>
          </ul>
        </Prose>
        <ArrayScenario id="annule" section="tableaux" />
      </Section>

      <Section id="qcm" title="QCM">
        <Qcm questions={lesson.qcm} chapter="pointeurs" lesson="tableaux" />
      </Section>
    </LessonShell>
  );
}
