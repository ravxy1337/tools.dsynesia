# DSYNESIA Tools

Aplikasi web utilitas developer, networking, dan cyber security beserta REST API publik untuk `https://tools.dsynesia.com/`. Dibangun dengan Next.js App Router, TypeScript, dan Tailwind CSS agar siap langsung dideploy ke Vercel.

## Daftar Utilitas

### Networking
- Kalkulator Subnet IPv4 (`/tools/subnet-calculator` dan `GET`/`POST /api/v1/subnet`)
- URL List Cleaner (`/tools/url-list-cleaner`)

### Hashing & Security
- Hash Generator (`/tools/hash-generator` dan `POST /api/v1/hash`, termasuk MD5, SHA-1, SHA-256, SHA-512, HMAC, dan Bcrypt Blowfish)
- Password Generator (`/tools/password-generator` dan `GET /api/v1/password`)

### Encode & Decode
- Base64 Encode/Decode (`/tools/base64` dan `POST /api/v1/base64`)
- URL Encode/Decode (`/tools/url-encoder` dan `POST /api/v1/url`)
- Hex, Binary, dan Text Converter (`/tools/hex-binary`)
- HTML Entity Encode/Decode (`/tools/html-entities`)
- JWT Decoder (`/tools/jwt-decoder`)

### Developer Utility
- JSON Formatter & Validator (`/tools/json-formatter`)
- Unix Timestamp Converter (`/tools/timestamp`)

## Standar REST API

Seluruh endpoint di bawah `/api/v1/*` bersifat stateless, tidak menyimpan input pengguna, memiliki header `Access-Control-Allow-Origin: *`, tidak memerlukan API key, dan membatasi ukuran payload maksimal 50 KB.

## Menjalankan Lokal

```bash
npm install
npm run dev
```

## Build Produksi

```bash
npm run build
npm run start
```

