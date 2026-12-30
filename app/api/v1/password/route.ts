import { generatePassword } from "@/lib/password";
import {
  checkQuerySizeLimit,
  errorResponse,
  jsonResponse,
  optionsResponse,
} from "@/lib/api-utils";

function parseBool(value: string | null, fallback: boolean): boolean {
  if (value === null) return fallback;
  const normalized = value.trim().toLowerCase();
  if (normalized === "true" || normalized === "1" || normalized === "yes") {
    return true;
  }
  if (normalized === "false" || normalized === "0" || normalized === "no") {
    return false;
  }
  return fallback;
}

export async function OPTIONS() {
  return optionsResponse();
}

export async function GET(request: Request) {
  const sizeErr = checkQuerySizeLimit(request);
  if (sizeErr) return sizeErr;

  const { searchParams } = new URL(request.url);
  const lengthRaw = searchParams.get("length");
  let length = 16;

  if (lengthRaw !== null) {
    if (!/^\d+$/.test(lengthRaw.trim())) {
      return errorResponse(
        "Parameter length harus berupa bilangan bulat antara 4 sampai 128.",
        400
      );
    }
    length = Number(lengthRaw.trim());
  }

  const uppercase = parseBool(searchParams.get("uppercase"), true);
  const lowercase = parseBool(searchParams.get("lowercase"), true);
  const numbers = parseBool(searchParams.get("numbers"), true);
  const symbols = parseBool(searchParams.get("symbols"), true);

  const result = generatePassword({
    length,
    uppercase,
    lowercase,
    numbers,
    symbols,
  });

  if (!result.ok) {
    return errorResponse(result.error, 400);
  }

  return jsonResponse({
    ok: true,
    data: result.data,
  });
}

