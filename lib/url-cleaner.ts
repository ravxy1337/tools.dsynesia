export interface UrlListStats {
  totalLines: number;
  uniqueDomains: number;
}

function splitNonEmptyLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function parseLineUrl(line: string): {
  hasProtocol: boolean;
  protocol: string;
  url: URL;
} | null {
  const protoMatch = line.match(/^(https?):\/\//i);
  const hasProtocol = Boolean(protoMatch);
  const candidate = hasProtocol ? line : `https://${line}`;

  try {
    const url = new URL(candidate);
    if (!url.hostname) return null;
    return {
      hasProtocol,
      protocol: protoMatch ? protoMatch[1].toLowerCase() : "",
      url,
    };
  } catch {
    return null;
  }
}

export function getUrlListStats(raw: string): UrlListStats {
  const lines = splitNonEmptyLines(raw);
  const domains = new Set<string>();

  for (const line of lines) {
    const parsed = parseLineUrl(line);
    if (parsed) {
      domains.add(parsed.url.hostname.toLowerCase().replace(/^www\./, ""));
    }
  }

  return {
    totalLines: lines.length,
    uniqueDomains: domains.size,
  };
}

export function massAddProtocol(
  raw: string,
  protocol: "https" | "http"
): string {
  const lines = splitNonEmptyLines(raw);
  return lines
    .map((line) => {
      const withoutProto = line.replace(/^https?:\/\//i, "");
      return `${protocol}://${withoutProto}`;
    })
    .join("\n");
}

export function massRemoveProtocol(
  raw: string,
  alsoRemoveWww = false
): string {
  const lines = splitNonEmptyLines(raw);
  return lines
    .map((line) => {
      let cleaned = line.replace(/^https?:\/\//i, "");
      if (alsoRemoveWww) {
        cleaned = cleaned.replace(/^www\./i, "");
      }
      return cleaned;
    })
    .join("\n");
}

export function trimToRoot(raw: string): string {
  const lines = splitNonEmptyLines(raw);
  return lines
    .map((line) => {
      const parsed = parseLineUrl(line);
      if (!parsed) return line;
      return parsed.hasProtocol
        ? `${parsed.protocol}://${parsed.url.host}`
        : parsed.url.host;
    })
    .join("\n");
}

export function trimSubfolder(raw: string): string {
  const lines = splitNonEmptyLines(raw);
  return lines
    .map((line) => {
      const parsed = parseLineUrl(line);
      if (!parsed) return line;

      const base = parsed.hasProtocol
        ? `${parsed.protocol}://${parsed.url.host}`
        : parsed.url.host;

      const segments = parsed.url.pathname.split("/").filter(Boolean);
      if (segments.length <= 1) {
        return base;
      }

      segments.pop();
      return `${base}/${segments.join("/")}`;
    })
    .join("\n");
}

export function removeQueryAndHash(raw: string): string {
  const lines = splitNonEmptyLines(raw);
  return lines
    .map((line) => {
      const parsed = parseLineUrl(line);
      if (!parsed) return line.split(/[?#]/)[0];

      const base = parsed.hasProtocol
        ? `${parsed.protocol}://${parsed.url.host}`
        : parsed.url.host;
      const pathname = parsed.url.pathname === "/" ? "" : parsed.url.pathname;
      return `${base}${pathname}`;
    })
    .join("\n");
}

export function removeTrailingSlash(raw: string): string {
  const lines = splitNonEmptyLines(raw);
  return lines.map((line) => line.replace(/\/+$/, "")).join("\n");
}

export function removeDuplicateUrls(raw: string): string {
  const lines = splitNonEmptyLines(raw);
  const seen = new Set<string>();
  const result: string[] = [];

  for (const line of lines) {
    if (!seen.has(line)) {
      seen.add(line);
      result.push(line);
    }
  }

  return result.join("\n");
}

export function removeDuplicateDomains(raw: string): string {
  const lines = splitNonEmptyLines(raw);
  const seen = new Set<string>();
  const result: string[] = [];

  for (const line of lines) {
    const parsed = parseLineUrl(line);
    const key = parsed
      ? parsed.url.hostname.toLowerCase().replace(/^www\./, "")
      : line.toLowerCase();

    if (!seen.has(key)) {
      seen.add(key);
      result.push(line);
    }
  }

  return result.join("\n");
}

export function sortUrlLines(raw: string): string {
  const lines = splitNonEmptyLines(raw);
  return [...lines].sort((a, b) => a.localeCompare(b)).join("\n");
}

