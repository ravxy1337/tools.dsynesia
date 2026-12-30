"use client";

import { Check } from "lucide-react";

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel?: string;
}

export function Checkbox({ checked, onChange, ariaLabel }: CheckboxProps) {
  return (
    <span className="relative inline-flex items-center justify-center shrink-0">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-label={ariaLabel}
        className="sr-only peer"
      />
      <span
        aria-hidden="true"
        className="w-4 h-4 rounded-[4px] inline-flex items-center justify-center transition-colors peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-[var(--ascii-color)]"
        style={{
          backgroundColor: checked ? "var(--tag-bg)" : "var(--bg-body)",
          border: checked
            ? "1px solid var(--ascii-color)"
            : "1px solid var(--border-hover)",
          color: "var(--ascii-color)",
        }}
      >
        {checked ? <Check size={11} strokeWidth={2.2} /> : null}
      </span>
    </span>
  );
}

