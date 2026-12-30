"use client";

import { useCallback, useMemo, useState } from "react";
import { RefreshCw, RotateCcw, ShieldCheck } from "lucide-react";
import { generateAllHashes, type HashAlgorithm } from "@/lib/hash";
import {
  DEFAULT_BCRYPT_ROUNDS,
  generateBcryptHash,
  MAX_BCRYPT_ROUNDS,
  MIN_BCRYPT_ROUNDS,
  verifyBcryptHash,
} from "@/lib/bcrypt";
import { CopyButton } from "@/components/CopyButton";
import { Checkbox } from "@/components/Checkbox";
import { ApiUsageSection } from "@/components/ApiUsageSection";
import { ToolPageHeader } from "@/components/ToolPageHeader";

const ALGORITHMS: Array<{ key: HashAlgorithm; label: string; bits: string }> = [
  { key: "md5", label: "MD5", bits: "128 bit" },
  { key: "sha1", label: "SHA-1", bits: "160 bit" },
  { key: "sha256", label: "SHA-256", bits: "256 bit" },
  { key: "sha512", label: "SHA-512", bits: "512 bit" },
];

const ROUND_OPTIONS = Array.from(
  { length: MAX_BCRYPT_ROUNDS - MIN_BCRYPT_ROUNDS + 1 },
  (_, idx) => MIN_BCRYPT_ROUNDS + idx
);

export function HashGeneratorTool() {
  const [text, setText] = useState("dsynesia.com");
  const [hmacKey, setHmacKey] = useState("");
  const [uppercase, setUppercase] = useState(false);

  // Bcrypt (Blowfish) state
  const [bcryptRounds, setBcryptRounds] = useState(DEFAULT_BCRYPT_ROUNDS);
  const [bcryptHash, setBcryptHash] = useState("");
  const [bcryptSourceText, setBcryptSourceText] = useState("");
  const [bcryptTruncated, setBcryptTruncated] = useState(false);
  const [bcryptBusy, setBcryptBusy] = useState(false);
  const [bcryptError, setBcryptError] = useState<string | null>(null);

  // Bcrypt verifier state
  const [verifyInput, setVerifyInput] = useState("");
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [verifyResult, setVerifyResult] = useState<
    { state: "idle" } | { state: "match" } | { state: "mismatch" } | { state: "error"; message: string }
  >({ state: "idle" });

  const result = useMemo(
    () => generateAllHashes(text, hmacKey),
    [text, hmacKey]
  );

  const formatDigest = (val: string) => (uppercase ? val.toUpperCase() : val);

  const runBcryptGenerate = useCallback(
    async (targetText: string, rounds: number) => {
      setBcryptBusy(true);
      setBcryptError(null);
      try {
        const res = await generateBcryptHash(targetText, rounds);
        if (res.ok) {
          setBcryptHash(res.data.hash);
          setBcryptSourceText(targetText);
          setBcryptTruncated(res.data.truncated);
        } else {
          setBcryptError(res.error);
        }
      } catch {
        setBcryptError("Gagal menghasilkan hash Bcrypt.");
      } finally {
        setBcryptBusy(false);
      }
    },
    []
  );

  const handleVerifyBcrypt = async () => {
    setVerifyBusy(true);
    try {
      const res = await verifyBcryptHash(text, verifyInput);
      if (!res.ok) {
        setVerifyResult({ state: "error", message: res.error });
      } else {
        setVerifyResult({ state: res.match ? "match" : "mismatch" });
      }
    } catch {
      setVerifyResult({
        state: "error",
        message: "Gagal memverifikasi hash Bcrypt.",
      });
    } finally {
      setVerifyBusy(false);
    }
  };

  const handleClear = () => {
    setText("");
    setHmacKey("");
    setBcryptHash("");
    setBcryptSourceText("");
    setBcryptTruncated(false);
    setBcryptError(null);
    setVerifyInput("");
    setVerifyResult({ state: "idle" });
  };

  const bcryptOutOfSync =
    bcryptHash.length > 0 && bcryptSourceText !== text;

  const curlExample = `curl -X POST "https://tools.dsynesia.com/api/v1/hash" \\
  -H "Content-Type: application/json" \\
  -d '{"text":"dsynesia.com","algorithm":"bcrypt","rounds":10}'`;

  const fetchExample = `const response = await fetch("https://tools.dsynesia.com/api/v1/hash", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    text: "dsynesia.com",
    algorithm: "bcrypt",
    rounds: 10
  })
})
const result = await response.json()
console.log(result.data)`;

  return (
    <div>
      <ToolPageHeader
        categoryLabel="Hashing & Security"
        title="Hash Generator"
        description="Hasilkan hash MD5, SHA-1, SHA-256, SHA-512, HMAC, dan password hash Bcrypt berbasis Blowfish secara langsung di browser."
        apiEndpoint="/api/v1/hash"
      />

      <div className="space-y-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <label
              htmlFor="hash-input"
              className="text-[12.5px]"
              style={{ color: "var(--text-secondary)" }}
            >
              Teks atau Kata Sandi Input
            </label>
            <div className="flex items-center gap-3">
              <label
                className="inline-flex items-center gap-2 text-[12px] cursor-pointer select-none"
                style={{ color: "var(--text-secondary)" }}
              >
                <Checkbox
                  checked={uppercase}
                  onChange={setUppercase}
                  ariaLabel="Huruf kapital"
                />
                <span>Huruf kapital</span>
              </label>
              <button
                type="button"
                onClick={handleClear}
                className="btn btn-sm"
              >
                <RotateCcw size={13} strokeWidth={1.6} />
                <span>Bersihkan</span>
              </button>
            </div>
          </div>

          <textarea
            id="hash-input"
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Ketik atau tempel teks atau kata sandi yang ingin di-hash..."
            className="field-input resize-y"
            spellCheck={false}
          />
        </div>

        <div>
          <label
            htmlFor="hmac-secret"
            className="block text-[12.5px] mb-2"
            style={{ color: "var(--text-secondary)" }}
          >
            Kunci Rahasia HMAC (Opsional)
          </label>
          <input
            id="hmac-secret"
            type="text"
            value={hmacKey}
            onChange={(e) => setHmacKey(e.target.value)}
            placeholder="Isi secret key untuk menghitung HMAC-MD5, HMAC-SHA1, HMAC-SHA256, dan HMAC-SHA512"
            className="field-input"
            spellCheck={false}
            autoComplete="off"
          />
        </div>

        {/* Standard Hashes */}
        <div className="space-y-2.5">
          <h2
            className="text-[12.5px] font-semibold uppercase tracking-wider m-0"
            style={{ color: "var(--text-secondary)" }}
          >
            Hasil Hash Standar
          </h2>

          <div className="space-y-2.5">
            {ALGORITHMS.map((algo) => {
              const digest = formatDigest(result.hashes[algo.key]);
              return (
                <div
                  key={algo.key}
                  className="surface-card p-3.5 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[12.5px] font-medium">
                        {algo.label}
                      </span>
                      <span className="tag-pill">{algo.bits}</span>
                    </div>
                    <CopyButton value={digest} compact />
                  </div>
                  <div
                    className="code-surface px-3 py-2 text-[12.5px] break-all select-all"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {digest}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* HMAC Hashes */}
        {result.hmac ? (
          <div className="space-y-2.5">
            <h2
              className="text-[12.5px] font-semibold uppercase tracking-wider m-0"
              style={{ color: "var(--text-secondary)" }}
            >
              Hasil HMAC
            </h2>

            <div className="space-y-2.5">
              {ALGORITHMS.map((algo) => {
                const digest = formatDigest(result.hmac![algo.key]);
                return (
                  <div
                    key={`hmac-${algo.key}`}
                    className="surface-card p-3.5 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[12.5px] font-medium">
                          HMAC-{algo.label}
                        </span>
                        <span className="tag-pill">{algo.bits}</span>
                      </div>
                      <CopyButton value={digest} compact />
                    </div>
                    <div
                      className="code-surface px-3 py-2 text-[12.5px] break-all select-all"
                      style={{ color: "var(--ascii-color)" }}
                    >
                      {digest}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Bcrypt (Blowfish) Password Hash Generator & Verifier */}
        <div className="space-y-2.5 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2
                className="text-[12.5px] font-semibold uppercase tracking-wider m-0"
                style={{ color: "var(--text-secondary)" }}
              >
                Bcrypt (Blowfish) Password Hash
              </h2>
              <span className="tag-pill">Eksblowfish</span>
            </div>
          </div>

          <div className="surface-card p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <label
                  htmlFor="bcrypt-rounds"
                  className="text-[12px]"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Cost Factor (Salt Rounds)
                </label>
                <select
                  id="bcrypt-rounds"
                  value={bcryptRounds}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setBcryptRounds(next);
                  }}
                  className="field-select py-1 text-[12px]"
                >
                  {ROUND_OPTIONS.map((r) => (
                    <option key={r} value={r}>
                      {r} rounds {r === 10 ? "(Default)" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={bcryptBusy}
                  onClick={() => void runBcryptGenerate(text, bcryptRounds)}
                  className="btn btn-primary btn-sm"
                >
                  <RefreshCw
                    size={13}
                    strokeWidth={1.6}
                    className={bcryptBusy ? "animate-spin" : ""}
                  />
                  <span>
                    {bcryptBusy ? "Menghitung..." : "Buat Hash Bcrypt"}
                  </span>
                </button>
                <CopyButton value={bcryptHash} compact />
              </div>
            </div>

            {bcryptError ? (
              <div
                className="text-[12.5px]"
                style={{ color: "var(--status-err)" }}
              >
                {bcryptError}
              </div>
            ) : (
              <div className="space-y-2">
                <div
                  className="code-surface px-3 py-2.5 text-[12.5px] break-all select-all min-h-[42px] flex items-center"
                  style={{ color: "var(--ascii-color)" }}
                >
                  {bcryptHash || (
                    <span style={{ color: "var(--text-faint)" }}>
                      Klik Buat Hash Bcrypt untuk menghasilkan hash Blowfish dengan salt acak.
                    </span>
                  )}
                </div>

                {bcryptOutOfSync ? (
                  <p
                    className="m-0 text-[11.5px]"
                    style={{ color: "var(--status-warn)" }}
                  >
                    Teks input berubah. Klik Buat Hash Bcrypt untuk menghitung ulang dengan teks terbaru.
                  </p>
                ) : null}

                {bcryptTruncated ? (
                  <p
                    className="m-0 text-[11.5px]"
                    style={{ color: "var(--status-warn)" }}
                  >
                    Catatan: Bcrypt memproses maksimal 72 byte pertama dari kata sandi.
                  </p>
                ) : null}
              </div>
            )}

            {/* Inline Bcrypt Verifier */}
            <div
              className="pt-3.5 space-y-2.5"
              style={{ borderTop: "1px solid var(--border-color)" }}
            >
              <label
                htmlFor="bcrypt-verify-input"
                className="block text-[12px]"
                style={{ color: "var(--text-secondary)" }}
              >
                Verifikasi Hash Bcrypt terhadap Teks Input di Atas
              </label>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="bcrypt-verify-input"
                  type="text"
                  value={verifyInput}
                  onChange={(e) => {
                    setVerifyInput(e.target.value);
                    setVerifyResult({ state: "idle" });
                  }}
                  placeholder="Tempel hash $2a$, $2b$, atau $2y$ di sini..."
                  className="field-input py-2 text-[12.5px]"
                  spellCheck={false}
                  autoComplete="off"
                />
                <button
                  type="button"
                  disabled={verifyBusy || !verifyInput.trim()}
                  onClick={() => void handleVerifyBcrypt()}
                  className="btn shrink-0"
                >
                  <ShieldCheck size={14} strokeWidth={1.6} />
                  <span>{verifyBusy ? "Memeriksa..." : "Verifikasi"}</span>
                </button>
              </div>

              {verifyResult.state === "match" ? (
                <div
                  className="text-[12.5px]"
                  style={{ color: "var(--ascii-color)" }}
                >
                  Cocok: teks input sesuai dengan hash Bcrypt tersebut.
                </div>
              ) : verifyResult.state === "mismatch" ? (
                <div
                  className="text-[12.5px]"
                  style={{ color: "var(--status-err)" }}
                >
                  Tidak cocok: teks input tidak sesuai dengan hash Bcrypt tersebut.
                </div>
              ) : verifyResult.state === "error" ? (
                <div
                  className="text-[12.5px]"
                  style={{ color: "var(--status-err)" }}
                >
                  {verifyResult.message}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <ApiUsageSection
        endpoint="/api/v1/hash"
        methods={["POST"]}
        curlExample={curlExample}
        fetchExample={fetchExample}
        note="Parameter algorithm: md5, sha1, sha256, sha512, bcrypt (rounds 4 sampai 12 atau verifyHash), atau all."
      />
    </div>
  );
}
