"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, LayoutGrid, Menu, Search, X } from "lucide-react";
import { AsciiLogo } from "./AsciiLogo";
import { ThemeToggle } from "./ThemeToggle";
import { ToolIcon } from "./ToolIcon";
import { SupportPartnerWidget } from "./SupportPartnerWidget";
import { TOOL_CATEGORIES, TOOLS } from "@/lib/tools-registry";

function GitHubIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

interface SidebarContentProps {
  query: string;
  onQueryChange: (val: string) => void;
  pathname: string;
  onNavigate?: () => void;
  showHeader?: boolean;
}

function SidebarContent({
  query,
  onQueryChange,
  pathname,
  onNavigate,
  showHeader = true,
}: SidebarContentProps) {
  const normalizedQuery = query.trim().toLowerCase();

  const groupedTools = useMemo(() => {
    return TOOL_CATEGORIES.map((cat) => {
      const items = TOOLS.filter((tool) => {
        if (tool.category !== cat.id) return false;
        if (!normalizedQuery) return true;
        return (
          tool.name.toLowerCase().includes(normalizedQuery) ||
          tool.shortName.toLowerCase().includes(normalizedQuery) ||
          tool.description.toLowerCase().includes(normalizedQuery) ||
          tool.keywords.some((k) => k.toLowerCase().includes(normalizedQuery))
        );
      });
      return { category: cat, items };
    }).filter((group) => group.items.length > 0);
  }, [normalizedQuery]);

  return (
    <div className="flex flex-col h-full">
      {showHeader ? (
        <div
          className="px-4 pt-5 pb-4"
          style={{ borderBottom: "1px solid var(--border-color)" }}
        >
          <Link
            href="/"
            onClick={onNavigate}
            className="block overflow-hidden"
            aria-label="Halaman utama DSYNESIA Tools"
          >
            <AsciiLogo variant="sidebar" />
          </Link>
          <p
            className="mt-2.5 mb-0 text-[11.5px] leading-[1.55]"
            style={{ color: "var(--text-faint)" }}
          >
            Utilitas Networking, Security, dan Developer
          </p>
        </div>
      ) : null}

      <div className="px-3.5 pt-3.5 pb-2.5">
        <div className="relative">
          <Search
            size={14}
            strokeWidth={1.6}
            className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: "var(--text-faint)" }}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Cari tool..."
            aria-label="Cari tool"
            className="sidebar-search-input"
          />
          {query ? (
            <button
              type="button"
              onClick={() => onQueryChange("")}
              aria-label="Bersihkan pencarian"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 cursor-pointer bg-transparent border-0 flex items-center justify-center"
              style={{ color: "var(--text-faint)" }}
            >
              <X size={13} strokeWidth={1.7} />
            </button>
          ) : null}
        </div>
      </div>

      <nav
        className="flex-1 overflow-y-auto px-3 pb-3"
        aria-label="Navigasi Tools"
      >
        {!normalizedQuery ? (
          <div className="mb-3.5">
            <Link
              href="/"
              onClick={onNavigate}
              className={`nav-item ${pathname === "/" ? "nav-item--active" : ""}`}
            >
              <span className="nav-item-icon">
                <LayoutGrid size={16} strokeWidth={1.6} />
              </span>
              <span className="truncate">Semua Tools</span>
            </Link>
          </div>
        ) : null}

        {groupedTools.length === 0 ? (
          <p
            className="px-2.5 py-4 text-[12px] m-0"
            style={{ color: "var(--text-faint)" }}
          >
            Tidak ada tool yang cocok dengan pencarian.
          </p>
        ) : (
          groupedTools.map(({ category, items }) => (
            <div key={category.id} className="mb-4 last:mb-1">
              <div
                className="px-2.5 mb-1.5 text-[10.5px] uppercase tracking-[0.08em]"
                style={{ color: "var(--text-faint)" }}
              >
                {category.label}
              </div>
              <ul className="list-none m-0 p-0 space-y-0.5">
                {items.map((tool) => {
                  const active = pathname === tool.href;
                  return (
                    <li key={tool.id}>
                      <Link
                        href={tool.href}
                        onClick={onNavigate}
                        className={`nav-item ${active ? "nav-item--active" : ""}`}
                      >
                        <span className="nav-item-icon">
                          <ToolIcon name={tool.icon} size={16} />
                        </span>
                        <span className="truncate">{tool.shortName}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
      </nav>

      <div
        className="px-3.5 py-3.5 mt-auto"
        style={{ borderTop: "1px solid var(--border-color)" }}
      >
        <a
          href="https://www.dsynesia.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="sidebar-blog-link"
        >
          <span>Blog Artikel</span>
          <ArrowUpRight size={14} strokeWidth={1.6} />
        </a>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <a
              href="https://github.com/ravxy1337"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-icon"
              aria-label="GitHub DSYNESIA"
              title="GitHub"
            >
              <GitHubIcon />
            </a>
            <a
              href="https://linkedin.com/in/ravaajiu"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-icon"
              aria-label="LinkedIn DSYNESIA"
              title="LinkedIn"
            >
              <LinkedInIcon />
            </a>
          </div>
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="desktop-sidebar" aria-label="Sidebar navigasi">
        <SidebarContent
          query={query}
          onQueryChange={setQuery}
          pathname={pathname}
        />
      </aside>

      {/* Mobile Sticky Header */}
      <header className="mobile-header">
        <Link
          href="/"
          className="flex items-center min-w-0 overflow-hidden"
          aria-label="Halaman utama DSYNESIA Tools"
        >
          <AsciiLogo variant="mobile" />
        </Link>

        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="btn-icon"
            aria-label={
              mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"
            }
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X size={16} strokeWidth={1.6} />
            ) : (
              <Menu size={16} strokeWidth={1.6} />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi tools"
        >
          <div
            className="fixed inset-0"
            style={{ backgroundColor: "rgba(0, 0, 0, 0.55)" }}
            onClick={() => setMobileOpen(false)}
          />
          <div
            className="relative z-10 w-[275px] max-w-[85vw] h-full flex flex-col"
            style={{
              backgroundColor: "var(--bg-sidebar)",
              borderRight: "1px solid var(--border-color)",
            }}
          >
            <div
              className="flex items-center justify-between px-4 py-3"
              style={{ borderBottom: "1px solid var(--border-color)" }}
            >
              <span
                className="text-[12.5px] tracking-[0.02em]"
                style={{ color: "var(--text-primary)" }}
              >
                dsynesia.com
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="btn-icon"
                aria-label="Tutup menu"
              >
                <X size={16} strokeWidth={1.6} />
              </button>
            </div>
            <div className="flex-1 min-h-0">
              <SidebarContent
                query={query}
                onQueryChange={setQuery}
                pathname={pathname}
                onNavigate={() => setMobileOpen(false)}
                showHeader={false}
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* Main Content Area */}
      <main className="main-shell">
        <div className="main-container">{children}</div>
      </main>

      {/* Support System Partner Badge */}
      <SupportPartnerWidget />
    </>
  );
}
