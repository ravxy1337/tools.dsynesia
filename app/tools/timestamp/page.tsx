import type { Metadata } from "next";
import { TimestampTool } from "@/components/tools/TimestampTool";

export const metadata: Metadata = {
  title: "Unix Timestamp Converter",
  description:
    "Konversi Unix Epoch ke tanggal lokal WIB dan UTC serta ubah tanggal ke nilai Epoch secara instan.",
};

export default function TimestampPage() {
  return <TimestampTool />;
}

