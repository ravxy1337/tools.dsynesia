export const MIN_BCRYPT_ROUNDS = 4;
export const MAX_BCRYPT_ROUNDS = 12;
export const DEFAULT_BCRYPT_ROUNDS = 10;

export interface BcryptGenerateResult {
  hash: string;
  rounds: number;
  algorithm: "bcrypt";
  cipher: "Blowfish";
  byteLength: number;
  truncated: boolean;
}

const BCRYPT_HASH_REGEX = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;

async function loadBcrypt() {
  const mod = await import("bcryptjs");
  return mod.default ?? mod;
}

export async function generateBcryptHash(
  text: string,
  rounds: number = DEFAULT_BCRYPT_ROUNDS
): Promise<
  { ok: true; data: BcryptGenerateResult } | { ok: false; error: string }
> {
  if (
    !Number.isInteger(rounds) ||
    rounds < MIN_BCRYPT_ROUNDS ||
    rounds > MAX_BCRYPT_ROUNDS
  ) {
    return {
      ok: false,
      error: `Cost factor (salt rounds) harus berupa bilangan bulat antara ${MIN_BCRYPT_ROUNDS} sampai ${MAX_BCRYPT_ROUNDS}.`,
    };
  }

  const bcrypt = await loadBcrypt();
  const byteLength = new TextEncoder().encode(text).byteLength;
  const salt = await bcrypt.genSalt(rounds);
  const hash = await bcrypt.hash(text, salt);

  return {
    ok: true,
    data: {
      hash,
      rounds,
      algorithm: "bcrypt",
      cipher: "Blowfish",
      byteLength,
      truncated: byteLength > 72,
    },
  };
}

export async function verifyBcryptHash(
  text: string,
  rawHash: string
): Promise<{ ok: true; match: boolean } | { ok: false; error: string }> {
  const trimmed = rawHash.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: "Masukkan hash Bcrypt ($2a$, $2b$, atau $2y$) untuk diverifikasi.",
    };
  }

  if (!BCRYPT_HASH_REGEX.test(trimmed)) {
    return {
      ok: false,
      error: "Format hash Bcrypt tidak valid. Contoh awalan yang valid adalah $2b$10$...",
    };
  }

  const bcrypt = await loadBcrypt();
  const normalized = trimmed.startsWith("$2y$")
    ? `$2a$${trimmed.slice(4)}`
    : trimmed;

  const match = await bcrypt.compare(text, normalized);
  return { ok: true, match };
}
