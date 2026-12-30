import type { Metadata } from "next";
import { Base64Tool } from "@/components/tools/Base64Tool";

export const metadata: Metadata = {
  title: "Base64 Encode/Decode",
  description:
    "Encode teks UTF-8 ke Base64 dan decode Base64 ke teks asli secara instan di browser atau melalui REST API.",
};

export default function Base64Page() {
  return <Base64Tool />;
}

