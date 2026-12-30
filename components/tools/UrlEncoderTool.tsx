"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight, RotateCcw } from "lucide-react";
import { decodeUrl, encodeUrl, type UrlMode } from "@/lib/encoding";
import { CopyButton } from "@/components/CopyButton";
import { ApiUsageSection } from "@/components/ApiUsageSection";
import { ToolPageHeader } from "@/components/ToolPageHeader";

export function UrlEncoderTool() {
  const [action, setAction] = useState<"encode" | "decode">("encode");
  const [urlMode, setUrlMode] = useState<UrlMode>("component");
  const [input, setInput] = useState(
    "https://tools.dsynesia.com/search?q=subnet ipv4&tag=networking/security"
  );

  const result = useMemo(() => {
    if (!input) return { ok: true as const, output: "" };
    if (action === "encode") {
      return { ok: true as const, output: encodeUrl(input, urlMode) };
    }
    return decodeUrl(input, urlMode);
  }, [input, action, urlMode]);

  const handleSwap = () => {
    const nextAction = action === "encode" ? "decode" : "encode";
    if (result.ok && result.output) {
      setInput(result.output);
    }
    setAction(nextAction);
  };

  const curlExample = `curl -X POST "https://tools.dsynesia.com/api/v1/url" \\
  -H "Content-Type: application/json" \\
  -d '{"action":"encode","mode":"component","text":"subnet ipv4 & security"}'`;

  const fetchExample = `const response = await fetch("https://tools.dsynesia.com/api/v1/url", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    action: "encode",
    mode: "component",
    text: "subnet ipv4 & security"
  })
})
const result = await response.json()
console.log(result.data.result)`;

  return (
    <div>
      <ToolPageHeader
        categoryLabel="Encode & Decode"
        title="URL Encode/Decode"
        description="Encode karakter khusus pada nilai query atau alamat URL utuh dan decode kembali ke bentuk terbaca."
        apiEndpoint="/api/v1/url"
      />

      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex items-center gap-1 p-1 rounded-[6px]"
              style={{
                backgroundColor: "var(--bg-code)",
                border: "1px solid var(--border-color)",
              }}
            >
              <button
                type="button"
                onClick={() => setAction("encode")}
                className={`tab-btn ${action === "encode" ? "tab-btn--active" : ""}`}
              >
                Encode
              </button>
              <button
                type="button"
                onClick={() => setAction("decode")}
                className={`tab-btn ${action === "decode" ? "tab-btn--active" : ""}`}
              >
                Decode
              </button>
            </div>

            <div
              className="inline-flex items-center gap-1 p-1 rounded-[6px]"
              style={{
                backgroundColor: "var(--bg-code)",
                border: "1px solid var(--border-color)",
              }}
            >
              <button
                type="button"
                onClick={() => setUrlMode("component")}
                className={`tab-btn ${
                  urlMode === "component" ? "tab-btn--active" : ""
                }`}
              >
                Component
              </button>
              <button
                type="button"
                onClick={() => setUrlMode("uri")}
                className={`tab-btn ${urlMode === "uri" ? "tab-btn--active" : ""}`}
              >
                Full URI
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button type="button" onClick={handleSwap} className="btn">
              <ArrowLeftRight size={14} strokeWidth={1.6} />
              <span>Tukar</span>
            </button>
            <button
              type="button"
              onClick={() => setInput("")}
              className="btn"
            >
              <RotateCcw size={14} strokeWidth={1.6} />
              <span>Bersihkan</span>
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="url-input"
            className="block text-[12.5px] mb-2"
            style={{ color: "var(--text-secondary)" }}
          >
            {action === "encode" ? "Input Teks atau URL" : "Input URL Ter-encode"}
          </label>
          <textarea
            id="url-input"
            rows={4}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Masukkan URL atau teks..."
            className="field-input resize-y"
            spellCheck={false}
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label
              htmlFor="url-output"
              className="text-[12.5px]"
              style={{ color: "var(--text-secondary)" }}
            >
              Hasil {action === "encode" ? "Encode" : "Decode"}
            </label>
            <CopyButton value={result.ok ? result.output : ""} compact />
          </div>

          {!result.ok ? (
            <div
              className="surface-card px-4 py-3 text-[13px]"
              style={{
                borderColor: "var(--status-err)",
                color: "var(--status-err)",
              }}
            >
              {result.error}
            </div>
          ) : (
            <textarea
              id="url-output"
              rows={4}
              readOnly
              value={result.output}
              placeholder="Hasil konversi akan muncul di sini..."
              className="field-input resize-y"
              spellCheck={false}
            />
          )}
        </div>
      </div>

      <ApiUsageSection
        endpoint="/api/v1/url"
        methods={["POST"]}
        curlExample={curlExample}
        fetchExample={fetchExample}
      />
    </div>
  );
}

