import type { Metadata } from "next";
import { UrlListCleanerTool } from "@/components/tools/UrlListCleanerTool";

export const metadata: Metadata = {
  title: "URL List Cleaner",
  description:
    "Tambahkan http/https massal, hapus protokol atau www, potong root dan subfolder, serta hapus duplikat URL dan domain secara instan.",
};

export default function UrlListCleanerPage() {
  return <UrlListCleanerTool />;
}

