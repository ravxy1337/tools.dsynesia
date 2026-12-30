import type { Metadata } from "next";
import { HashGeneratorTool } from "@/components/tools/HashGeneratorTool";

export const metadata: Metadata = {
  title: "Hash Generator",
  description:
    "Buat hash MD5, SHA-1, SHA-256, SHA-512, HMAC, dan password hash Bcrypt (Blowfish) secara langsung di browser atau melalui REST API.",
};

export default function HashGeneratorPage() {
  return <HashGeneratorTool />;
}

