export interface JsonValidationResult {
  ok: boolean;
  output?: string;
  error?: string;
  line?: number;
  column?: number;
  stats?: {
    type: string;
    keys: number;
    bytes: number;
  };
}

function getLineColFromPosition(source: string, position: number): {
  line: number;
  column: number;
} {
  let line = 1;
  let column = 1;
  const limit = Math.min(position, source.length);
  for (let i = 0; i < limit; i++) {
    if (source[i] === "\n") {
      line++;
      column = 1;
    } else {
      column++;
    }
  }
  return { line, column };
}

function describeJsonValue(value: unknown): { type: string; keys: number } {
  if (value === null) return { type: "null", keys: 0 };
  if (Array.isArray(value)) return { type: "Array", keys: value.length };
  if (typeof value === "object") {
    return { type: "Object", keys: Object.keys(value).length };
  }
  return { type: typeof value, keys: 0 };
}

function parseJsonError(source: string, err: unknown): JsonValidationResult {
  const rawMessage = err instanceof Error ? err.message : "Sintaks JSON tidak valid.";
  const posMatch = rawMessage.match(/position\s+(\d+)/i);
  const lineColMatch = rawMessage.match(/line\s+(\d+)\s+column\s+(\d+)/i);

  let line: number | undefined;
  let column: number | undefined;

  if (lineColMatch) {
    line = Number(lineColMatch[1]);
    column = Number(lineColMatch[2]);
  } else if (posMatch) {
    const pos = Number(posMatch[1]);
    const loc = getLineColFromPosition(source, pos);
    line = loc.line;
    column = loc.column;
  }

  const cleanDetail = rawMessage.replace(/;/g, ",");
  const locationText =
    line !== undefined && column !== undefined
      ? ` pada baris ${line}, kolom ${column}`
      : "";

  return {
    ok: false,
    error: `JSON tidak valid${locationText}. Detail: ${cleanDetail}`,
    line,
    column,
  };
}

export function formatJson(
  input: string,
  indent: 2 | 4 | "\t" = 2
): JsonValidationResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: false, error: "Masukkan teks JSON terlebih dahulu." };
  }

  try {
    const parsed: unknown = JSON.parse(trimmed);
    const output = JSON.stringify(parsed, null, indent);
    const desc = describeJsonValue(parsed);
    const bytes = new TextEncoder().encode(output).length;
    return {
      ok: true,
      output,
      stats: { ...desc, bytes },
    };
  } catch (err) {
    return parseJsonError(trimmed, err);
  }
}

export function minifyJson(input: string): JsonValidationResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: false, error: "Masukkan teks JSON terlebih dahulu." };
  }

  try {
    const parsed: unknown = JSON.parse(trimmed);
    const output = JSON.stringify(parsed);
    const desc = describeJsonValue(parsed);
    const bytes = new TextEncoder().encode(output).length;
    return {
      ok: true,
      output,
      stats: { ...desc, bytes },
    };
  } catch (err) {
    return parseJsonError(trimmed, err);
  }
}

