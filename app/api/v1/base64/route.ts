import { decodeBase64, encodeBase64 } from "@/lib/encoding";
import {
  errorResponse,
  jsonResponse,
  optionsResponse,
  readJsonBodyWithLimit,
} from "@/lib/api-utils";

interface Base64PostBody {
  action?: unknown;
  mode?: unknown;
  text?: unknown;
  input?: unknown;
}

export async function OPTIONS() {
  return optionsResponse();
}

export async function POST(request: Request) {
  const parsed = await readJsonBodyWithLimit<Base64PostBody>(request);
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

  const rawAction =
    typeof body.action === "string"
      ? body.action
      : typeof body.mode === "string"
        ? body.mode
        : "encode";

  const action = rawAction.trim().toLowerCase();

  if (action === "encode") {
    return jsonResponse({
      ok: true,
      data: {
        action: "encode",
        result: encodeBase64(text),
      },
    });
  }

  if (action === "decode") {
    const decoded = decodeBase64(text);
    if (!decoded.ok) {
      return errorResponse(decoded.error, 400);
    }
    return jsonResponse({
      ok: true,
      data: {
        action: "decode",
        result: decoded.output,
      },
    });
  }

  return errorResponse("Parameter action harus bernilai encode atau decode.", 400);
}

