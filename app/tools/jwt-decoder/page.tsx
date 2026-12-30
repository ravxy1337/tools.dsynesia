import type { Metadata } from "next";
import { JwtDecoderTool } from "@/components/tools/JwtDecoderTool";

export const metadata: Metadata = {
  title: "JWT Decoder",
  description:
    "Decode Header dan Payload JSON Web Token langsung di browser tanpa mengirim token ke server.",
};

export default function JwtDecoderPage() {
  return <JwtDecoderTool />;
}

