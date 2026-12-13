import type { Metadata } from "next";
import { cxCrumbs, cxLesson, cxNav, cxTitle } from "@/content/complexite";
import { LessonShell, Prose, Retenir, Section } from "@/components/ui/Lesson";
import { NotationsChart } from "@/components/complexite/NotationsChart";
import { CasesLab } from "@/components/complexite/CasesLab";
import { LessonStatus } from "@/components/progress/LessonStatus";
import { Qcm } from "@/components/quiz/Qcm";

const lesson = cxLesson("notations");
const title = cxTitle("notations");

export const metadata: Metadata = { title };

export default function Page() {
  return (
    <LessonShell crumbs={cxCrumbs("notations")} title={title} intro={lesson.intro} {...cxNav("notations")} status={<LessonStatus chapter="complexite" lesson="notations" />}>
      <Section id="notations" title="Les notations O, Ω et Θ">
        <Prose>
          <p>
            On ne garde que le terme qui grandit le plus vite, sans les constantes : 3n² + 10n + 20 se comporte comme n² quand
            n devient grand. Les trois notations disent comment f(n) se compare à une fonction de référence g(n).
          </p>
          <p className="text-sm text-muted">
            Les diapositives utilisent O(n²), O(n log n) et Θ(1) sans les définir : ces définitions complètent le cours.
          </p>
        </Prose>
        <NotationsChart />
        <Retenir>
          <p>
            <strong>O</strong> : « au plus » (borne supérieure). <strong>Ω</strong> : « au moins » (borne inférieure).{" "}
            <strong>Θ</strong> : « exactement », à une constante près.
          </p>
          <p>On garde le terme dominant et on oublie les constantes : 3n² + 10n + 20 = Θ(n²).</p>
        </Retenir>
      </Section>

      <Section id="cas" title="Meilleur, moyen et pire cas">
        <Prose>
          <p>
            Pour une même taille n, le coût peut dépendre des données. Pour le tri par insertion, comme on n&apos;a pas
            nécessairement à parcourir toute la partie déjà triée, le pire cas, le meilleur cas et le cas moyen peuvent
            différer :
          </p>
          <ul className="list-disc space-y-1 pl-5 marker:text-muted">
            <li>
              <strong>meilleur cas</strong> : le tableau est déjà trié, aucun élément n&apos;est déplacé ;
            </li>
            <li>
              <strong>pire cas</strong> : le tableau est trié dans l&apos;ordre inverse, chaque élément est inséré au début
              de la partie triée et tous les éléments de cette partie sont déplacés : O(n²) ;
            </li>
            <li>
              <strong>cas moyen</strong> : un tableau dans un ordre quelconque.
            </li>
          </ul>
          <p>Le tri par sélection, lui, fait toujours n(n-1)/2 comparaisons. Vérifie-le avec les vrais algorithmes :</p>
        </Prose>
        <CasesLab />
        <Retenir>
          <p>Quand on donne une seule complexité sans préciser, c&apos;est en général celle du pire cas : c&apos;est une garantie.</p>
        </Retenir>
      </Section>

      <Section id="exemples" title="Exemples vus dans le cours">
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[30rem] text-left text-sm">
            <thead className="bg-elev text-muted">
              <tr>
                <th className="px-3 py-2 font-medium">Opération</th>
                <th className="px-3 py-2 font-medium">Coût</th>
                <th className="px-3 py-2 font-medium">Pourquoi</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Accès à T[i]", "Θ(1)", "L'adresse d + i × t se calcule directement."],
                ["Insertion / suppression au début", "Θ(taille)", "Il faut décaler tous les éléments."],
                ["Insertion / suppression en position i", "Θ(taille − i) ⊂ O(taille)", "On décale les éléments à partir de i."],
                ["Tri par sélection", "Θ(n²)", "n(n-1)/2 comparaisons dans tous les cas."],
                ["Tri par insertion", "Θ(n) à Θ(n²)", "Dépend de l'ordre initial du tableau."],
                ["Tri par fusion", "O(n log n)", "On coupe en deux, on trie, on fusionne."],
              ].map(([op, c, why]) => (
                <tr key={op} className="border-t border-line align-top">
                  <th scope="row" className="px-3 py-2 font-medium">
                    {op}
                  </th>
                  <td className="whitespace-nowrap px-3 py-2 font-mono">{c}</td>
                  <td className="px-3 py-2">{why}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="qcm" title="QCM">
        <Qcm questions={lesson.qcm} chapter="complexite" lesson="notations" />
      </Section>
    </LessonShell>
  );
}
