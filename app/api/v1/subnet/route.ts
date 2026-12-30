import { calculateSubnet } from "@/lib/subnet";
import {
  checkQuerySizeLimit,
  errorResponse,
  jsonResponse,
  optionsResponse,
  readJsonBodyWithLimit,
} from "@/lib/api-utils";

export async function OPTIONS() {
  return optionsResponse();
}

export async function GET(request: Request) {
  const sizeErr = checkQuerySizeLimit(request);
  if (sizeErr) return sizeErr;

  const { searchParams } = new URL(request.url);
  const ipParam =
    searchParams.get("input") ??
    searchParams.get("ip") ??
    searchParams.get("cidr") ??
    "";
  const cidrParam =
    searchParams.has("ip") && searchParams.has("cidr")
      ? searchParams.get("cidr") ?? undefined
      : undefined;

  const result = calculateSubnet(ipParam, cidrParam);
  if (!result.ok) {
    return errorResponse(result.error, 400);
  }

  return jsonResponse({
    ok: true,
    data: result.data,
  });
}

interface SubnetPostBody {
  input?: unknown;
  ip?: unknown;
  cidr?: unknown;
}

export async function POST(request: Request) {
  const parsed = await readJsonBodyWithLimit<SubnetPostBody>(request);
  if (!parsed.ok) return parsed.response;

  const body = parsed.data;
  const rawInput =
    typeof body.input === "string"
      ? body.input
      : typeof body.ip === "string"
        ? body.ip
        : "";

  const cidrOverride =
    typeof body.cidr === "number" || typeof body.cidr === "string"
      ? body.cidr
      : undefined;

  const result = calculateSubnet(rawInput, cidrOverride);
  if (!result.ok) {
    return errorResponse(result.error, 400);
  }

  return jsonResponse({
    ok: true,
    data: result.data,
  });
}

