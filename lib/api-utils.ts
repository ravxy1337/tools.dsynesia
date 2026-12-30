import { NextResponse } from "next/server";

export const MAX_PAYLOAD_BYTES = 50 * 1024; // 50 KB

export const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept",
  "Access-Control-Max-Age": "86400",
  "Cache-Control": "no-store",
};

export function jsonResponse(data: unknown, status = 200): NextResponse {
  return NextResponse.json(data, {
    status,
    headers: CORS_HEADERS,
  });
}

export function errorResponse(message: string, status = 400): NextResponse {
  return NextResponse.json(
    {
      ok: false,
      error: message,
    },
    {
      status,
      headers: CORS_HEADERS,
    }
  );
}

export function optionsResponse(): NextResponse {
  return new NextResponse(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}

export async function readJsonBodyWithLimit<T>(
  request: Request
): Promise<{ ok: true; data: T } | { ok: false; response: NextResponse }> {
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const contentLength = Number(contentLengthHeader);
    if (Number.isFinite(contentLength) && contentLength > MAX_PAYLOAD_BYTES) {
      return {
        ok: false,
        response: errorResponse(
          "Ukuran payload melebihi batas maksimal 50 KB.",
          413
        ),
      };
    }
  }

  let rawBytes: Uint8Array;

  if (request.body) {
    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          total += value.byteLength;
          if (total > MAX_PAYLOAD_BYTES) {
            await reader.cancel();
            return {
              ok: false,
              response: errorResponse(
                "Ukuran payload melebihi batas maksimal 50 KB.",
                413
              ),
            };
          }
          chunks.push(value);
        }
      }
    } catch {
      return {
        ok: false,
        response: errorResponse("Gagal membaca body permintaan.", 400),
      };
    }

    rawBytes = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      rawBytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
  } else {
    const buf = await request.arrayBuffer();
    if (buf.byteLength > MAX_PAYLOAD_BYTES) {
      return {
        ok: false,
        response: errorResponse(
          "Ukuran payload melebihi batas maksimal 50 KB.",
          413
        ),
      };
    }
    rawBytes = new Uint8Array(buf);
  }

  const text = new TextDecoder("utf-8").decode(rawBytes).trim();
  if (!text) {
    return {
      ok: false,
      response: errorResponse("Body JSON tidak boleh kosong.", 400),
    };
  }

  try {
    const parsed = JSON.parse(text) as T;
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return {
        ok: false,
        response: errorResponse("Body permintaan harus berupa objek JSON.", 400),
      };
    }
    return { ok: true, data: parsed };
  } catch {
    return {
      ok: false,
      response: errorResponse("Body permintaan bukan format JSON yang valid.", 400),
    };
  }
}

export function checkQuerySizeLimit(request: Request): NextResponse | null {
  const urlBytes = new TextEncoder().encode(request.url).byteLength;
  if (urlBytes > MAX_PAYLOAD_BYTES) {
    return errorResponse("Ukuran parameter URL melebihi batas maksimal 50 KB.", 413);
  }
  return null;
}

