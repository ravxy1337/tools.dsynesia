"use client";

import { useEffect, useMemo, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import {
  dateStringToEpoch,
  epochToDate,
  formatInputDateInZone,
} from "@/lib/timestamp";
import { CopyButton } from "@/components/CopyButton";
import { ToolPageHeader } from "@/components/ToolPageHeader";

export function TimestampTool() {
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);

  const [epochInput, setEpochInput] = useState("1704067200");
  const [unitMode, setUnitMode] = useState<"auto" | "seconds" | "milliseconds">(
    "auto"
  );

  const [dateInput, setDateInput] = useState("2026-01-01 07:00:00");
  const [dateZone, setDateZone] = useState<"WIB" | "UTC">("WIB");

  useEffect(() => {
    const initial = Date.now();
    setNowMs(initial);
    setEpochInput(String(Math.floor(initial / 1000)));
    setDateInput(formatInputDateInZone(new Date(initial), "WIB"));
  }, []);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(id);
  }, [paused]);

  const epochResult = useMemo(
    () => epochToDate(epochInput, unitMode),
    [epochInput, unitMode]
  );

  const dateResult = useMemo(
    () => dateStringToEpoch(dateInput, dateZone),
    [dateInput, dateZone]
  );

  const nowSeconds = nowMs !== null ? Math.floor(nowMs / 1000) : null;

  const useCurrentTime = () => {
    const current = Date.now();
    setNowMs(current);
    setEpochInput(String(Math.floor(current / 1000)));
    setDateInput(formatInputDateInZone(new Date(current), dateZone));
  };

  return (
    <div>
      <ToolPageHeader
        categoryLabel="Developer Utility"
        title="Unix Timestamp Converter"
        description="Konversi nilai Unix Epoch ke tanggal lokal WIB (UTC+7) dan UTC serta ubah tanggal ke nilai Epoch secara instan."
      />

      <div className="space-y-8">
        {/* Live Epoch Banner */}
        <section className="surface-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2">
              <span
                className="text-[12px] uppercase tracking-wider"
                style={{ color: "var(--text-faint)" }}
              >
                Unix Epoch Saat Ini
              </span>
              <span className="tag-pill">{paused ? "Dijeda" : "Berjalan"}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={useCurrentTime}
                className="btn btn-sm"
              >
                Pakai Waktu Sekarang
              </button>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="btn btn-sm"
              >
                {paused ? (
                  <>
                    <Play size={13} strokeWidth={1.6} />
                    <span>Lanjut</span>
                  </>
                ) : (
                  <>
                    <Pause size={13} strokeWidth={1.6} />
                    <span>Jeda</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="code-surface px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div>
                <div
                  className="text-[11px]"
                  style={{ color: "var(--text-faint)" }}
                >
                  Detik (Seconds)
                </div>
                <div
                  className="text-[16px]"
                  style={{ color: "var(--ascii-color)" }}
                >
                  {nowSeconds !== null ? nowSeconds : "..."}
                </div>
              </div>
              <CopyButton
                value={nowSeconds !== null ? String(nowSeconds) : ""}
                compact
              />
            </div>

            <div className="code-surface px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div>
                <div
                  className="text-[11px]"
                  style={{ color: "var(--text-faint)" }}
                >
                  Milidetik (Milliseconds)
                </div>
                <div className="text-[16px]">
                  {nowMs !== null ? nowMs : "..."}
                </div>
              </div>
              <CopyButton value={nowMs !== null ? String(nowMs) : ""} compact />
            </div>
          </div>
        </section>

        {/* Section 1: Epoch to Date */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold tracking-tight m-0">
              Epoch ke Tanggal
            </h2>
            <div className="flex items-center gap-2">
              <select
                aria-label="Satuan timestamp"
                value={unitMode}
                onChange={(e) =>
                  setUnitMode(
                    e.target.value as "auto" | "seconds" | "milliseconds"
                  )
                }
                className="field-select py-1 text-[12px]"
              >
                <option value="auto">Deteksi Otomatis</option>
                <option value="seconds">Detik</option>
                <option value="milliseconds">Milidetik</option>
              </select>
              <button
                type="button"
                onClick={() => setEpochInput("")}
                className="btn btn-sm"
              >
                <RotateCcw size={13} strokeWidth={1.6} />
                <span>Bersihkan</span>
              </button>
            </div>
          </div>

          <input
            type="text"
            value={epochInput}
            onChange={(e) => setEpochInput(e.target.value)}
            placeholder="Contoh: 1704067200 atau 1704067200000"
            className="field-input"
            spellCheck={false}
          />

          {!epochResult.ok ? (
            <div
              className="surface-card px-4 py-3 text-[13px]"
              style={{
                borderColor: epochInput.trim()
                  ? "var(--status-err)"
                  : "var(--border-color)",
                color: epochInput.trim()
                  ? "var(--status-err)"
                  : "var(--text-secondary)",
              }}
            >
              {epochResult.error}
            </div>
          ) : (
            <div className="surface-card divide-y divide-[var(--border-color)]">
              {[
                { label: "Waktu Lokal (WIB)", value: epochResult.data.wibFormatted },
                { label: "Waktu UTC", value: epochResult.data.utcFormatted },
                { label: "ISO 8601", value: epochResult.data.isoUtc },
                {
                  label: "Selisih Waktu",
                  value: `${epochResult.data.relative} (Satuan terdeteksi: ${epochResult.data.detectedUnit})`,
                  copyValue: epochResult.data.relative,
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div
                      className="text-[11.5px]"
                      style={{ color: "var(--text-faint)" }}
                    >
                      {row.label}
                    </div>
                    <div className="text-[13px] break-all">{row.value}</div>
                  </div>
                  <CopyButton value={row.copyValue ?? row.value} compact />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Section 2: Date to Epoch */}
        <section
          className="space-y-4 pt-6"
          style={{ borderTop: "1px solid var(--border-color)" }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold tracking-tight m-0">
              Tanggal ke Epoch
            </h2>
            <div className="flex items-center gap-2">
              <div
                className="inline-flex items-center gap-1 p-0.5 rounded-[6px]"
                style={{
                  backgroundColor: "var(--bg-code)",
                  border: "1px solid var(--border-color)",
                }}
              >
                <button
                  type="button"
                  onClick={() => setDateZone("WIB")}
                  className={`tab-btn py-1 px-2.5 text-[12px] ${
                    dateZone === "WIB" ? "tab-btn--active" : ""
                  }`}
                >
                  WIB (UTC+7)
                </button>
                <button
                  type="button"
                  onClick={() => setDateZone("UTC")}
                  className={`tab-btn py-1 px-2.5 text-[12px] ${
                    dateZone === "UTC" ? "tab-btn--active" : ""
                  }`}
                >
                  UTC
                </button>
              </div>
              <button
                type="button"
                onClick={() => setDateInput("")}
                className="btn btn-sm"
              >
                <RotateCcw size={13} strokeWidth={1.6} />
                <span>Bersihkan</span>
              </button>
            </div>
          </div>

          <input
            type="text"
            value={dateInput}
            onChange={(e) => setDateInput(e.target.value)}
            placeholder="YYYY-MM-DD HH:mm:ss (contoh: 2026-12-30 08:00:00)"
            className="field-input"
            spellCheck={false}
          />

          {!dateResult.ok ? (
            <div
              className="surface-card px-4 py-3 text-[13px]"
              style={{
                borderColor: dateInput.trim()
                  ? "var(--status-err)"
                  : "var(--border-color)",
                color: dateInput.trim()
                  ? "var(--status-err)"
                  : "var(--text-secondary)",
              }}
            >
              {dateResult.error}
            </div>
          ) : (
            <div className="surface-card divide-y divide-[var(--border-color)]">
              {[
                {
                  label: "Unix Timestamp (Detik)",
                  value: String(dateResult.data.unixSeconds),
                },
                {
                  label: "Unix Timestamp (Milidetik)",
                  value: String(dateResult.data.unixMilliseconds),
                },
                { label: "ISO 8601 (UTC)", value: dateResult.data.isoUtc },
                { label: "Waktu WIB", value: dateResult.data.wibFormatted },
                { label: "Waktu UTC", value: dateResult.data.utcFormatted },
              ].map((row) => (
                <div
                  key={row.label}
                  className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div
                      className="text-[11.5px]"
                      style={{ color: "var(--text-faint)" }}
                    >
                      {row.label}
                    </div>
                    <div className="text-[13px] break-all">{row.value}</div>
                  </div>
                  <CopyButton value={row.value} compact />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

