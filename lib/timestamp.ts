export interface TimestampConversion {
  unixSeconds: number;
  unixMilliseconds: number;
  detectedUnit: "detik" | "milidetik";
  isoUtc: string;
  wibFormatted: string;
  utcFormatted: string;
  relative: string;
}

function formatInTimezone(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("id-ID", {
    timeZone,
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
  return parts;
}

function formatRelative(targetMs: number, nowMs: number): string {
  const diffSec = Math.round((targetMs - nowMs) / 1000);
  const abs = Math.abs(diffSec);
  const future = diffSec > 0;

  if (abs < 5) return "Baru saja";

  let value: number;
  let unit: string;

  if (abs < 60) {
    value = abs;
    unit = "detik";
  } else if (abs < 3600) {
    value = Math.floor(abs / 60);
    unit = "menit";
  } else if (abs < 86400) {
    value = Math.floor(abs / 3600);
    unit = "jam";
  } else if (abs < 2592000) {
    value = Math.floor(abs / 86400);
    unit = "hari";
  } else if (abs < 31536000) {
    value = Math.floor(abs / 2592000);
    unit = "bulan";
  } else {
    value = Math.floor(abs / 31536000);
    unit = "tahun";
  }

  return future ? `${value} ${unit} dari sekarang` : `${value} ${unit} yang lalu`;
}

export function epochToDate(
  raw: string,
  unitMode: "auto" | "seconds" | "milliseconds" = "auto"
): { ok: true; data: TimestampConversion } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: "Masukkan angka Unix timestamp terlebih dahulu." };
  }

  if (!/^-?\d+$/.test(trimmed)) {
    return {
      ok: false,
      error: "Unix timestamp harus berupa bilangan bulat dalam detik atau milidetik.",
    };
  }

  const num = Number(trimmed);
  if (!Number.isSafeInteger(num)) {
    return { ok: false, error: "Nilai timestamp di luar batas bilangan aman." };
  }

  let ms: number;
  let detectedUnit: "detik" | "milidetik";

  if (unitMode === "seconds") {
    ms = num * 1000;
    detectedUnit = "detik";
  } else if (unitMode === "milliseconds") {
    ms = num;
    detectedUnit = "milidetik";
  } else {
    if (Math.abs(num) >= 1e11) {
      ms = num;
      detectedUnit = "milidetik";
    } else {
      ms = num * 1000;
      detectedUnit = "detik";
    }
  }

  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) {
    return { ok: false, error: "Nilai timestamp tidak membentuk tanggal yang valid." };
  }

  return {
    ok: true,
    data: {
      unixSeconds: Math.floor(ms / 1000),
      unixMilliseconds: ms,
      detectedUnit,
      isoUtc: date.toISOString(),
      wibFormatted: `${formatInTimezone(date, "Asia/Jakarta")} WIB`,
      utcFormatted: `${formatInTimezone(date, "UTC")} UTC`,
      relative: formatRelative(ms, Date.now()),
    },
  };
}

export function dateStringToEpoch(
  dateInput: string,
  zone: "WIB" | "UTC"
): { ok: true; data: TimestampConversion } | { ok: false; error: string } {
  const trimmed = dateInput.trim();
  if (!trimmed) {
    return { ok: false, error: "Masukkan tanggal dengan format YYYY-MM-DD HH:mm:ss." };
  }

  let parsedDate: Date;

  // Match YYYY-MM-DD or YYYY-MM-DD HH:mm or YYYY-MM-DD HH:mm:ss or YYYY-MM-DDTHH:mm(:ss)
  const localPattern =
    /^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2})(?::(\d{2}))?)?$/;
  const match = trimmed.match(localPattern);

  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const hour = match[4] ? Number(match[4]) : 0;
    const minute = match[5] ? Number(match[5]) : 0;
    const second = match[6] ? Number(match[6]) : 0;

    if (
      month < 1 ||
      month > 12 ||
      day < 1 ||
      day > 31 ||
      hour > 23 ||
      minute > 59 ||
      second > 59
    ) {
      return { ok: false, error: "Komponen tanggal atau waktu tidak valid." };
    }

    const offsetHours = zone === "WIB" ? 7 : 0;
    const utcMs =
      Date.UTC(year, month - 1, day, hour, minute, second) -
      offsetHours * 3600 * 1000;
    parsedDate = new Date(utcMs);
  } else {
    parsedDate = new Date(trimmed);
  }

  if (Number.isNaN(parsedDate.getTime())) {
    return {
      ok: false,
      error: "Format tanggal tidak dikenali. Gunakan format YYYY-MM-DD HH:mm:ss atau ISO 8601.",
    };
  }

  const ms = parsedDate.getTime();
  return {
    ok: true,
    data: {
      unixSeconds: Math.floor(ms / 1000),
      unixMilliseconds: ms,
      detectedUnit: "detik",
      isoUtc: parsedDate.toISOString(),
      wibFormatted: `${formatInTimezone(parsedDate, "Asia/Jakarta")} WIB`,
      utcFormatted: `${formatInTimezone(parsedDate, "UTC")} UTC`,
      relative: formatRelative(ms, Date.now()),
    },
  };
}

export function formatInputDateInZone(date: Date, zone: "WIB" | "UTC"): string {
  const target =
    zone === "WIB" ? new Date(date.getTime() + 7 * 3600 * 1000) : date;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${target.getUTCFullYear()}-${pad(target.getUTCMonth() + 1)}-${pad(
    target.getUTCDate()
  )} ${pad(target.getUTCHours())}:${pad(target.getUTCMinutes())}:${pad(
    target.getUTCSeconds()
  )}`;
}

