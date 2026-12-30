export type ToolCategoryId =
  | "networking"
  | "security"
  | "encoding"
  | "developer";

export type ToolIconName =
  | "network"
  | "list-filter"
  | "shield"
  | "key-round"
  | "binary"
  | "link"
  | "arrow-left-right"
  | "code"
  | "file-key"
  | "braces"
  | "clock";

export interface ToolDefinition {
  id: string;
  name: string;
  shortName: string;
  href: string;
  category: ToolCategoryId;
  description: string;
  icon: ToolIconName;
  keywords: string[];
  apiEndpoint?: string;
  apiMethods?: ("GET" | "POST")[];
}

export interface ToolCategory {
  id: ToolCategoryId;
  label: string;
}

export const SITE_URL = "https://tools.dsynesia.com";

export const TOOL_CATEGORIES: ToolCategory[] = [
  { id: "networking", label: "Networking" },
  { id: "security", label: "Hashing & Security" },
  { id: "encoding", label: "Encode & Decode" },
  { id: "developer", label: "Developer Utility" },
];

export const TOOLS: ToolDefinition[] = [
  {
    id: "subnet-calculator",
    name: "Kalkulator Subnet IPv4",
    shortName: "Subnet IPv4",
    href: "/tools/subnet-calculator",
    category: "networking",
    description:
      "Hitung network address, broadcast, rentang host, subnet mask, wildcard, dan biner IPv4 dari notasi CIDR.",
    icon: "network",
    keywords: ["ip", "ipv4", "cidr", "subnet", "mask", "wildcard", "network", "broadcast"],
    apiEndpoint: "/api/v1/subnet",
    apiMethods: ["GET", "POST"],
  },
  {
    id: "url-list-cleaner",
    name: "URL List Cleaner",
    shortName: "URL List Cleaner",
    href: "/tools/url-list-cleaner",
    category: "networking",
    description:
      "Tambah http/https massal, hapus protokol atau www, trim root dan subfolder, serta hapus duplikat URL dan domain.",
    icon: "list-filter",
    keywords: [
      "url",
      "domain",
      "cleaner",
      "list",
      "mass",
      "https",
      "http",
      "trim",
      "root",
      "subfolder",
      "duplicate",
      "dedup",
    ],
  },
  {
    id: "hash-generator",
    name: "Hash Generator",
    shortName: "Hash Generator",
    href: "/tools/hash-generator",
    category: "security",
    description:
      "Buat hash MD5, SHA-1, SHA-256, SHA-512, HMAC, dan Bcrypt (Blowfish) secara instan di browser atau via API.",
    icon: "shield",
    keywords: [
      "hash",
      "md5",
      "sha1",
      "sha256",
      "sha512",
      "hmac",
      "bcrypt",
      "blowfish",
      "checksum",
      "digest",
    ],
    apiEndpoint: "/api/v1/hash",
    apiMethods: ["POST"],
  },
  {
    id: "password-generator",
    name: "Password Generator",
    shortName: "Password Generator",
    href: "/tools/password-generator",
    category: "security",
    description:
      "Hasilkan kata sandi acak yang aman secara kriptografis dengan pengaturan karakter dan indikator kekuatan.",
    icon: "key-round",
    keywords: ["password", "kata sandi", "random", "generator", "entropy", "security"],
    apiEndpoint: "/api/v1/password",
    apiMethods: ["GET"],
  },
  {
    id: "base64",
    name: "Base64 Encode/Decode",
    shortName: "Base64",
    href: "/tools/base64",
    category: "encoding",
    description:
      "Konversi teks UTF-8 ke format Base64 dan kembalikan data Base64 menjadi teks asli.",
    icon: "binary",
    keywords: ["base64", "encode", "decode", "utf8", "teks"],
    apiEndpoint: "/api/v1/base64",
    apiMethods: ["POST"],
  },
  {
    id: "url-encoder",
    name: "URL Encode/Decode",
    shortName: "URL Encoder",
    href: "/tools/url-encoder",
    category: "encoding",
    description:
      "Encode dan decode karakter khusus pada parameter query maupun alamat URL secara akurat.",
    icon: "link",
    keywords: ["url", "uri", "percent", "encode", "decode", "query"],
    apiEndpoint: "/api/v1/url",
    apiMethods: ["POST"],
  },
  {
    id: "hex-binary",
    name: "Hex, Binary, dan Text Converter",
    shortName: "Hex / Binary / Text",
    href: "/tools/hex-binary",
    category: "encoding",
    description:
      "Konversi timbal balik antara teks UTF-8, heksadesimal, dan representasi biner 8-bit.",
    icon: "arrow-left-right",
    keywords: ["hex", "hexadecimal", "binary", "biner", "ascii", "text", "utf8"],
  },
  {
    id: "html-entities",
    name: "HTML Entity Encode/Decode",
    shortName: "HTML Entities",
    href: "/tools/html-entities",
    category: "encoding",
    description:
      "Ubah karakter HTML menjadi entitas aman atau kembalikan entitas HTML ke teks biasa.",
    icon: "code",
    keywords: ["html", "entity", "entities", "escape", "unescape", "xss"],
  },
  {
    id: "jwt-decoder",
    name: "JWT Decoder",
    shortName: "JWT Decoder",
    href: "/tools/jwt-decoder",
    category: "encoding",
    description:
      "Inspeksi Header, Payload JSON, dan masa berlaku JSON Web Token langsung di browser tanpa dikirim ke server.",
    icon: "file-key",
    keywords: ["jwt", "token", "json", "header", "payload", "auth", "bearer"],
  },
  {
    id: "json-formatter",
    name: "JSON Formatter & Validator",
    shortName: "JSON Formatter",
    href: "/tools/json-formatter",
    category: "developer",
    description:
      "Rapikan struktur JSON, ringkas menjadi satu baris, dan deteksi lokasi error sintaks dengan cepat.",
    icon: "braces",
    keywords: ["json", "format", "beautify", "minify", "validate", "lint"],
  },
  {
    id: "timestamp",
    name: "Unix Timestamp Converter",
    shortName: "Unix Timestamp",
    href: "/tools/timestamp",
    category: "developer",
    description:
      "Konversi waktu Unix Epoch ke format tanggal WIB dan UTC serta ubah tanggal ke nilai Epoch.",
    icon: "clock",
    keywords: ["unix", "epoch", "timestamp", "waktu", "tanggal", "wib", "utc"],
  },
];

export function getToolsByCategory(category: ToolCategoryId): ToolDefinition[] {
  return TOOLS.filter((tool) => tool.category === category);
}

