import type { Metadata } from "next";
import { ComingSoon } from "@/components/ui/ComingSoon";

export const metadata: Metadata = { title: "Quiz & QCM" };

export default function Page() {
  return (
    <ComingSoon
      title="Quiz & QCM"
      description="Teste tes connaissances chapitre par chapitre, ou lance un examen blanc chronométré."
      phase={6}
      topics={[
        "QCM par chapitre avec explications",
        "Mode examen chronométré",
        "Remettre les étapes dans l'ordre",
        "Que va afficher ce code ?",
        "État suivant du tableau",
        "Meilleurs scores sauvegardés",
      ]}
    />
  );
}
