"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight, RotateCcw } from "lucide-react";
import { decodeBase64, encodeBase64 } from "@/lib/encoding";
import { CopyButton } from "@/components/CopyButton";
import { ApiUsageSection } from "@/components/ApiUsageSection";
import { ToolPageHeader } from "@/components/ToolPageHeader";

export function Base64Tool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("Halo dari tools.dsynesia.com");

  const result = useMemo(() => {
    if (!input) return { ok: true as const, output: "" };
    if (mode === "encode") {
      return { ok: true as const, output: encodeBase64(input) };
    }
    return decodeBase64(input);
  }, [input, mode]);

  const handleSwap = () => {
    const nextMode = mode === "encode" ? "decode" : "encode";
    if (result.ok && result.output) {
      setInput(result.output);
    }
    setMode(nextMode);
  };

  const curlExample = `curl -X POST "https://tools.dsynesia.com/api/v1/base64" \\
  -H "Content-Type: application/json" \\
  -d '{"action":"encode","text":"Halo dari tools.dsynesia.com"}'`;

  const fetchExample = `const response = await fetch("https://tools.dsynesia.com/api/v1/base64", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    action: "encode",
    text: "Halo dari tools.dsynesia.com"
  })
})
const result = await response.json()
console.log(result.data.result)`;

  return (
    <div>
      <ToolPageHeader
        categoryLabel="Encode & Decode"
        title="Base64 Encode/Decode"
        description="Konversi teks UTF-8 menjadi string Base64 dan kembalikan string Base64 menjadi teks asli secara instan."
        apiEndpoint="/api/v1/base64"
      />

      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            className="inline-flex items-center gap-1 p-1 rounded-[6px]"
            style={{
              backgroundColor: "var(--bg-code)",
              border: "1px solid var(--border-color)",
            }}
          >
            <button
              type="button"
              onClick={() => setMode("encode")}
              className={`tab-btn ${mode === "encode" ? "tab-btn--active" : ""}`}
            >
              Encode
            </button>
            <button
              type="button"
              onClick={() => setMode("decode")}
              className={`tab-btn ${mode === "decode" ? "tab-btn--active" : ""}`}
            >
              Decode
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSwap}
              className="btn"
            >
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
          <div className="flex items-center justify-between mb-2">
            <label
              htmlFor="base64-input"
              className="text-[12.5px]"
              style={{ color: "var(--text-secondary)" }}
            >
              {mode === "encode" ? "Teks Asli" : "String Base64"}
            </label>
            <span
              className="text-[11.5px]"
              style={{ color: "var(--text-faint)" }}
            >
              {input.length} karakter
            </span>
          </div>
          <textarea
            id="base64-input"
            rows={5}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === "encode"
                ? "Masukkan teks yang akan di-encode ke Base64..."
                : "Tempel string Base64 yang akan di-decode..."
            }
            className="field-input resize-y"
            spellCheck={false}
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label
              htmlFor="base64-output"
              className="text-[12.5px]"
              style={{ color: "var(--text-secondary)" }}
            >
              {mode === "encode" ? "Hasil Base64" : "Hasil Teks"}
            </label>
            <CopyButton
              value={result.ok ? result.output : ""}
              compact
            />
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
              id="base64-output"
              rows={5}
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
        endpoint="/api/v1/base64"
        methods={["POST"]}
        curlExample={curlExample}
        fetchExample={fetchExample}
      />
    </div>
  );
}

