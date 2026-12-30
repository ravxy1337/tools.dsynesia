"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, RotateCcw } from "lucide-react";
import {
  evaluatePasswordStrength,
  generatePassword,
  type PasswordOptions,
} from "@/lib/password";
import { CopyButton } from "@/components/CopyButton";
import { Checkbox } from "@/components/Checkbox";
import { ApiUsageSection } from "@/components/ApiUsageSection";
import { ToolPageHeader } from "@/components/ToolPageHeader";

const DEFAULT_OPTIONS: PasswordOptions = {
  length: 20,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true,
};

export function PasswordGeneratorTool() {
  const [options, setOptions] = useState<PasswordOptions>(DEFAULT_OPTIONS);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const regenerate = useCallback((nextOptions: PasswordOptions) => {
    const res = generatePassword(nextOptions);
    if (res.ok) {
      setPassword(res.data.password);
      setError(null);
    } else {
      setPassword("");
      setError(res.error);
    }
  }, []);

  useEffect(() => {
    regenerate(options);
  }, [options, regenerate]);

  const strength = evaluatePasswordStrength(password);

  const strengthColor =
    strength.score === 1
      ? "var(--status-err)"
      : strength.score === 2
        ? "var(--status-warn)"
        : "var(--ascii-color)";

  const updateOption = <K extends keyof PasswordOptions>(
    key: K,
    value: PasswordOptions[K]
  ) => {
    setOptions((prev) => ({ ...prev, [key]: value }));
  };

  const handleClear = () => {
    setPassword("");
    setError(null);
  };

  const curlExample = `curl "https://tools.dsynesia.com/api/v1/password?length=20&uppercase=true&lowercase=true&numbers=true&symbols=true"`;

  const fetchExample = `const response = await fetch(
  "https://tools.dsynesia.com/api/v1/password?length=20&symbols=true"
)
const result = await response.json()
console.log(result.data.password)`;

  return (
    <div>
      <ToolPageHeader
        categoryLabel="Hashing & Security"
        title="Password Generator"
        description="Buat kata sandi acak menggunakan Web Crypto API dengan pengaturan panjang, kombinasi karakter, dan indikator kekuatan."
        apiEndpoint="/api/v1/password"
      />

      <div className="space-y-6">
        <div className="surface-card p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className="text-[12px]"
              style={{ color: "var(--text-faint)" }}
            >
              Kata Sandi Dihasilkan
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => regenerate(options)}
                className="btn btn-primary btn-sm"
              >
                <RefreshCw size={13} strokeWidth={1.6} />
                <span>Buat Ulang</span>
              </button>
              <CopyButton value={password} compact />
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

          <div
            className="code-surface px-4 py-3.5 text-[16px] break-all min-h-[54px] flex items-center select-all"
            style={{ color: "var(--text-primary)" }}
          >
            {password || (
              <span
                className="text-[13px]"
                style={{ color: "var(--text-faint)" }}
              >
                Tekan Buat Ulang untuk menghasilkan kata sandi baru.
              </span>
            )}
          </div>

          {password ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[12px]">
                <span style={{ color: "var(--text-secondary)" }}>
                  Kekuatan:{" "}
                  <strong style={{ color: strengthColor }}>
                    {strength.label}
                  </strong>
                </span>
                <span style={{ color: "var(--text-faint)" }}>
                  Entropi sekitar {strength.entropyBits} bit
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((segment) => (
                  <div
                    key={segment}
                    className="h-1.5 rounded-[2px]"
                    style={{
                      backgroundColor:
                        segment <= strength.score
                          ? strengthColor
                          : "var(--border-color)",
                    }}
                  />
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {error ? (
          <div
            className="surface-card px-4 py-3 text-[13px]"
            style={{
              borderColor: "var(--status-err)",
              color: "var(--status-err)",
            }}
          >
            {error}
          </div>
        ) : null}

        <div className="surface-card p-4 space-y-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="pw-length"
                className="text-[12.5px]"
                style={{ color: "var(--text-secondary)" }}
              >
                Panjang Karakter
              </label>
              <span className="tag-pill">{options.length} karakter</span>
            </div>
            <input
              id="pw-length"
              type="range"
              min={4}
              max={128}
              value={options.length}
              onChange={(e) => updateOption("length", Number(e.target.value))}
              className="w-full cursor-pointer"
            />
            <div
              className="flex justify-between text-[11px] mt-1"
              style={{ color: "var(--text-faint)" }}
            >
              <span>4</span>
              <span>32</span>
              <span>64</span>
              <span>128</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {[
              {
                key: "uppercase" as const,
                label: "Huruf Besar",
                sample: "A-Z",
              },
              {
                key: "lowercase" as const,
                label: "Huruf Kecil",
                sample: "a-z",
              },
              {
                key: "numbers" as const,
                label: "Angka",
                sample: "0-9",
              },
              {
                key: "symbols" as const,
                label: "Simbol",
                sample: "!@#$%^&*",
              },
            ].map((item) => {
              const active = options[item.key];
              return (
                <label
                  key={item.key}
                  className="code-surface px-3.5 py-2.5 flex items-center justify-between cursor-pointer select-none transition-colors hover:border-[var(--border-hover)]"
                  style={
                    active
                      ? { borderColor: "var(--border-hover)" }
                      : undefined
                  }
                >
                  <div className="flex items-center gap-2.5">
                    <Checkbox
                      checked={active}
                      onChange={(checked) => updateOption(item.key, checked)}
                      ariaLabel={item.label}
                    />
                    <span
                      className="text-[13px]"
                      style={{
                        color: active
                          ? "var(--text-primary)"
                          : "var(--text-secondary)",
                      }}
                    >
                      {item.label}
                    </span>
                  </div>
                  <span
                    className="text-[12px]"
                    style={{ color: "var(--text-faint)" }}
                  >
                    {item.sample}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      </div>

      <ApiUsageSection
        endpoint="/api/v1/password"
        methods={["GET"]}
        curlExample={curlExample}
        fetchExample={fetchExample}
      />
    </div>
  );
}

