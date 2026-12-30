import type { Metadata } from "next";
import { SubnetCalculatorTool } from "@/components/tools/SubnetCalculatorTool";

export const metadata: Metadata = {
  title: "Kalkulator Subnet IPv4",
  description:
    "Hitung network address, broadcast address, rentang host aktif, subnet mask, wildcard mask, kelas IP, dan biner IPv4 secara instan.",
};

export default function SubnetCalculatorPage() {
  return <SubnetCalculatorTool />;
}

