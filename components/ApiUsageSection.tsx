"use client";

import { useState } from "react";
import { Info, Terminal } from "lucide-react";
import { CopyButton } from "./CopyButton";

interface ApiUsageSectionProps {
  endpoint: string;
  methods: ("GET" | "POST")[];
  curlExample: string;
  fetchExample: string;
  note?: string;
}

export function ApiUsageSection({
  endpoint,
  methods,
  curlExample,
  fetchExample,
  note,
}: ApiUsageSectionProps) {
  const [activeTab, setActiveTab] = useState<"curl" | "fetch">("curl");
  const [showInfo, setShowInfo] = useState(false);
  const activeCode = activeTab === "curl" ? curlExample : fetchExample;

  return (
    <section
      className="mt-10 pt-7"
      style={{ borderTop: "1px solid var(--border-color)" }}
      aria-label="Gunakan via API"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3">
        <div className="flex items-center gap-2">
          <Terminal
            size={16}
            strokeWidth={1.6}
            style={{ color: "var(--ascii-color)" }}
          />
          <h2 className="text-[15px] font-semibold tracking-tight m-0">
            Gunakan via API
          </h2>
          <div className="flex items-center gap-1.5 ml-0.5">
            {methods.map((method) => (
              <span key={method} className="tag-pill">
                {method}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowInfo((prev) => !prev)}
            aria-expanded={showInfo}
            aria-label="Info endpoint API"
            title="Info endpoint API"
            className="btn-icon w-6 h-6"
            style={
              showInfo
                ? {
                    borderColor: "var(--border-hover)",
                    color: "var(--ascii-color)",
                    backgroundColor: "var(--bg-card)",
                  }
                : undefined
            }
          >
            <Info size={13} strokeWidth={1.6} />
          </button>
        </div>

        <span
          className="text-[12px] break-all"
          style={{ color: "var(--text-faint)" }}
        >
          https://tools.dsynesia.com{endpoint}
        </span>
      </div>

      {showInfo ? (
        <div className="surface-card px-3.5 py-2.5 mb-3 space-y-2 text-[12px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="tag-pill">Tanpa API Key</span>
            <span className="tag-pill">CORS: *</span>
            <span className="tag-pill">Stateless</span>
            <span className="tag-pill">Maks 50 KB</span>
          </div>
          {note ? (
            <p
              className="m-0 leading-[1.6]"
              style={{ color: "var(--text-secondary)" }}
            >
              {note}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="code-surface overflow-hidden">
        <div
          className="flex items-center justify-between gap-2 px-3 py-2"
          style={{ borderBottom: "1px solid var(--border-color)" }}
        >
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab("curl")}
              className={`tab-btn ${activeTab === "curl" ? "tab-btn--active" : ""}`}
            >
              curl
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("fetch")}
              className={`tab-btn ${activeTab === "fetch" ? "tab-btn--active" : ""}`}
            >
              JavaScript fetch
            </button>
          </div>
          <CopyButton value={activeCode} compact />
        </div>
        <div className="p-4 overflow-x-auto">
          <code
            className="block whitespace-pre text-[12.5px] leading-[1.65]"
            style={{ color: "var(--text-primary)" }}
          >
            {activeCode}
          </code>
        </div>
      </div>
    </section>
  );
}
