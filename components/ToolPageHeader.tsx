import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface ToolPageHeaderProps {
  categoryLabel: string;
  title: string;
  description: string;
  apiEndpoint?: string;
}

export function ToolPageHeader({
  categoryLabel,
  title,
  description,
  apiEndpoint,
}: ToolPageHeaderProps) {
  return (
    <header
      className="pb-6 mb-7"
      style={{ borderBottom: "1px solid var(--border-color)" }}
    >
      <div
        className="flex flex-wrap items-center gap-1.5 text-[12px] mb-2.5"
        style={{ color: "var(--text-faint)" }}
      >
        <Link
          href="/"
          className="transition-colors hover:text-[var(--text-primary)]"
        >
          Tools
        </Link>
        <ChevronRight size={13} strokeWidth={1.6} />
        <span style={{ color: "var(--text-secondary)" }}>{categoryLabel}</span>
        {apiEndpoint ? (
          <span className="tag-pill ml-2">REST API</span>
        ) : null}
      </div>

      <h1 className="text-[22px] sm:text-[25px] font-semibold tracking-tight m-0 mb-2 leading-tight">
        {title}
      </h1>
      <p
        className="m-0 text-[13.5px] max-w-[700px]"
        style={{ color: "var(--text-secondary)" }}
      >
        {description}
      </p>
    </header>
  );
}

