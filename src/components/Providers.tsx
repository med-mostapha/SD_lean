"use client";

import { useLayoutEffect } from "react";
import { MotionConfig } from "motion/react";
import { applySavedTheme } from "@/lib/theme";

/** reducedMotion="user": animations are skipped when the OS asks for reduced motion. */
export function Providers({ children }: { children: React.ReactNode }) {
  // Before paint, so a document rendered again on the client keeps the student's theme.
  useLayoutEffect(applySavedTheme, []);
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
