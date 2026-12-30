"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CopyButtonProps {
  value: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
  compact?: boolean;
}

export function CopyButton({
  value,
  label = "Salin",
  copiedLabel = "Tersalin",
  className = "",
  compact = false,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = value;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      } catch {
        // Gagal menyalin
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={!value}
      className={`btn ${compact ? "btn-sm" : ""} ${className}`}
      style={
        copied
          ? {
              borderColor: "var(--ascii-color)",
              color: "var(--ascii-color)",
            }
          : undefined
      }
      aria-label={copied ? copiedLabel : label}
    >
      {copied ? (
        <Check size={14} strokeWidth={1.7} />
      ) : (
        <Copy size={14} strokeWidth={1.6} />
      )}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}

