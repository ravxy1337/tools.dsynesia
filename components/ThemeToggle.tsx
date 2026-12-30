"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "pref-theme";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const current =
      document.documentElement.getAttribute("data-theme") === "light"
        ? "light"
        : "dark";
    setTheme(current);
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    if (next === "light") {
      document.documentElement.setAttribute("data-theme", "light");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Abaikan jika penyimpanan browser dibatasi
    }
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="btn-icon"
      aria-label={
        mounted && theme === "light"
          ? "Ubah ke mode gelap"
          : "Ubah ke mode terang"
      }
      title={
        mounted && theme === "light"
          ? "Ubah ke mode gelap"
          : "Ubah ke mode terang"
      }
    >
      {mounted && theme === "light" ? (
        <Moon size={16} strokeWidth={1.6} />
      ) : (
        <Sun size={16} strokeWidth={1.6} />
      )}
    </button>
  );
}

