import type { Metadata } from "next";
import { UrlEncoderTool } from "@/components/tools/UrlEncoderTool";

export const metadata: Metadata = {
  title: "URL Encode/Decode",
  description:
    "Encode dan decode parameter query atau alamat URL utuh secara real-time di browser atau via REST API.",
};

export default function UrlEncoderPage() {
  return <UrlEncoderTool />;
}

