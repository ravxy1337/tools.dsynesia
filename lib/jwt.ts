import { base64UrlToString } from "./encoding";

export interface JwtClaimTime {
  key: "iat" | "nbf" | "exp";
  label: string;
  unix: number;
  wib: string;
  utc: string;
}

export interface DecodedJwt {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  headerPretty: string;
  payloadPretty: string;
  signature: string;
  algorithm: string;
  isExpired: boolean | null;
  timeClaims: JwtClaimTime[];
}

function formatDateInZone(unixSeconds: number, timeZone: string): string {
  const date = new Date(unixSeconds * 1000);
  if (Number.isNaN(date.getTime())) return "Tidak valid";
  return new Intl.DateTimeFormat("id-ID", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
}

export function decodeJwt(
  rawToken: string
): { ok: true; data: DecodedJwt } | { ok: false; error: string } {
  const token = rawToken.trim().replace(/^Bearer\s+/i, "");
  if (!token) {
    return { ok: false, error: "Tempelkan token JWT untuk melihat isi Header dan Payload." };
  }

  const parts = token.split(".");
  if (parts.length !== 3) {
    return {
      ok: false,
      error: "Format JWT harus terdiri dari tiga bagian yang dipisahkan titik (Header.Payload.Signature).",
    };
  }

  const [rawHeader, rawPayload, signature] = parts;
  const headerText = base64UrlToString(rawHeader);
  if (!headerText) {
    return { ok: false, error: "Bagian Header tidak bisa didecode dari Base64URL." };
  }

  const payloadText = base64UrlToString(rawPayload);
  if (!payloadText) {
    return { ok: false, error: "Bagian Payload tidak bisa didecode dari Base64URL." };
  }

  let header: unknown;
  let payload: unknown;

  try {
    header = JSON.parse(headerText);
  } catch {
    return { ok: false, error: "Header JWT bukan objek JSON yang valid." };
  }

  try {
    payload = JSON.parse(payloadText);
  } catch {
    return { ok: false, error: "Payload JWT bukan objek JSON yang valid." };
  }

  if (typeof header !== "object" || header === null || Array.isArray(header)) {
    return { ok: false, error: "Header JWT harus berupa objek JSON." };
  }

  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    return { ok: false, error: "Payload JWT harus berupa objek JSON." };
  }

  const headerObj = header as Record<string, unknown>;
  const payloadObj = payload as Record<string, unknown>;
  const algorithm =
    typeof headerObj.alg === "string" ? headerObj.alg : "Tidak diketahui";

  const timeClaims: JwtClaimTime[] = [];
  const claimLabels: Array<{ key: "iat" | "nbf" | "exp"; label: string }> = [
    { key: "iat", label: "Diterbitkan (iat)" },
    { key: "nbf", label: "Berlaku mulai (nbf)" },
    { key: "exp", label: "Kedaluwarsa (exp)" },
  ];

  let isExpired: boolean | null = null;
  const nowSec = Math.floor(Date.now() / 1000);

  for (const item of claimLabels) {
    const val = payloadObj[item.key];
    if (typeof val === "number" && Number.isFinite(val)) {
      timeClaims.push({
        key: item.key,
        label: item.label,
        unix: val,
        wib: `${formatDateInZone(val, "Asia/Jakarta")} WIB`,
        utc: `${formatDateInZone(val, "UTC")} UTC`,
      });
      if (item.key === "exp") {
        isExpired = val < nowSec;
      }
    }
  }

  return {
    ok: true,
    data: {
      header: headerObj,
      payload: payloadObj,
      headerPretty: JSON.stringify(headerObj, null, 2),
      payloadPretty: JSON.stringify(payloadObj, null, 2),
      signature,
      algorithm,
      isExpired,
      timeClaims,
    },
  };
}

