const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder("utf-8", { fatal: true });

// Base64 (UTF-8 safe, works in browser and Node.js)
const BASE64_CHARS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

export function bytesToBase64(bytes: Uint8Array): string {
  let result = "";
  const len = bytes.length;
  for (let i = 0; i < len; i += 3) {
    const b0 = bytes[i];
    const b1 = i + 1 < len ? bytes[i + 1] : 0;
    const b2 = i + 2 < len ? bytes[i + 2] : 0;

    const triplet = (b0 << 16) | (b1 << 8) | b2;
    result += BASE64_CHARS[(triplet >> 18) & 0x3f];
    result += BASE64_CHARS[(triplet >> 12) & 0x3f];
    result += i + 1 < len ? BASE64_CHARS[(triplet >> 6) & 0x3f] : "=";
    result += i + 2 < len ? BASE64_CHARS[triplet & 0x3f] : "=";
  }
  return result;
}

export function base64ToBytes(input: string): Uint8Array | null {
  const cleaned = input.replace(/\s+/g, "");
  if (cleaned.length === 0) return new Uint8Array(0);
  if (cleaned.length % 4 !== 0) return null;
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(cleaned)) return null;

  const padding = cleaned.endsWith("==") ? 2 : cleaned.endsWith("=") ? 1 : 0;
  const byteLen = (cleaned.length / 4) * 3 - padding;
  const out = new Uint8Array(byteLen);

  let outIdx = 0;
  for (let i = 0; i < cleaned.length; i += 4) {
    const c0 = BASE64_CHARS.indexOf(cleaned[i]);
    const c1 = BASE64_CHARS.indexOf(cleaned[i + 1]);
    const c2 = cleaned[i + 2] === "=" ? 0 : BASE64_CHARS.indexOf(cleaned[i + 2]);
    const c3 = cleaned[i + 3] === "=" ? 0 : BASE64_CHARS.indexOf(cleaned[i + 3]);

    if (c0 < 0 || c1 < 0 || c2 < 0 || c3 < 0) return null;

    const triplet = (c0 << 18) | (c1 << 12) | (c2 << 6) | c3;
    if (outIdx < byteLen) out[outIdx++] = (triplet >> 16) & 0xff;
    if (outIdx < byteLen) out[outIdx++] = (triplet >> 8) & 0xff;
    if (outIdx < byteLen) out[outIdx++] = triplet & 0xff;
  }

  return out;
}

export function encodeBase64(input: string): string {
  return bytesToBase64(textEncoder.encode(input));
}

export function decodeBase64(
  input: string
): { ok: true; output: string } | { ok: false; error: string } {
  const bytes = base64ToBytes(input);
  if (bytes === null) {
    return {
      ok: false,
      error: "Format Base64 tidak valid. Periksa karakter dan panjang padding.",
    };
  }
  try {
    return { ok: true, output: textDecoder.decode(bytes) };
  } catch {
    return {
      ok: false,
      error: "Data Base64 bukan teks UTF-8 yang valid.",
    };
  }
}

export function base64UrlToString(input: string): string | null {
  const replaced = input.replace(/-/g, "+").replace(/_/g, "/");
  const pad = replaced.length % 4 === 0 ? "" : "=".repeat(4 - (replaced.length % 4));
  const bytes = base64ToBytes(replaced + pad);
  if (!bytes) return null;
  try {
    return textDecoder.decode(bytes);
  } catch {
    return null;
  }
}

// URL Encode / Decode
export type UrlMode = "component" | "uri";

export function encodeUrl(input: string, mode: UrlMode = "component"): string {
  return mode === "uri" ? encodeURI(input) : encodeURIComponent(input);
}

export function decodeUrl(
  input: string,
  mode: UrlMode = "component"
): { ok: true; output: string } | { ok: false; error: string } {
  try {
    const normalized = mode === "component" ? input.replace(/\+/g, " ") : input;
    const output = mode === "uri" ? decodeURI(normalized) : decodeURIComponent(normalized);
    return { ok: true, output };
  } catch {
    return {
      ok: false,
      error: "Urutan karakter persen pada URL tidak valid.",
    };
  }
}

// Hex, Binary, and Text Converter
export function textToHex(input: string): string {
  const bytes = textEncoder.encode(input);
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i++) {
    parts.push(bytes[i].toString(16).padStart(2, "0"));
  }
  return parts.join(" ");
}

export function hexToText(
  input: string
): { ok: true; output: string } | { ok: false; error: string } {
  const cleaned = input.replace(/0x/gi, "").replace(/[\s,:-]+/g, "");
  if (cleaned.length === 0) return { ok: true, output: "" };
  if (cleaned.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(cleaned)) {
    return {
      ok: false,
      error: "Input heksadesimal tidak valid. Gunakan pasangan karakter 0-9 dan A-F.",
    };
  }

  const bytes = new Uint8Array(cleaned.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(cleaned.slice(i * 2, i * 2 + 2), 16);
  }

  try {
    return { ok: true, output: textDecoder.decode(bytes) };
  } catch {
    return {
      ok: false,
      error: "Urutan byte heksadesimal bukan teks UTF-8 yang valid.",
    };
  }
}

export function textToBinary(input: string): string {
  const bytes = textEncoder.encode(input);
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i++) {
    parts.push(bytes[i].toString(2).padStart(8, "0"));
  }
  return parts.join(" ");
}

export function binaryToText(
  input: string
): { ok: true; output: string } | { ok: false; error: string } {
  const cleaned = input.replace(/[\s,_-]+/g, "");
  if (cleaned.length === 0) return { ok: true, output: "" };
  if (cleaned.length % 8 !== 0 || !/^[01]+$/.test(cleaned)) {
    return {
      ok: false,
      error: "Input biner tidak valid. Pastikan hanya berisi angka 0 dan 1 dengan kelipatan 8 bit.",
    };
  }

  const bytes = new Uint8Array(cleaned.length / 8);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(cleaned.slice(i * 8, i * 8 + 8), 2);
  }

  try {
    return { ok: true, output: textDecoder.decode(bytes) };
  } catch {
    return {
      ok: false,
      error: "Urutan bit bukan karakter UTF-8 yang valid.",
    };
  }
}

// HTML Entities Encode / Decode (pure TypeScript, no innerHTML)
const HTML_ENCODE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const HTML_NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00a0",
  copy: "\u00a9",
  reg: "\u00ae",
  trade: "\u2122",
  euro: "\u20ac",
  pound: "\u00a3",
  yen: "\u00a5",
  cent: "\u00a2",
  deg: "\u00b0",
  plusmn: "\u00b1",
  times: "\u00d7",
  divide: "\u00f7",
  laquo: "\u00ab",
  raquo: "\u00bb",
  hellip: "\u2026",
};

export function encodeHtmlEntities(
  input: string,
  encodeNonAscii = false
): string {
  let out = "";
  for (const ch of input) {
    if (HTML_ENCODE_MAP[ch]) {
      out += HTML_ENCODE_MAP[ch];
    } else if (encodeNonAscii) {
      const cp = ch.codePointAt(0);
      if (cp !== undefined && cp > 127) {
        out += `&#${cp};`;
      } else {
        out += ch;
      }
    } else {
      out += ch;
    }
  }
  return out;
}

export function decodeHtmlEntities(input: string): string {
  return input.replace(
    /&(#x[0-9a-fA-F]+|#[0-9]+|[a-zA-Z]+);/g,
    (match, body: string) => {
      if (body.startsWith("#x") || body.startsWith("#X")) {
        const cp = parseInt(body.slice(2), 16);
        if (Number.isFinite(cp) && cp >= 0 && cp <= 0x10ffff) {
          try {
            return String.fromCodePoint(cp);
          } catch {
            return match;
          }
        }
        return match;
      }
      if (body.startsWith("#")) {
        const cp = parseInt(body.slice(1), 10);
        if (Number.isFinite(cp) && cp >= 0 && cp <= 0x10ffff) {
          try {
            return String.fromCodePoint(cp);
          } catch {
            return match;
          }
        }
        return match;
      }
      const mapped = HTML_NAMED_ENTITIES[body.toLowerCase()];
      return mapped !== undefined ? mapped : match;
    }
  );
}

