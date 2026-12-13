import type { Metadata } from "next";
import { ptrCrumbs, ptrLesson, ptrNav } from "@/content/pointeurs";
import { C, LessonShell, Prose, Retenir, Section } from "@/components/ui/Lesson";
import { SwapLab } from "@/components/pointeurs/Scenarios";
import { SymbolGame } from "@/components/pointeurs/SymbolGame";
import { Qcm } from "@/components/quiz/Qcm";
import { LessonStatus } from "@/components/progress/LessonStatus";

const lesson = ptrLesson("parametres");

export const metadata: Metadata = { title: lesson.title };

const rules: [string, string, string, string][] = [
  ["&", "dans une déclaration (avec un type)", "référence sur…", "int &ra = a;"],
  ["*", "dans une déclaration (avec un type)", "pointeur sur…", "int *pa;"],
  ["&", "avec une variable déjà déclarée", "adresse de…", "&a"],
  ["*", "avec un pointeur déjà déclaré", "valeur pointée par…", "cout << *pa;"],
];

export default function Page() {
  return (
    <LessonShell crumbs={ptrCrumbs("parametres")} title={lesson.title} intro={lesson.intro} {...ptrNav("parametres")} status={<LessonStatus chapter="pointeurs" lesson="parametres" />}>
      <Section id="probleme" title="4. Passage des paramètres dans une fonction">
        <Prose>
          <p>
            On veut écrire une fonction <C>swap</C> qui échange les valeurs de deux variables x et y. En C/C++, quand on
            passe un int à une fonction <strong>par valeur</strong>, la fonction ne reçoit qu&apos;une{" "}
            <strong>copie</strong> de la variable : tout changement sur cette copie n&apos;affecte pas la variable
            originale.
          </p>
          <p>Compare les trois versions du cours. Active le mode « prédis l&apos;étape » pour deviner le résultat avant de le voir.</p>
        </Prose>
        <SwapLab />
        <div className="grid gap-4 lg:grid-cols-3">
          <Retenir title="Par valeur">
            <p>
              <C>aux = a; a = b; b = aux;</C> échangent les copies a et b, pas x et y. Les copies disparaissent à la fin
              de la fonction.
            </p>
          </Retenir>
          <Retenir title="Par référence">
            <p>a et b sont des alias des variables originales : l&apos;échange modifie directement x et y. Simple et sûr.</p>
          </Retenir>
          <Retenir title="Par pointeurs">
            <p>
              a et b contiennent les adresses de x et y ; <C>*a</C> et <C>*b</C> accèdent aux valeurs. Plus flexible
              mais plus compliqué à écrire.
            </p>
          </Retenir>
        </div>
      </Section>

      <Section id="et-etoile" title="5. Usage de & et *">
        <Prose>
          <p>Le même symbole change de sens selon qu&apos;il est dans une déclaration (avec un type) ou dans une expression.</p>
        </Prose>
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[30rem] text-left text-sm">
            <thead className="bg-elev text-muted">
              <tr>
                <th className="px-3 py-2 font-medium">Symbole</th>
                <th className="px-3 py-2 font-medium">Utilisé…</th>
                <th className="px-3 py-2 font-medium">Signifie</th>
                <th className="px-3 py-2 font-medium">Exemple</th>
              </tr>
            </thead>
            <tbody>
              {rules.map(([s, when, means, ex]) => (
                <tr key={when + s} className="border-t border-line">
                  <td className="px-3 py-2 font-mono text-base font-bold text-ptr">{s}</td>
                  <td className="px-3 py-2">{when}</td>
                  <td className="px-3 py-2 font-medium">{means}</td>
                  <td className="px-3 py-2 font-mono">{ex}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h3 className="pt-2 font-semibold">À toi de jouer</h3>
        <SymbolGame />
      </Section>

      <Section id="qcm" title="QCM">
        <Qcm questions={lesson.qcm} chapter="pointeurs" lesson="parametres" />
      </Section>
    </LessonShell>
  );
}
