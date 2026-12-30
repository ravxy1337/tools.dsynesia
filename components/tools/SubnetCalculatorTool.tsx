"use client";

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { calculateSubnet } from "@/lib/subnet";
import { CopyButton } from "@/components/CopyButton";
import { ApiUsageSection } from "@/components/ApiUsageSection";
import { ToolPageHeader } from "@/components/ToolPageHeader";

const PRESETS = [
  "192.168.1.10/24",
  "10.0.0.1/8",
  "172.16.45.12/20",
  "203.0.113.5/28",
  "198.51.100.2/30",
];

export function SubnetCalculatorTool() {
  const [input, setInput] = useState("192.168.1.10/24");

  const result = useMemo(() => calculateSubnet(input), [input]);

  const summaryText = useMemo(() => {
    if (!result.ok) return "";
    const d = result.data;
    return [
      `Input: ${d.input}`,
      `Network Address: ${d.networkAddress}`,
      `Broadcast Address: ${d.broadcastAddress}`,
      `Usable Host Range: ${d.usableHostRange}`,
      `Total Host: ${d.totalHosts.toLocaleString("id-ID")}`,
      `Usable Host: ${d.usableHosts.toLocaleString("id-ID")}`,
      `Subnet Mask: ${d.subnetMask}`,
      `Wildcard Mask: ${d.wildcardMask}`,
      `IP Class: ${d.ipClass}`,
      `Tipe IP: ${d.ipType}`,
    ].join("\n");
  }, [result]);

  const curlExample = `curl "https://tools.dsynesia.com/api/v1/subnet?ip=192.168.1.10/24"`;

  const fetchExample = `const response = await fetch("https://tools.dsynesia.com/api/v1/subnet", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ input: "192.168.1.10/24" })
})
const result = await response.json()
console.log(result.data)`;

  return (
    <div>
      <ToolPageHeader
        categoryLabel="Networking"
        title="Kalkulator Subnet IPv4"
        description="Hitung alamat jaringan, broadcast, rentang host aktif, subnet mask, wildcard mask, kelas IP, dan representasi biner dari notasi IPv4 CIDR."
        apiEndpoint="/api/v1/subnet"
      />

      <div className="space-y-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <label
              htmlFor="subnet-input"
              className="text-[12.5px]"
              style={{ color: "var(--text-secondary)" }}
            >
              Alamat IPv4 dan CIDR
            </label>
            <div className="flex items-center gap-2">
              <CopyButton
                value={summaryText}
                label="Salin Ringkasan"
                compact
              />
              <button
                type="button"
                onClick={() => setInput("")}
                className="btn btn-sm"
              >
                <RotateCcw size={13} strokeWidth={1.6} />
                <span>Bersihkan</span>
              </button>
            </div>
          </div>

          <input
            id="subnet-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Contoh: 192.168.1.10/24"
            className="field-input text-[14.5px]"
            spellCheck={false}
            autoComplete="off"
          />

          <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
            <span
              className="text-[11.5px] mr-1"
              style={{ color: "var(--text-faint)" }}
            >
              Contoh:
            </span>
            {PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setInput(preset)}
                className="tag-pill cursor-pointer transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
              >
                {preset}
              </button>
            ))}
          </div>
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
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: "Network Address", value: result.data.networkAddress },
                {
                  label: "Broadcast Address",
                  value: result.data.broadcastAddress,
                },
                {
                  label: "Usable Host Range",
                  value: result.data.usableHostRange,
                },
                {
                  label: "Total Host",
                  value: result.data.totalHosts.toLocaleString("id-ID"),
                },
                {
                  label: "Usable Host",
                  value: result.data.usableHosts.toLocaleString("id-ID"),
                },
                {
                  label: "Subnet Mask",
                  value: `${result.data.subnetMask} (/${result.data.cidr})`,
                  copyValue: result.data.subnetMask,
                },
                { label: "Wildcard Mask", value: result.data.wildcardMask },
                {
                  label: "IP Class",
                  value: `${result.data.ipClass}, ${result.data.ipType}`,
                  copyValue: result.data.ipClass,
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="surface-card px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div
                      className="text-[11.5px] mb-0.5"
                      style={{ color: "var(--text-faint)" }}
                    >
                      {row.label}
                    </div>
                    <div className="text-[13.5px] break-all">{row.value}</div>
                  </div>
                  <CopyButton
                    value={row.copyValue ?? row.value}
                    compact
                  />
                </div>
              ))}
            </div>

            <div className="surface-card overflow-hidden">
              <div
                className="px-4 py-2.5 text-[12px]"
                style={{
                  borderBottom: "1px solid var(--border-color)",
                  color: "var(--text-secondary)",
                }}
              >
                Representasi Biner 32-Bit
              </div>
              <div className="divide-y divide-[var(--border-color)]">
                {[
                  {
                    label: "IP Address",
                    decimal: result.data.ipAddress,
                    binary: result.data.binary.ipAddress,
                  },
                  {
                    label: "Subnet Mask",
                    decimal: result.data.subnetMask,
                    binary: result.data.binary.subnetMask,
                  },
                  {
                    label: "Wildcard Mask",
                    decimal: result.data.wildcardMask,
                    binary: result.data.binary.wildcardMask,
                  },
                  {
                    label: "Network",
                    decimal: result.data.networkAddress,
                    binary: result.data.binary.networkAddress,
                  },
                  {
                    label: "Broadcast",
                    decimal: result.data.broadcastAddress,
                    binary: result.data.binary.broadcastAddress,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5"
                  >
                    <div className="flex items-center gap-3 min-w-[190px]">
                      <span
                        className="text-[12px] w-[105px] shrink-0"
                        style={{ color: "var(--text-faint)" }}
                      >
                        {item.label}
                      </span>
                      <span
                        className="text-[12.5px]"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        {item.decimal}
                      </span>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-3 overflow-x-auto">
                      <code
                        className="text-[12.5px] whitespace-nowrap"
                        style={{ color: "var(--ascii-color)" }}
                      >
                        {item.binary}
                      </code>
                      <CopyButton value={item.binary} compact />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      <ApiUsageSection
        endpoint="/api/v1/subnet"
        methods={["GET", "POST"]}
        curlExample={curlExample}
        fetchExample={fetchExample}
      />
    </div>
  );
}

