import type { Metadata } from "next";
import { ComingSoon } from "@/components/ui/ComingSoon";
import { chapters } from "@/content/chapters";

const chapter = chapters.find((c) => c.slug === "complexite")!;

export const metadata: Metadata = { title: chapter.title };

export default function Page() {
  return (
    <ComingSoon
      title={chapter.title}
      description={chapter.description}
      phase={4}
      topics={chapter.sections.map((s) => s.title)}
    />
  );
}
