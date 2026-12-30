import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { DashboardShell } from "@/components/DashboardShell";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://tools.dsynesia.com"),
  title: {
    default: "DSYNESIA Tools | Utilitas Networking, Security, dan Developer",
    template: "%s | DSYNESIA Tools",
  },
  description:
    "Kumpulan utilitas web dan REST API publik untuk networking, cyber security, hashing, encoding, dan pengembangan perangkat lunak di tools.dsynesia.com.",
};

const themeInitScript = `
(function() {
  try {
    var pref = localStorage.getItem("pref-theme");
    if (pref === "light") {
      document.documentElement.setAttribute("data-theme", "light");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    var cleaned = 0;
    var strip = function(el) {
      if (el && el.removeAttribute && el.hasAttribute("bis_skin_checked")) {
        el.removeAttribute("bis_skin_checked");
        cleaned++;
      }
    };
    var obs = new MutationObserver(function(mutations) {
      for (var i = 0; i < mutations.length; i++) {
        if (cleaned > 500) { obs.disconnect(); return; }
        strip(mutations[i].target);
      }
    });
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["bis_skin_checked"],
      subtree: true
    });
    document.addEventListener("DOMContentLoaded", function() {
      var nodes = document.querySelectorAll("[bis_skin_checked]");
      for (var i = 0; i < nodes.length; i++) strip(nodes[i]);
    });
    setTimeout(function() { obs.disconnect(); }, 2500);
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body suppressHydrationWarning>
        <DashboardShell>{children}</DashboardShell>
      </body>
    </html>
  );
}

