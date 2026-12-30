"use client";

import { useMemo, useState } from "react";
import { Lock, RotateCcw } from "lucide-react";
import { decodeJwt } from "@/lib/jwt";
import { CopyButton } from "@/components/CopyButton";
import { ToolPageHeader } from "@/components/ToolPageHeader";

const SAMPLE_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMzM3IiwibmFtZSI6IlJhdmEgRHN5bmVzaWEiLCJyb2xlIjoiZGV2ZWxvcGVyIiwiaWF0IjoxNzAwMDAwMDAwLCJleHAiOjE5MDAwMDAwMDB9.dGVzdC1zaWduYXR1cmUtZHN5bmVzaWE";

export function JwtDecoderTool() {
  const [token, setToken] = useState(SAMPLE_JWT);

  const result = useMemo(() => decodeJwt(token), [token]);

  return (
    <div>
      <ToolPageHeader
        categoryLabel="Encode & Decode"
        title="JWT Decoder"
        description="Pisahkan dan periksa isi Header, Payload JSON, dan klaim waktu pada JSON Web Token tanpa mengirim token ke server."
      />

      <div className="space-y-6">
        <div
          className="surface-card px-4 py-2.5 flex items-center gap-2.5 text-[12px]"
          style={{ color: "var(--text-secondary)" }}
        >
          <Lock
            size={14}
            strokeWidth={1.6}
            style={{ color: "var(--ascii-color)" }}
            className="shrink-0"
          />
          <span>
            Diproses lokal di browser, token tidak dikirim ke server.
          </span>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <label
              htmlFor="jwt-input"
              className="text-[12.5px]"
              style={{ color: "var(--text-secondary)" }}
            >
              Token JWT
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setToken(SAMPLE_JWT)}
                className="btn btn-sm"
              >
                Contoh JWT
              </button>
              <CopyButton value={token} compact />
              <button
                type="button"
                onClick={() => setToken("")}
                className="btn btn-sm"
              >
                <RotateCcw size={13} strokeWidth={1.6} />
                <span>Bersihkan</span>
              </button>
            </div>
          </div>

          <textarea
            id="jwt-input"
            rows={4}
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Tempel token JWT (format header.payload.signature)..."
            className="field-input resize-y break-all"
            spellCheck={false}
          />
        </div>

        {!result.ok ? (
          <div
            className="surface-card px-4 py-3 text-[13px]"
            style={{
              borderColor: token.trim()
                ? "var(--status-err)"
                : "var(--border-color)",
              color: token.trim()
                ? "var(--status-err)"
                : "var(--text-secondary)",
            }}
          >
            {result.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="tag-pill">Algoritma: {result.data.algorithm}</span>
              {result.data.isExpired !== null ? (
                <span
                  className="tag-pill"
                  style={{
                    borderColor: result.data.isExpired
                      ? "var(--status-err)"
                      : "var(--ascii-color)",
                    color: result.data.isExpired
                      ? "var(--status-err)"
                      : "var(--ascii-color)",
                  }}
                >
                  {result.data.isExpired
                    ? "Status: Kedaluwarsa"
                    : "Status: Masih Berlaku"}
                </span>
              ) : null}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="surface-card overflow-hidden flex flex-col">
                <div
                  className="px-4 py-2.5 flex items-center justify-between"
                  style={{ borderBottom: "1px solid var(--border-color)" }}
                >
                  <span
                    className="text-[12px]"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Header (JOSE)
                  </span>
                  <CopyButton value={result.data.headerPretty} compact />
                </div>
                <div className="p-4 overflow-x-auto flex-1">
                  <code className="block whitespace-pre text-[12.5px] leading-[1.65]">
                    {result.data.headerPretty}
                  </code>
                </div>
              </div>

              <div className="surface-card overflow-hidden flex flex-col">
                <div
                  className="px-4 py-2.5 flex items-center justify-between"
                  style={{ borderBottom: "1px solid var(--border-color)" }}
                >
                  <span
                    className="text-[12px]"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Payload (Claims)
                  </span>
                  <CopyButton value={result.data.payloadPretty} compact />
                </div>
                <div className="p-4 overflow-x-auto flex-1">
                  <code
                    className="block whitespace-pre text-[12.5px] leading-[1.65]"
                    style={{ color: "var(--ascii-color)" }}
                  >
                    {result.data.payloadPretty}
                  </code>
                </div>
              </div>
            </div>

            {result.data.timeClaims.length > 0 ? (
              <div className="surface-card overflow-hidden">
                <div
                  className="px-4 py-2.5 text-[12px]"
                  style={{
                    borderBottom: "1px solid var(--border-color)",
                    color: "var(--text-secondary)",
                  }}
                >
                  Klaim Waktu Terbaca
                </div>
                <div className="divide-y divide-[var(--border-color)]">
                  {result.data.timeClaims.map((claim) => (
                    <div
                      key={claim.key}
                      className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[12.5px]"
                    >
                      <span style={{ color: "var(--text-secondary)" }}>
                        {claim.label}
                      </span>
                      <div className="flex flex-col sm:items-end">
                        <span>{claim.wib}</span>
                        <span
                          className="text-[11.5px]"
                          style={{ color: "var(--text-faint)" }}
                        >
                          {claim.utc} (Epoch {claim.unix})
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="surface-card p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span
                  className="text-[12px]"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Signature (Base64URL)
                </span>
                <CopyButton value={result.data.signature} compact />
              </div>
              <div
                className="code-surface px-3 py-2 text-[12px] break-all"
                style={{ color: "var(--text-faint)" }}
              >
                {result.data.signature || "(Kosong)"}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

