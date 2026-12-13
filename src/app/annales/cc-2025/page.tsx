import type { Metadata } from "next";
import { annale, annaleLabel } from "@/content/annales";
import { AnnalePage } from "@/components/annales/AnnalePage";

const a = annale("cc-2025");

export const metadata: Metadata = { title: `${annaleLabel(a)} · Annales` };

export default function Page() {
  return <AnnalePage a={a} />;
}
