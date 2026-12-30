"use client";

import { useMemo, useState } from "react";
import { Minimize2, RotateCcw, Sparkles } from "lucide-react";
import { formatJson, minifyJson } from "@/lib/json-tool";
import { CopyButton } from "@/components/CopyButton";
import { ToolPageHeader } from "@/components/ToolPageHeader";

const SAMPLE_JSON = `{"service":"tools.dsynesia.com","version":1,"stateless":true,"categories":["Networking","Hashing & Security","Encode & Decode","Developer Utility"],"limits":{"maxPayloadKb":50,"cors":"*"}}`;

type IndentOption = 2 | 4 | "\t";

export function JsonFormatterTool() {
  const [input, setInput] = useState(SAMPLE_JSON);
  const [mode, setMode] = useState<"format" | "minify">("format");
  const [indent, setIndent] = useState<IndentOption>(2);

  const result = useMemo(() => {
    if (!input.trim()) {
      return { ok: true, output: "" };
    }
    return mode === "format" ? formatJson(input, indent) : minifyJson(input);
  }, [input, mode, indent]);

  const applyToInput = (nextMode: "format" | "minify") => {
    setMode(nextMode);
    const res =
      nextMode === "format" ? formatJson(input, indent) : minifyJson(input);
    if (res.ok && res.output !== undefined) {
      setInput(res.output);
    }
  };

  return (
    <div>
      <ToolPageHeader
        categoryLabel="Developer Utility"
        title="JSON Formatter & Validator"
        description="Rapikan struktur JSON, ringkas menjadi satu baris (minify), dan periksa kesalahan sintaks beserta lokasi baris dan kolom."
      />

      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => applyToInput("format")}
              className={`btn ${mode === "format" ? "btn-primary" : ""}`}
            >
              <Sparkles size={14} strokeWidth={1.6} />
              <span>Rapikan</span>
            </button>

            <button
              type="button"
              onClick={() => applyToInput("minify")}
              className={`btn ${mode === "minify" ? "btn-primary" : ""}`}
            >
              <Minimize2 size={14} strokeWidth={1.6} />
              <span>Minify</span>
            </button>

            <select
              aria-label="Indentasi JSON"
              value={String(indent)}
              onChange={(e) => {
                const v = e.target.value;
                setIndent(v === "\t" ? "\t" : (Number(v) as 2 | 4));
                setMode("format");
              }}
              className="field-select"
            >
              <option value="2">2 Spasi</option>
              <option value="4">4 Spasi</option>
              <option value={"\t"}>Tab</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setInput(SAMPLE_JSON)}
              className="btn"
            >
              Contoh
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="json-input"
                className="text-[12.5px]"
                style={{ color: "var(--text-secondary)" }}
              >
                Input JSON
              </label>
              {input.trim() ? (
                <span
                  className="tag-pill"
                  style={{
                    borderColor: result.ok
                      ? "var(--ascii-color)"
                      : "var(--status-err)",
                    color: result.ok
                      ? "var(--ascii-color)"
                      : "var(--status-err)",
                  }}
                >
                  {result.ok ? "Valid" : "Sintaks Error"}
                </span>
              ) : null}
            </div>

            <textarea
              id="json-input"
              rows={14}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tempel string JSON di sini..."
              className="field-input resize-y text-[12.5px]"
              spellCheck={false}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="json-output"
                className="text-[12.5px]"
                style={{ color: "var(--text-secondary)" }}
              >
                Output ({mode === "format" ? "Terformat" : "Minify"})
              </label>
              <div className="flex items-center gap-2">
                {result.ok && result.stats ? (
                  <span
                    className="text-[11.5px]"
                    style={{ color: "var(--text-faint)" }}
                  >
                    {result.stats.type}, {result.stats.bytes} byte
                  </span>
                ) : null}
                <CopyButton
                  value={result.ok && result.output ? result.output : ""}
                  compact
                />
              </div>
            </div>

            {!result.ok ? (
              <div
                className="surface-card p-4 text-[13px] min-h-[300px]"
                style={{
                  borderColor: "var(--status-err)",
                  color: "var(--status-err)",
                }}
              >
                <div className="font-medium mb-1.5">Gagal memvalidasi JSON</div>
                <p className="m-0 leading-relaxed">{result.error}</p>
              </div>
            ) : (
              <textarea
                id="json-output"
                rows={14}
                readOnly
                value={result.output ?? ""}
                placeholder="Hasil JSON akan tampil di sini..."
                className="field-input resize-y text-[12.5px]"
                spellCheck={false}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

