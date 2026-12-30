export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
}

export interface PasswordStrength {
  score: 1 | 2 | 3 | 4;
  label: "Lemah" | "Cukup" | "Kuat" | "Sangat Kuat";
  entropyBits: number;
}

export interface GeneratedPasswordResult {
  password: string;
  length: number;
  strength: PasswordStrength;
  options: PasswordOptions;
}

const UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
const NUMBERS = "0123456789";
const SYMBOLS = "!@#$%^&*()-_=+[]{}|;:,.<>?/~";

function randomInt(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0;
  const maxUint32 = 0xffffffff;
  const limit = maxUint32 - ((maxUint32 + 1) % maxExclusive);
  const buf = new Uint32Array(1);
  let value = 0;
  do {
    crypto.getRandomValues(buf);
    value = buf[0];
  } while (value > limit);
  return value % maxExclusive;
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  if (!password) {
    return { score: 1, label: "Lemah", entropyBits: 0 };
  }

  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/[0-9]/.test(password)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(password)) pool += 32;

  const entropyBits =
    pool > 0 ? Math.round(password.length * Math.log2(pool) * 10) / 10 : 0;

  if (entropyBits < 40 || password.length < 8) {
    return { score: 1, label: "Lemah", entropyBits };
  }
  if (entropyBits < 60) {
    return { score: 2, label: "Cukup", entropyBits };
  }
  if (entropyBits < 85) {
    return { score: 3, label: "Kuat", entropyBits };
  }
  return { score: 4, label: "Sangat Kuat", entropyBits };
}

export function generatePassword(
  rawOptions: Partial<PasswordOptions>
):
  | { ok: true; data: GeneratedPasswordResult }
  | { ok: false; error: string } {
  const options: PasswordOptions = {
    length: rawOptions.length ?? 16,
    uppercase: rawOptions.uppercase ?? true,
    lowercase: rawOptions.lowercase ?? true,
    numbers: rawOptions.numbers ?? true,
    symbols: rawOptions.symbols ?? true,
  };

  if (!Number.isInteger(options.length) || options.length < 4 || options.length > 128) {
    return {
      ok: false,
      error: "Panjang password harus berupa bilangan bulat antara 4 sampai 128 karakter.",
    };
  }

  const sets: string[] = [];
  if (options.uppercase) sets.push(UPPERCASE);
  if (options.lowercase) sets.push(LOWERCASE);
  if (options.numbers) sets.push(NUMBERS);
  if (options.symbols) sets.push(SYMBOLS);

  if (sets.length === 0) {
    return {
      ok: false,
      error: "Pilih minimal satu jenis karakter untuk membuat password.",
    };
  }

  const allChars = sets.join("");
  const chars: string[] = [];

  for (let i = 0; i < sets.length && chars.length < options.length; i++) {
    const set = sets[i];
    chars.push(set[randomInt(set.length)]);
  }

  while (chars.length < options.length) {
    chars.push(allChars[randomInt(allChars.length)]);
  }

  // Fisher-Yates shuffle
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }

  const password = chars.join("");
  const strength = evaluatePasswordStrength(password);

  return {
    ok: true,
    data: {
      password,
      length: password.length,
      strength,
      options,
    },
  };
}

