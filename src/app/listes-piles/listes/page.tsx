import type { Metadata } from "next";
import { lpCrumbs, lpLesson, lpNav, lpTitle } from "@/content/listes";
import { C, Code, LessonShell, Prose, Retenir, Section } from "@/components/ui/Lesson";
import { ListView } from "@/components/listes/ListView";
import { ListScenario } from "@/components/listes/Scenarios";
import { LessonStatus } from "@/components/progress/LessonStatus";
import { Qcm } from "@/components/quiz/Qcm";
import { listNodes } from "@/lib/scenarios/linkedList";

const lesson = lpLesson("listes");
const title = lpTitle("listes");

export const metadata: Metadata = { title };

const exemple = listNodes([10, 20, 30, 40]);

export default function Page() {
  return (
    <LessonShell crumbs={lpCrumbs("listes")} title={title} intro={lesson.intro} {...lpNav("listes")} status={<LessonStatus chapter="listes-piles" lesson="listes" />}>
      <Section id="definition" title="Définition">
        <Prose>
          <ul className="list-disc space-y-1 pl-5 marker:text-muted">
            <li>une liste linéaire est une suite d&apos;éléments de même type repérés par leur emplacement ;</li>
            <li>elle comporte n éléments, où n peut varier au cours de l&apos;exécution ;</li>
            <li>chaque élément est à une place donnée ; les places sont ordonnées et repérées par leur rang ;</li>
            <li>
              la première place est appelée <strong>tête</strong> de la liste et la dernière <strong>queue</strong> de la
              liste ;
            </li>
            <li>une fonction successeur (succ) donne l&apos;élément suivant pour chaque élément de la liste ;</li>
            <li>
              on distingue deux types de listes : accès <strong>direct</strong> à l&apos;élément de rang i, ou accès{" "}
              <strong>indirect</strong>, de façon séquentielle à partir de la tête (la fonction succ).
            </li>
          </ul>
        </Prose>
      </Section>

      <Section id="noeud" title="Un nœud, une liste, la mémoire">
        <Prose>
          <p>
            Une liste chaînée simple est une collection dynamique d&apos;éléments (nœuds) où chaque nœud contient une
            valeur et un pointeur vers le nœud suivant dans la séquence.
          </p>
          <ul className="list-disc space-y-1 pl-5 marker:text-muted">
            <li>
              la liste est accessible à partir d&apos;un pointeur appelé <strong>tête</strong> ;
            </li>
            <li>
              chaque nœud pointe vers le suivant grâce à son champ <C>suiv</C> ;
            </li>
            <li>
              le dernier nœud pointe vers <C>NULL</C> (fin de la liste) ;
            </li>
            <li>les nœuds ne sont pas stockés de façon contiguë en mémoire (contrairement aux tableaux).</li>
          </ul>
          <p>Le schéma mémoire du cours : tête contient 1000, l&apos;adresse du nœud 10, qui contient 2000, etc.</p>
        </Prose>
        <div className="glass rounded-xl p-4 sm:p-5">
          <ListView nodes={exemple} ptrs={[{ name: "tête", to: exemple[0].id }]} />
        </div>
        <Prose>
          <p>En C/C++, un nœud est une structure Place :</p>
        </Prose>
        <Code>{`typedef struct Place Place;
struct Place
{
    int val;
    struct Place *suiv;
};
typedef Place* Liste;`}</Code>
        <Prose>
          <ul className="list-disc space-y-1 pl-5 marker:text-muted">
            <li>
              <C>typedef struct Place Place;</C> permet d&apos;utiliser le nom <C>Place</C> au lieu de <C>struct Place</C> ;
            </li>
            <li>
              <C>struct Place</C> définit la structure d&apos;un nœud de la liste chaînée ;
            </li>
            <li>
              <C>int val;</C> représente la valeur entière stockée dans le nœud ;
            </li>
            <li>
              <C>struct Place *suiv;</C> représente un pointeur qui contient l&apos;adresse du nœud suivant ;
            </li>
            <li>
              <C>typedef Place* Liste;</C> définit <C>Liste</C> comme un raccourci pour <C>Place*</C>, c&apos;est-à-dire un
              pointeur vers un nœud de la liste.
            </li>
          </ul>
        </Prose>
      </Section>

      <Section id="construire" title="Construire une liste avec cons">
        <Prose>
          <p>
            On part d&apos;une liste vide (L = NULL) et on ajoute 40, 30, 20 puis 10 au début avec <C>cons</C>. On obtient la
            liste du schéma, [10, 20, 30, 40]. L&apos;algorithme suit le même principe que <C>empiler</C> (slide 57) :
            allouer un nœud, le remplir, le relier à l&apos;ancienne tête, puis déplacer L.
          </p>
        </Prose>
        <ListScenario id="cons" section="construire" />
      </Section>

      <Section id="parcours" title="Parcourir une liste depuis la tête">
        <Prose>
          <p>
            Pour lire les éléments, on part de la tête et on suit les champs <C>suiv</C> jusqu&apos;à <C>NULL</C> : c&apos;est
            l&apos;accès séquentiel.
          </p>
        </Prose>
        <ListScenario id="parcours" section="parcours" />
        <Retenir title="Points clés">
          <p>
            <strong>Dynamique</strong> : la taille peut augmenter ou diminuer pendant l&apos;exécution.{" "}
            <strong>Accès séquentiel</strong> : pour accéder à un élément, il faut parcourir la liste depuis la tête.
          </p>
          <p>
            <strong>Insertion / suppression faciles</strong> si l&apos;on connaît l&apos;emplacement.{" "}
            <strong>Mémoire non contiguë</strong> : les nœuds peuvent être éparpillés dans la mémoire vive.
          </p>
        </Retenir>
      </Section>

      <Section id="qcm" title="QCM">
        <Qcm questions={lesson.qcm} chapter="listes-piles" lesson="listes" />
      </Section>
    </LessonShell>
  );
}
