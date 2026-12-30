"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight, RotateCcw } from "lucide-react";
import {
  binaryToText,
  hexToText,
  textToBinary,
  textToHex,
} from "@/lib/encoding";
import { CopyButton } from "@/components/CopyButton";
import { ToolPageHeader } from "@/components/ToolPageHeader";

type FormatType = "text" | "hex" | "binary";

const FORMAT_LABELS: Record<FormatType, string> = {
  text: "Text (UTF-8)",
  hex: "Hexadecimal",
  binary: "Binary (8-bit)",
};

export function HexBinaryTool() {
  const [sourceFormat, setSourceFormat] = useState<FormatType>("text");
  const [targetFormat, setTargetFormat] = useState<FormatType>("hex");
  const [input, setInput] = useState("DSYNESIA");

  const conversion = useMemo(() => {
    if (!input) {
      return {
        ok: true as const,
        text: "",
        hex: "",
        binary: "",
        primary: "",
      };
    }

    let plainText = "";
    if (sourceFormat === "text") {
      plainText = input;
    } else if (sourceFormat === "hex") {
      const parsed = hexToText(input);
      if (!parsed.ok) return { ok: false as const, error: parsed.error };
      plainText = parsed.output;
    } else {
      const parsed = binaryToText(input);
      if (!parsed.ok) return { ok: false as const, error: parsed.error };
      plainText = parsed.output;
    }

    const hex = textToHex(plainText);
    const binary = textToBinary(plainText);
    const primary =
      targetFormat === "text"
        ? plainText
        : targetFormat === "hex"
          ? hex
          : binary;

    return {
      ok: true as const,
      text: plainText,
      hex,
      binary,
      primary,
    };
  }, [input, sourceFormat, targetFormat]);

  const handleSwap = () => {
    const nextSource = targetFormat;
    const nextTarget = sourceFormat;
    if (conversion.ok) {
      setInput(conversion.primary);
    }
    setSourceFormat(nextSource);
    setTargetFormat(nextTarget);
  };

  const handleSourceChange = (next: FormatType) => {
    if (next === targetFormat) {
      setTargetFormat(sourceFormat);
    }
    setSourceFormat(next);
  };

  const handleTargetChange = (next: FormatType) => {
    if (next === sourceFormat) {
      setSourceFormat(targetFormat);
    }
    setTargetFormat(next);
  };

  return (
    <div>
      <ToolPageHeader
        categoryLabel="Encode & Decode"
        title="Hex, Binary, dan Text Converter"
        description="Konversi data secara langsung antara teks UTF-8, format heksadesimal, dan biner 8-bit."
      />

      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Format asal"
              value={sourceFormat}
              onChange={(e) => handleSourceChange(e.target.value as FormatType)}
              className="field-select"
            >
              <option value="text">Dari: Text (UTF-8)</option>
              <option value="hex">Dari: Hexadecimal</option>
              <option value="binary">Dari: Binary (8-bit)</option>
            </select>

            <button type="button" onClick={handleSwap} className="btn">
              <ArrowLeftRight size={14} strokeWidth={1.6} />
              <span>Tukar</span>
            </button>

            <select
              aria-label="Format tujuan"
              value={targetFormat}
              onChange={(e) => handleTargetChange(e.target.value as FormatType)}
              className="field-select"
            >
              <option value="text">Ke: Text (UTF-8)</option>
              <option value="hex">Ke: Hexadecimal</option>
              <option value="binary">Ke: Binary (8-bit)</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setInput("")}
            className="btn"
          >
            <RotateCcw size={14} strokeWidth={1.6} />
            <span>Bersihkan</span>
          </button>
        </div>

        <div>
          <label
            htmlFor="hexbin-input"
            className="block text-[12.5px] mb-2"
            style={{ color: "var(--text-secondary)" }}
          >
            Input {FORMAT_LABELS[sourceFormat]}
          </label>
          <textarea
            id="hexbin-input"
            rows={4}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              sourceFormat === "text"
                ? "Masukkan teks UTF-8..."
                : sourceFormat === "hex"
                  ? "Contoh: 44 53 59 4e 45 53 49 41"
                  : "Contoh: 01000100 01010011"
            }
            className="field-input resize-y"
            spellCheck={false}
          />
        </div>

        {!conversion.ok ? (
          <div
            className="surface-card px-4 py-3 text-[13px]"
            style={{
              borderColor: "var(--status-err)",
              color: "var(--status-err)",
            }}
          >
            {conversion.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="hexbin-primary"
                  className="text-[12.5px]"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Hasil Utama: {FORMAT_LABELS[targetFormat]}
                </label>
                <CopyButton value={conversion.primary} compact />
              </div>
              <textarea
                id="hexbin-primary"
                rows={4}
                readOnly
                value={conversion.primary}
                placeholder="Hasil konversi akan tampil di sini..."
                className="field-input resize-y"
                spellCheck={false}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 pt-1">
              {(["text", "hex", "binary"] as FormatType[])
                .filter((fmt) => fmt !== targetFormat && fmt !== sourceFormat)
                .map((otherFmt) => {
                  const val = conversion[otherFmt];
                  return (
                    <div
                      key={otherFmt}
                      className="surface-card p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="text-[12px]"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          Representasi {FORMAT_LABELS[otherFmt]}
                        </span>
                        <CopyButton value={val} compact />
                      </div>
                      <div
                        className="code-surface px-3 py-2 text-[12.5px] break-all min-h-[38px]"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {val}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

