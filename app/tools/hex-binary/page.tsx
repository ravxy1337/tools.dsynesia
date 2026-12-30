import type { Metadata } from "next";
import { HexBinaryTool } from "@/components/tools/HexBinaryTool";

export const metadata: Metadata = {
  title: "Hex, Binary, dan Text Converter",
  description:
    "Konversi teks UTF-8 ke heksadesimal dan biner 8-bit maupun sebaliknya secara instan di browser.",
};

export default function HexBinaryPage() {
  return <HexBinaryTool />;
}

