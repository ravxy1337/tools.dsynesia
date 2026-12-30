import type { Metadata } from "next";
import { HtmlEntitiesTool } from "@/components/tools/HtmlEntitiesTool";

export const metadata: Metadata = {
  title: "HTML Entity Encode/Decode",
  description:
    "Encode karakter khusus HTML menjadi entitas aman atau decode entitas HTML kembali ke teks biasa.",
};

export default function HtmlEntitiesPage() {
  return <HtmlEntitiesTool />;
}

