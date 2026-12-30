export interface SubnetResult {
  input: string;
  ipAddress: string;
  cidr: number;
  networkAddress: string;
  broadcastAddress: string;
  firstUsableHost: string;
  lastUsableHost: string;
  usableHostRange: string;
  totalHosts: number;
  usableHosts: number;
  subnetMask: string;
  wildcardMask: string;
  ipClass: string;
  ipType: string;
  binary: {
    ipAddress: string;
    subnetMask: string;
    wildcardMask: string;
    networkAddress: string;
    broadcastAddress: string;
  };
}

function ipToInt(ip: string): number | null {
  const trimmed = ip.trim();
  const parts = trimmed.split(".");
  if (parts.length !== 4) return null;

  let result = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    if (part.length > 1 && part.startsWith("0")) return null;
    const octet = Number(part);
    if (octet < 0 || octet > 255) return null;
    result = ((result << 8) | octet) >>> 0;
  }
  return result;
}

function intToIp(num: number): string {
  const u = num >>> 0;
  return [
    (u >>> 24) & 255,
    (u >>> 16) & 255,
    (u >>> 8) & 255,
    u & 255,
  ].join(".");
}

function intToBinary(num: number): string {
  const u = num >>> 0;
  return [
    ((u >>> 24) & 255).toString(2).padStart(8, "0"),
    ((u >>> 16) & 255).toString(2).padStart(8, "0"),
    ((u >>> 8) & 255).toString(2).padStart(8, "0"),
    (u & 255).toString(2).padStart(8, "0"),
  ].join(".");
}

function getIpClass(firstOctet: number): string {
  if (firstOctet <= 127) return "Kelas A";
  if (firstOctet <= 191) return "Kelas B";
  if (firstOctet <= 223) return "Kelas C";
  if (firstOctet <= 239) return "Kelas D (Multicast)";
  return "Kelas E (Eksperimental)";
}

function getIpType(ipInt: number): string {
  const o1 = (ipInt >>> 24) & 255;
  const o2 = (ipInt >>> 16) & 255;

  if (o1 === 10) return "Privat (RFC 1918)";
  if (o1 === 172 && o2 >= 16 && o2 <= 31) return "Privat (RFC 1918)";
  if (o1 === 192 && o2 === 168) return "Privat (RFC 1918)";
  if (o1 === 127) return "Loopback (RFC 1122)";
  if (o1 === 169 && o2 === 254) return "Link-Local (APIPA)";
  if (o1 === 100 && o2 >= 64 && o2 <= 127) return "Carrier-Grade NAT (RFC 6598)";
  if (o1 === 0) return "Jaringan Lokal (RFC 1122)";
  if (o1 >= 224 && o1 <= 239) return "Multicast";
  if (o1 >= 240) return "Cadangan / Eksperimental";
  return "Publik";
}

export function calculateSubnet(
  rawInput: string,
  cidrOverride?: number | string
): { ok: true; data: SubnetResult } | { ok: false; error: string } {
  const cleaned = rawInput.trim();
  if (!cleaned) {
    return { ok: false, error: "Masukkan alamat IPv4 dan CIDR, contoh 192.168.1.10/24." };
  }

  let ipPart = cleaned;
  let cidrRaw: string | number | undefined = cidrOverride;

  if (cleaned.includes("/")) {
    const pieces = cleaned.split("/");
    if (pieces.length !== 2) {
      return { ok: false, error: "Format CIDR tidak valid. Gunakan format IP/CIDR seperti 192.168.1.10/24." };
    }
    ipPart = pieces[0].trim();
    if (cidrOverride === undefined || cidrOverride === "") {
      cidrRaw = pieces[1].trim();
    }
  }

  if (cidrRaw === undefined || cidrRaw === "") {
    return { ok: false, error: "Prefix CIDR wajib diisi dengan angka 0 sampai 32." };
  }

  const cidrStr = String(cidrRaw).trim();
  if (!/^\d{1,2}$/.test(cidrStr)) {
    return { ok: false, error: "Prefix CIDR harus berupa bilangan bulat antara 0 sampai 32." };
  }

  const cidr = Number(cidrStr);
  if (cidr < 0 || cidr > 32) {
    return { ok: false, error: "Prefix CIDR harus berada di rentang 0 sampai 32." };
  }

  const ipInt = ipToInt(ipPart);
  if (ipInt === null) {
    return { ok: false, error: "Alamat IPv4 tidak valid. Pastikan terdiri dari 4 oktet bernilai 0 sampai 255." };
  }

  const maskInt = cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0;
  const wildcardInt = (~maskInt) >>> 0;
  const networkInt = (ipInt & maskInt) >>> 0;
  const broadcastInt = (networkInt | wildcardInt) >>> 0;

  const totalHosts = 2 ** (32 - cidr);
  let usableHosts: number;
  let firstHostInt: number;
  let lastHostInt: number;

  if (cidr === 32) {
    usableHosts = 1;
    firstHostInt = networkInt;
    lastHostInt = networkInt;
  } else if (cidr === 31) {
    usableHosts = 2;
    firstHostInt = networkInt;
    lastHostInt = broadcastInt;
  } else {
    usableHosts = Math.max(0, totalHosts - 2);
    firstHostInt = (networkInt + 1) >>> 0;
    lastHostInt = (broadcastInt - 1) >>> 0;
  }

  const firstUsableHost = intToIp(firstHostInt);
  const lastUsableHost = intToIp(lastHostInt);
  const usableHostRange =
    cidr === 32 ? firstUsableHost : `${firstUsableHost} - ${lastUsableHost}`;

  const firstOctet = (ipInt >>> 24) & 255;

  return {
    ok: true,
    data: {
      input: `${intToIp(ipInt)}/${cidr}`,
      ipAddress: intToIp(ipInt),
      cidr,
      networkAddress: intToIp(networkInt),
      broadcastAddress: intToIp(broadcastInt),
      firstUsableHost,
      lastUsableHost,
      usableHostRange,
      totalHosts,
      usableHosts,
      subnetMask: intToIp(maskInt),
      wildcardMask: intToIp(wildcardInt),
      ipClass: getIpClass(firstOctet),
      ipType: getIpType(ipInt),
      binary: {
        ipAddress: intToBinary(ipInt),
        subnetMask: intToBinary(maskInt),
        wildcardMask: intToBinary(wildcardInt),
        networkAddress: intToBinary(networkInt),
        broadcastAddress: intToBinary(broadcastInt),
      },
    },
  };
}

