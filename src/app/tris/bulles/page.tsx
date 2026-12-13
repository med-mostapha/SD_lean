import type { Metadata } from "next";
import { SortLessonPage } from "@/components/sorts/SortLessonPage";
import { sortLessons } from "@/content/tris";

export const metadata: Metadata = { title: sortLessons.bulles.title };

export default function Page() {
  return <SortLessonPage algo="bulles" />;
}
