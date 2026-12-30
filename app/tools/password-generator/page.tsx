import type { Metadata } from "next";
import { PasswordGeneratorTool } from "@/components/tools/PasswordGeneratorTool";

export const metadata: Metadata = {
  title: "Password Generator",
  description:
    "Buat kata sandi acak yang aman dengan pengaturan panjang, huruf besar, huruf kecil, angka, simbol, dan indikator kekuatan.",
};

export default function PasswordGeneratorPage() {
  return <PasswordGeneratorTool />;
}

