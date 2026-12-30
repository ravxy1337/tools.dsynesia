import {
  computeHash,
  computeHmac,
  generateAllHashes,
  type HashAlgorithm,
} from "@/lib/hash";
import {
  DEFAULT_BCRYPT_ROUNDS,
  generateBcryptHash,
  verifyBcryptHash,
} from "@/lib/bcrypt";
import {
  errorResponse,
  jsonResponse,
  optionsResponse,
  readJsonBodyWithLimit,
} from "@/lib/api-utils";

const VALID_ALGORITHMS = new Set<HashAlgorithm>([
  "md5",
  "sha1",
  "sha256",
  "sha512",
]);

interface HashPostBody {
  text?: unknown;
  input?: unknown;
  algorithm?: unknown;
  hmacKey?: unknown;
  secret?: unknown;
  rounds?: unknown;
  verifyHash?: unknown;
}

export async function OPTIONS() {
  return optionsResponse();
}

export async function POST(request: Request) {
  const parsed = await readJsonBodyWithLimit<HashPostBody>(request);
  if (!parsed.ok) return parsed.response;

  const body = parsed.data;
  const text =
    typeof body.text === "string"
      ? body.text
      : typeof body.input === "string"
        ? body.input
        : null;

  if (text === null) {
    return errorResponse("Field text wajib diisi berupa string.", 400);
  }

  const algoRaw =
    typeof body.algorithm === "string"
      ? body.algorithm.trim().toLowerCase()
      : undefined;

  if (algoRaw === "bcrypt" || algoRaw === "blowfish") {
    if (typeof body.verifyHash === "string" && body.verifyHash.trim().length > 0) {
      const verified = await verifyBcryptHash(text, body.verifyHash);
      if (!verified.ok) {
        return errorResponse(verified.error, 400);
      }
      return jsonResponse({
        ok: true,
        data: {
          algorithm: "bcrypt",
          cipher: "Blowfish",
          match: verified.match,
        },
      });
    }

    const rounds =
      body.rounds === undefined
        ? DEFAULT_BCRYPT_ROUNDS
        : typeof body.rounds === "number"
          ? body.rounds
          : Number(body.rounds);

    const bcryptRes = await generateBcryptHash(text, rounds);
    if (!bcryptRes.ok) {
      return errorResponse(bcryptRes.error, 400);
    }

    return jsonResponse({
      ok: true,
      data: bcryptRes.data,
    });
  }

  const hmacKey =
    typeof body.hmacKey === "string"
      ? body.hmacKey
      : typeof body.secret === "string"
        ? body.secret
        : undefined;

  if (algoRaw !== undefined && algoRaw !== "all") {
    if (!VALID_ALGORITHMS.has(algoRaw as HashAlgorithm)) {
      return errorResponse(
        "Algoritma tidak didukung. Pilih md5, sha1, sha256, sha512, bcrypt, atau all.",
        400
      );
    }

    const algo = algoRaw as HashAlgorithm;
    const digest = computeHash(algo, text);
    const hmacDigest =
      hmacKey && hmacKey.length > 0 ? computeHmac(algo, text, hmacKey) : undefined;

    return jsonResponse({
      ok: true,
      data: {
        algorithm: algo,
        hash: digest,
        ...(hmacDigest ? { hmac: hmacDigest } : {}),
      },
    });
  }

  const result = generateAllHashes(text, hmacKey);
  return jsonResponse({
    ok: true,
    data: result,
  });
}
