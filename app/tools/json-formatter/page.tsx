import type { Metadata } from "next";
import { JsonFormatterTool } from "@/components/tools/JsonFormatterTool";

export const metadata: Metadata = {
  title: "JSON Formatter & Validator",
  description:
    "Rapikan, minify, dan validasi struktur JSON dengan pesan error sintaks yang jelas langsung di browser.",
};

export default function JsonFormatterPage() {
  return <JsonFormatterTool />;
}

