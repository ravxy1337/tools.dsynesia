import { decodeUrl, encodeUrl, type UrlMode } from "@/lib/encoding";
import {
  errorResponse,
  jsonResponse,
  optionsResponse,
  readJsonBodyWithLimit,
} from "@/lib/api-utils";

interface UrlPostBody {
  action?: unknown;
  text?: unknown;
  input?: unknown;
  mode?: unknown;
}

export async function OPTIONS() {
  return optionsResponse();
}

export async function POST(request: Request) {
  const parsed = await readJsonBodyWithLimit<UrlPostBody>(request);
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

  const action =
    typeof body.action === "string" ? body.action.trim().toLowerCase() : "encode";

  const modeRaw =
    typeof body.mode === "string" ? body.mode.trim().toLowerCase() : "component";
  const mode: UrlMode = modeRaw === "uri" ? "uri" : "component";

  if (action === "encode") {
    return jsonResponse({
      ok: true,
      data: {
        action: "encode",
        mode,
        result: encodeUrl(text, mode),
      },
    });
  }

  if (action === "decode") {
    const decoded = decodeUrl(text, mode);
    if (!decoded.ok) {
      return errorResponse(decoded.error, 400);
    }
    return jsonResponse({
      ok: true,
      data: {
        action: "decode",
        mode,
        result: decoded.output,
      },
    });
  }

  return errorResponse("Parameter action harus bernilai encode atau decode.", 400);
}

