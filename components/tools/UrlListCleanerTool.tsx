"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Trash2, Undo2 } from "lucide-react";
import {
  getUrlListStats,
  massAddProtocol,
  massRemoveProtocol,
  removeDuplicateDomains,
  removeDuplicateUrls,
  removeQueryAndHash,
  removeTrailingSlash,
  sortUrlLines,
  trimSubfolder,
  trimToRoot,
} from "@/lib/url-cleaner";
import { CopyButton } from "@/components/CopyButton";
import { ToolPageHeader } from "@/components/ToolPageHeader";

const SAMPLE_LIST = [
  "https://www.dsynesia.com/blog/networking/subnet?ref=home",
  "http://tools.dsynesia.com/tools/hash-generator/",
  "api.dsynesia.com/v1/subnet/ipv4",
  "https://www.dsynesia.com/blog/security/jwt#top",
  "sub.example.com/admin/panel/login.php?next=/",
  "http://tools.dsynesia.com/tools/hash-generator/",
  "example.com/docs/api/v1",
].join("\n");

export function UrlListCleanerTool() {
  const [text, setText] = useState("");
  const [snapshot, setSnapshot] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [lastAction, setLastAction] = useState<string | null>(null);

  const stats = useMemo(() => getUrlListStats(text), [text]);

  const handleManualChange = (next: string) => {
    setText(next);
    setSnapshot(next);
    setHistory([]);
    setLastAction(null);
  };

  const applyTransform = (label: string, fn: (input: string) => string) => {
    if (!text.trim()) return;
    const beforeCount = getUrlListStats(text).totalLines;
    const next = fn(text);
    const afterCount = getUrlListStats(next).totalLines;

    if (next !== text) {
      setHistory((prev) => [...prev.slice(-19), text]);
      setText(next);
    }

    const diffText =
      beforeCount !== afterCount
        ? `${label}: ${beforeCount} -> ${afterCount} baris`
        : `${label} diterapkan (${afterCount} baris)`;
    setLastAction(diffText);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setText(previous);
    setLastAction("Perubahan terakhir dibatalkan");
  };

  const handleReset = () => {
    setText(snapshot);
    setHistory([]);
    setLastAction("Dikembalikan ke daftar awal");
  };

  const handleClear = () => {
    setText("");
    setSnapshot("");
    setHistory([]);
    setLastAction(null);
  };

  const handleLoadSample = () => {
    setText(SAMPLE_LIST);
    setSnapshot(SAMPLE_LIST);
    setHistory([]);
    setLastAction(null);
  };

  const hasContent = text.trim().length > 0;

  return (
    <div>
      <ToolPageHeader
        categoryLabel="Networking"
        title="URL List Cleaner"
        description="Bersihkan, tambahkan protokol http/https, potong path, dan hapus duplikat daftar URL atau domain secara massal."
      />

      <div className="space-y-4">
        {/* Top bar: stats & quick actions */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="tag-pill">{stats.totalLines} baris</span>
            <span className="tag-pill">{stats.uniqueDomains} domain unik</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleLoadSample}
              className="btn btn-sm"
            >
              Contoh
            </button>
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0}
              className="btn btn-sm"
            >
              <Undo2 size={13} strokeWidth={1.6} />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              disabled={text === snapshot}
              className="btn btn-sm"
            >
              <RotateCcw size={13} strokeWidth={1.6} />
              <span>Reset</span>
            </button>
            <CopyButton value={text} label="Salin" compact />
            <button
              type="button"
              onClick={handleClear}
              disabled={!hasContent}
              className="btn btn-sm"
            >
              <Trash2 size={13} strokeWidth={1.6} />
              <span>Bersihkan</span>
            </button>
          </div>
        </div>

        {/* Main textarea */}
        <textarea
          aria-label="Daftar URL atau domain"
          rows={12}
          value={text}
          onChange={(e) => handleManualChange(e.target.value)}
          placeholder="Tempel daftar URL atau domain (satu per baris)..."
          className="field-input resize-y whitespace-pre overflow-x-auto text-[12.5px]"
          spellCheck={false}
        />

        {lastAction ? (
          <div
            className="text-[12px]"
            style={{ color: "var(--ascii-color)" }}
          >
            {lastAction}
          </div>
        ) : null}

        {/* Grouped transform controls */}
        <div className="surface-card p-4 space-y-4">
          <div className="space-y-2">
            <div
              className="text-[11px] uppercase tracking-[0.08em]"
              style={{ color: "var(--text-faint)" }}
            >
              Protokol & Awalan
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!hasContent}
                onClick={() =>
                  applyTransform("Tambah https://", (s) =>
                    massAddProtocol(s, "https")
                  )
                }
                className="btn btn-primary"
              >
                + https://
              </button>
              <button
                type="button"
                disabled={!hasContent}
                onClick={() =>
                  applyTransform("Tambah http://", (s) =>
                    massAddProtocol(s, "http")
                  )
                }
                className="btn"
              >
                + http://
              </button>
              <button
                type="button"
                disabled={!hasContent}
                onClick={() =>
                  applyTransform("Hapus http/s", (s) =>
                    massRemoveProtocol(s, false)
                  )
                }
                className="btn"
              >
                Hapus http/s
              </button>
              <button
                type="button"
                disabled={!hasContent}
                onClick={() =>
                  applyTransform("Hapus http/s, www", (s) =>
                    massRemoveProtocol(s, true)
                  )
                }
                className="btn"
              >
                Hapus http/s, www
              </button>
            </div>
          </div>

          <div
            className="pt-3.5 space-y-2"
            style={{ borderTop: "1px solid var(--border-color)" }}
          >
            <div
              className="text-[11px] uppercase tracking-[0.08em]"
              style={{ color: "var(--text-faint)" }}
            >
              Potong Path & Bersihkan
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!hasContent}
                onClick={() => applyTransform("Trim Root", trimToRoot)}
                className="btn"
              >
                Trim Root
              </button>
              <button
                type="button"
                disabled={!hasContent}
                onClick={() => applyTransform("Trim Subfolder", trimSubfolder)}
                className="btn"
              >
                Trim Subfolder
              </button>
              <button
                type="button"
                disabled={!hasContent}
                onClick={() =>
                  applyTransform("Hapus Query", removeQueryAndHash)
                }
                className="btn"
              >
                Hapus Query
              </button>
              <button
                type="button"
                disabled={!hasContent}
                onClick={() =>
                  applyTransform("Hapus Trailing /", removeTrailingSlash)
                }
                className="btn"
              >
                Hapus Trailing /
              </button>
            </div>
          </div>

          <div
            className="pt-3.5 space-y-2"
            style={{ borderTop: "1px solid var(--border-color)" }}
          >
            <div
              className="text-[11px] uppercase tracking-[0.08em]"
              style={{ color: "var(--text-faint)" }}
            >
              Deduplikasi & Urutkan
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!hasContent}
                onClick={() =>
                  applyTransform("Hapus Duplikat Domain", removeDuplicateDomains)
                }
                className="btn"
              >
                Hapus Duplikat Domain
              </button>
              <button
                type="button"
                disabled={!hasContent}
                onClick={() =>
                  applyTransform("Hapus Duplikat URL", removeDuplicateUrls)
                }
                className="btn"
              >
                Hapus Duplikat URL
              </button>
              <button
                type="button"
                disabled={!hasContent}
                onClick={() => applyTransform("Urutkan A-Z", sortUrlLines)}
                className="btn"
              >
                Urutkan A-Z
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

