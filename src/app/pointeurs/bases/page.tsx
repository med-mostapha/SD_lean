import type { Metadata } from "next";
import { pointerVsReference, ptrCrumbs, ptrLesson, ptrNav } from "@/content/pointeurs";
import { C, Code, LessonShell, Prose, Retenir, Section } from "@/components/ui/Lesson";
import { MemoryScenario } from "@/components/pointeurs/Scenarios";
import { Qcm } from "@/components/quiz/Qcm";
import { LessonStatus } from "@/components/progress/LessonStatus";

const lesson = ptrLesson("bases");

export const metadata: Metadata = { title: lesson.title };

export default function Page() {
  return (
    <LessonShell crumbs={ptrCrumbs("bases")} title={lesson.title} intro={lesson.intro} {...ptrNav("bases")} status={<LessonStatus chapter="pointeurs" lesson="bases" />}>
      <Section id="adresses" title="1. Les adresses">
        <Prose>
          <p>
            La mémoire d&apos;un ordinateur est un ensemble de <strong>cases-mémoire</strong>. Chaque case est repérée
            par une <strong>adresse</strong>.
          </p>
          <p>
            L&apos;adresse où est stockée la valeur d&apos;une variable <C>var</C> s&apos;obtient grâce à
            l&apos;opérateur d&apos;adresse <C>&amp;</C> : cette adresse se note <C>&amp;var</C>.
          </p>
        </Prose>
        <MemoryScenario id="adresses" section="adresses" />
      </Section>

      <Section id="pointeurs" title="2. Les pointeurs">
        <Prose>
          <p>
            Un <strong>pointeur</strong> est une variable contenant l&apos;adresse d&apos;une autre variable. Sa
            déclaration est de la forme <C>&lt;type&gt; *&lt;nom&gt;;</C>
          </p>
          <p>
            Avec <C>int *p;</C>, la variable p est un pointeur sur un int. La variable entière dont p contient
            l&apos;adresse est dite <strong>pointée par p</strong> et se note <C>*p</C>.
          </p>
          <p>
            Regarde l&apos;exemple du cours : on ne touche jamais x directement, et pourtant x passe de 0 à 5.
          </p>
        </Prose>
        <MemoryScenario id="pointeur" section="pointeurs" />
      </Section>

      <Section id="init-types" title="Initialisation et types">
        <Prose>
          <p>
            Un pointeur s&apos;initialise à <C>nullptr</C> : aucune case mémoire n&apos;est pointée. Un pointeur non
            initialisé contient une adresse au hasard, et l&apos;utiliser (<C>*p</C>) peut faire planter le programme.
          </p>
        </Prose>
        <Code>{`double *ptr = nullptr; // aucune case mémoire n'est pointée`}</Code>
        <Prose>
          <p>Un pointeur est toujours lié au type sur lequel il pointe :</p>
        </Prose>
        <Code>{`int *ip;
double *dp;
dp = ip;    // illégal : ip et dp ne sont pas de même type
*dp = *ip;  // correct (conversion implicite de type)`}</Code>
      </Section>

      <Section id="references" title="3. Les références">
        <Prose>
          <p>
            Une <strong>référence</strong> est une variable qui coïncide avec une autre variable. Sa déclaration est de
            la forme <C>&lt;type&gt; &amp;&lt;nom&gt; = &lt;nom_var&gt;;</C>
          </p>
          <p>
            n et r ont la même adresse : r peut être vue comme un <strong>alias</strong> de n. Contrairement aux
            pointeurs, une référence ne peut être initialisée qu&apos;une seule fois, à la déclaration. Toute autre
            affectation modifie en fait la variable référencée.
          </p>
        </Prose>
        <MemoryScenario id="reference" section="references" />
      </Section>

      <Section id="comparaison" title="Pointeur ou référence ?">
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="bg-elev text-muted">
              <tr>
                <th className="px-3 py-2 font-medium">Caractéristique</th>
                <th className="px-3 py-2 font-medium">
                  Pointeur (<span className="font-mono">int *p</span>)
                </th>
                <th className="px-3 py-2 font-medium">
                  Référence (<span className="font-mono">int &amp;r</span>)
                </th>
              </tr>
            </thead>
            <tbody>
              {pointerVsReference.map(([k, p, r]) => (
                <tr key={k} className="border-t border-line align-top">
                  <th scope="row" className="px-3 py-2 font-medium">
                    {k}
                  </th>
                  <td className="px-3 py-2">{p}</td>
                  <td className="px-3 py-2">{r}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Retenir>
          <p>Un pointeur est une vraie variable (avec sa propre adresse) qui contient une adresse ; il peut changer de cible ou valoir nullptr.</p>
          <p>Une référence est juste un autre nom : pas de nouvelle case, liée pour toujours à la même variable.</p>
        </Retenir>
      </Section>

      <Section id="qcm" title="QCM">
        <Qcm questions={lesson.qcm} chapter="pointeurs" lesson="bases" />
      </Section>
    </LessonShell>
  );
}
