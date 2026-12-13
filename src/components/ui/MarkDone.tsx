"use client";

import { useEffect } from "react";
import type { ChapterSlug } from "@/content/chapters";
import { markSectionDone } from "@/lib/progress";

/** Marks a lesson section as read when this component is shown. */
export function MarkDone({ chapter, section }: { chapter: ChapterSlug; section: string }) {
  useEffect(() => markSectionDone(chapter, section), [chapter, section]);
  return null;
}
