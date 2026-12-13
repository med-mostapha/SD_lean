import type { Metadata } from "next";
import Link from "next/link";
import { cxCrumbs, cxLesson, cxNav, cxTitle } from "@/content/complexite";
import { summaryTable } from "@/content/tris";
import { arrayCostTable } from "@/content/pointeurs";
import { LessonShell, Prose, Retenir, Section } from "@/components/ui/Lesson";
import { AlgoRace, GrowthChart } from "@/components/complexite/Growth";
import { LessonStatus } from "@/components/progress/LessonStatus";
import { Qcm } from "@/components/quiz/Qcm";

const lesson = cxLesson("croissance");
const title = cxTitle("croissance");

export const metadata: Metadata = { title };

export default function Page() {
  return (
    <LessonShell crumbs={cxCrumbs("croissance")} title={title} intro={lesson.intro} {...cxNav("croissance")} status={<LessonStatus chapter="complexite" lesson="croissance" />}>
      <Section id="courbes" title="Courbes de croissance">
        <Prose>
          <p>
            Voici les fonctions qu&apos;on rencontre le plus souvent. Fais glisser n vers la droite : pour n petit les courbes
            se ressemblent, pour n grand n² s&apos;envole.
          </p>
        </Prose>
        <GrowthChart />
      </Section>

      <Section id="course" title="La course des algorithmes">
        <Prose>
          <p>
            Combien d&apos;opérations, et combien de temps, pour une machine qui fait un milliard d&apos;opérations par
            seconde ? Choisis la taille n.
          </p>
        </Prose>
        <AlgoRace />
        <Retenir>
          <p>
            Pour n = 10⁶, un tri en n² prend environ 17 minutes, un tri en n log n environ 0,02 seconde. C&apos;est pour cela
            que le tri par fusion est préféré pour les grandes listes.
          </p>
        </Retenir>
      </Section>

      <Section id="resume" title="Récapitulatif">
        <h3 className="font-semibold">Les quatre tris</h3>
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead className="bg-elev text-muted">
              <tr>
                <th className="px-3 py-2 font-medium">Tri</th>
                <th className="px-3 py-2 font-medium">Meilleur cas</th>
                <th className="px-3 py-2 font-medium">Cas moyen</th>
                <th className="px-3 py-2 font-medium">Pire cas</th>
                <th className="px-3 py-2 font-medium">En place</th>
                <th className="px-3 py-2 font-medium">Stable</th>
              </tr>
            </thead>
            <tbody>
              {summaryTable.map((r) => (
                <tr key={r.algo} className="border-t border-line">
                  <th scope="row" className="px-3 py-2 font-medium">
                    <Link href={r.href} className="underline-offset-4 hover:underline">
                      {r.title}
                    </Link>
                  </th>
                  <td className="px-3 py-2 font-mono">{r.best}</td>
                  <td className="px-3 py-2 font-mono">{r.average}</td>
                  <td className="px-3 py-2 font-mono">{r.worst}</td>
                  <td className="px-3 py-2">{r.enPlace ? "oui" : "non (T1)"}</td>
                  <td className="px-3 py-2">{r.stable ? "oui" : "non"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h3 className="pt-2 font-semibold">Les opérations sur un tableau</h3>
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[30rem] text-left text-sm">
            <thead className="bg-elev text-muted">
              <tr>
                <th className="px-3 py-2 font-medium">Opération</th>
                <th className="px-3 py-2 font-medium">Complexité</th>
                <th className="px-3 py-2 font-medium">Explication</th>
              </tr>
            </thead>
            <tbody>
              {arrayCostTable.map(([op, , cx, ex]) => (
                <tr key={op} className="border-t border-line align-top">
                  <th scope="row" className="px-3 py-2 font-medium">
                    {op}
                  </th>
                  <td className="whitespace-nowrap px-3 py-2 font-mono">{cx}</td>
                  <td className="px-3 py-2">{ex}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="qcm" title="QCM">
        <Qcm questions={lesson.qcm} chapter="complexite" lesson="croissance" />
      </Section>
    </LessonShell>
  );
}
