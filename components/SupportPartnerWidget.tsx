"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { PARTNER_PROFILE } from "@/lib/partner";

function InstagramIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function SupportPartnerWidget() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  return (
    <div
      ref={containerRef}
      className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2"
    >
      {open ? (
        <div
          role="dialog"
          aria-label={`Tentang ${PARTNER_PROFILE.name}`}
          className="surface-card w-[290px] max-w-[calc(100vw-32px)] overflow-hidden"
        >
          <div
            className="flex items-center justify-between px-3.5 py-2"
            style={{
              backgroundColor: "var(--bg-sidebar)",
              borderBottom: "1px solid var(--border-color)",
            }}
          >
            <div className="flex items-center gap-2">
              <span
                className="inline-block w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: "var(--ascii-color)" }}
              />
              <span
                className="text-[11px] tracking-wide"
                style={{ color: "var(--text-faint)" }}
              >
                partner.profile
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 bg-transparent border-0 cursor-pointer flex items-center justify-center rounded-[4px] transition-colors hover:bg-[var(--bg-card-hover)]"
              style={{ color: "var(--text-faint)" }}
              aria-label="Tutup profil partner"
            >
              <X size={13} strokeWidth={1.7} />
            </button>
          </div>

          <div className="p-3.5 space-y-3">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <h3 className="text-[14.5px] font-semibold m-0 leading-snug">
                  {PARTNER_PROFILE.name}
                </h3>
                <span
                  className="tag-pill shrink-0"
                  style={{
                    color: "var(--ascii-color)",
                    borderColor: "var(--border-hover)",
                  }}
                >
                  {PARTNER_PROFILE.role}
                </span>
              </div>
              <p
                className="m-0 text-[12px] leading-[1.6]"
                style={{ color: "var(--text-secondary)" }}
              >
                {PARTNER_PROFILE.about}
              </p>
            </div>

            <div className="code-surface px-3 py-2 space-y-1 text-[11.5px]">
              <div className="flex items-center justify-between gap-2">
                <span style={{ color: "var(--text-faint)" }}>peran</span>
                <span style={{ color: "var(--text-primary)" }}>
                  {PARTNER_PROFILE.role}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span style={{ color: "var(--text-faint)" }}>status</span>
                <span style={{ color: "var(--ascii-color)" }}>
                  {PARTNER_PROFILE.status}
                </span>
              </div>
            </div>

            <a
              href={PARTNER_PROFILE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary w-full justify-between py-2 text-[12px]"
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <InstagramIcon />
                <span className="truncate">
                  @{PARTNER_PROFILE.instagramHandle}
                </span>
              </span>
              <span className="inline-flex items-center gap-1 shrink-0 text-[11px]">
                <span style={{ color: "var(--text-secondary)" }}>Ikuti</span>
                <ArrowUpRight size={13} strokeWidth={1.6} />
              </span>
            </a>
          </div>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={`Support System: ${PARTNER_PROFILE.name}`}
        className="partner-trigger"
      >
        <span
          className="inline-block w-1.5 h-1.5 rounded-full shrink-0"
          style={{ backgroundColor: "var(--ascii-color)" }}
        />
        <span style={{ color: "var(--text-faint)" }}>
          {PARTNER_PROFILE.shortTrigger}
        </span>
        <span style={{ color: "var(--border-hover)" }}>/</span>
        <span>{PARTNER_PROFILE.name}</span>
      </button>
    </div>
  );
}

