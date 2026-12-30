import Link from "next/link";
import { ArrowRight, Terminal } from "lucide-react";
import { ToolIcon } from "@/components/ToolIcon";
import {
  getToolsByCategory,
  TOOL_CATEGORIES,
  TOOLS,
} from "@/lib/tools-registry";

const API_TOOLS = TOOLS.filter((tool) => tool.apiEndpoint);

export default function HomePage() {
  return (
    <div>
      <header
        className="pb-7 mb-8"
        style={{ borderBottom: "1px solid var(--border-color)" }}
      >
        <div className="flex items-center gap-2 mb-3">
          <span className="tag-pill">tools.dsynesia.com</span>
          <span className="tag-pill">Stateless</span>
          <span className="tag-pill">REST API Publik</span>
        </div>

        <h1 className="text-[24px] sm:text-[28px] font-semibold tracking-tight m-0 mb-2.5 leading-tight">
          Utilitas Networking, Security, dan Developer
        </h1>
        <p
          className="m-0 max-w-[680px] text-[13.5px]"
          style={{ color: "var(--text-secondary)" }}
        >
          Kumpulan alat bantu teknis yang berjalan instan langsung di browser
          tanpa menyimpan data pengguna. Beberapa utilitas juga tersedia melalui
          REST API publik tanpa API key untuk keperluan integrasi dan belajar.
        </p>
      </header>

      <div className="space-y-9">
        {TOOL_CATEGORIES.map((category) => {
          const items = getToolsByCategory(category.id);
          return (
            <section key={category.id} aria-labelledby={`cat-${category.id}`}>
              <div className="flex items-center justify-between mb-3.5">
                <h2
                  id={`cat-${category.id}`}
                  className="text-[13px] font-semibold uppercase tracking-wider m-0"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {category.label}
                </h2>
                <span
                  className="text-[11.5px]"
                  style={{ color: "var(--text-faint)" }}
                >
                  {items.length} utilitas
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {items.map((tool) => (
                  <Link
                    key={tool.id}
                    href={tool.href}
                    className="surface-card-interactive flex flex-col h-full p-4"
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span style={{ color: "var(--ascii-color)" }}>
                          <ToolIcon name={tool.icon} size={16} />
                        </span>
                        <h3 className="text-[14.5px] font-medium m-0 truncate">
                          {tool.name}
                        </h3>
                      </div>
                      {tool.apiEndpoint ? (
                        <span className="tag-pill shrink-0">API</span>
                      ) : null}
                    </div>
                    <p
                      className="m-0 text-[12.5px] leading-[1.6]"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {tool.description}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <section
        className="mt-12 pt-8"
        style={{ borderTop: "1px solid var(--border-color)" }}
        aria-labelledby="public-api-heading"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-2">
            <Terminal
              size={16}
              strokeWidth={1.6}
              style={{ color: "var(--ascii-color)" }}
            />
            <h2
              id="public-api-heading"
              className="text-[16px] font-semibold tracking-tight m-0"
            >
              REST API Publik
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="tag-pill">Tanpa API Key</span>
            <span className="tag-pill">CORS: *</span>
            <span className="tag-pill">Maks 50 KB</span>
          </div>
        </div>

        <div className="surface-card overflow-x-auto">
          <table className="w-full border-collapse text-left text-[12.5px]">
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border-color)" }}>
                <th
                  className="py-2.5 px-4 font-normal"
                  style={{ color: "var(--text-faint)" }}
                >
                  Endpoint
                </th>
                <th
                  className="py-2.5 px-4 font-normal"
                  style={{ color: "var(--text-faint)" }}
                >
                  Method
                </th>
                <th
                  className="py-2.5 px-4 font-normal"
                  style={{ color: "var(--text-faint)" }}
                >
                  Utilitas
                </th>
              </tr>
            </thead>
            <tbody>
              {API_TOOLS.map((tool, index) => (
                <tr
                  key={tool.id}
                  style={
                    index < API_TOOLS.length - 1
                      ? { borderBottom: "1px solid var(--border-color)" }
                      : undefined
                  }
                >
                  <td
                    className="py-2.5 px-4 whitespace-nowrap"
                    style={{ color: "var(--ascii-color)" }}
                  >
                    {tool.apiEndpoint}
                  </td>
                  <td className="py-2.5 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      {tool.apiMethods?.map((m) => (
                        <span key={m} className="tag-pill">
                          {m}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-2.5 px-4">
                    <Link
                      href={tool.href}
                      className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--text-primary)]"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      <span>{tool.name}</span>
                      <ArrowRight size={13} strokeWidth={1.6} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

