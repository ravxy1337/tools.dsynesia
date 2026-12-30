"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight, RotateCcw } from "lucide-react";
import { decodeHtmlEntities, encodeHtmlEntities } from "@/lib/encoding";
import { CopyButton } from "@/components/CopyButton";
import { Checkbox } from "@/components/Checkbox";
import { ToolPageHeader } from "@/components/ToolPageHeader";

export function HtmlEntitiesTool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [encodeNonAscii, setEncodeNonAscii] = useState(false);
  const [input, setInput] = useState(
    `<div class="alert">5 < 10 & "dsynesia"</div>`
  );

  const output = useMemo(() => {
    if (!input) return "";
    return mode === "encode"
      ? encodeHtmlEntities(input, encodeNonAscii)
      : decodeHtmlEntities(input);
  }, [input, mode, encodeNonAscii]);

  const handleSwap = () => {
    const nextMode = mode === "encode" ? "decode" : "encode";
    if (output) {
      setInput(output);
    }
    setMode(nextMode);
  };

  return (
    <div>
      <ToolPageHeader
        categoryLabel="Encode & Decode"
        title="HTML Entity Encode/Decode"
        description="Ubah karakter khusus HTML menjadi entitas aman untuk mencegah injeksi markup atau kembalikan entitas menjadi teks biasa."
      />

      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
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

            {mode === "encode" ? (
              <label
                className="inline-flex items-center gap-2 text-[12px] cursor-pointer select-none"
                style={{ color: "var(--text-secondary)" }}
              >
                <Checkbox
                  checked={encodeNonAscii}
                  onChange={setEncodeNonAscii}
                  ariaLabel="Encode karakter non-ASCII"
                />
                <span>Encode karakter non-ASCII</span>
              </label>
            ) : null}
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
            htmlFor="html-input"
            className="block text-[12.5px] mb-2"
            style={{ color: "var(--text-secondary)" }}
          >
            {mode === "encode" ? "Teks HTML Asli" : "Teks Berisi Entitas HTML"}
          </label>
          <textarea
            id="html-input"
            rows={5}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tempel markup atau teks HTML di sini..."
            className="field-input resize-y"
            spellCheck={false}
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label
              htmlFor="html-output"
              className="text-[12.5px]"
              style={{ color: "var(--text-secondary)" }}
            >
              {mode === "encode" ? "Hasil Entitas HTML" : "Hasil Teks Decode"}
            </label>
            <CopyButton value={output} compact />
          </div>
          <textarea
            id="html-output"
            rows={5}
            readOnly
            value={output}
            placeholder="Hasil konversi akan muncul di sini..."
            className="field-input resize-y"
            spellCheck={false}
          />
        </div>
      </div>
    </div>
  );
}

