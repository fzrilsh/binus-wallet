# Backend Dompet Digital Kampus (Express, TypeScript, Prisma)

Direktori ini menyimpan kode backend REST API dan integration tests.

## Struktur Target

```text
backend/
├─ prisma/
│  ├─ schema.prisma
│  ├─ migrations/
│  └─ seed.ts
├─ src/
│  ├─ app.ts
│  ├─ server.ts
│  ├─ config/
│  ├─ controllers/
│  │  ├─ auth.controller.ts
│  │  ├─ health.controller.ts
│  │  ├─ me/
│  │  └─ admin/
│  ├─ services/
│  ├─ middlewares/
│  ├─ validators/
│  ├─ infrastructure/
│  └─ docs/
└─ tests/
   ├─ fixtures/
   ├─ auth/
   ├─ transfers/
   └─ admin/
```

## Pembagian Area

- Ufai (P2): skeleton Express TS, auth JWT, middleware ProblemDetails, endpoint saldo/penerima/riwayat/admin, `TopupService`, dan Swagger UI.
- Fazril (P1): schema dan migration Prisma (`CHECK` dan `LOWER(username)`), serta `TransferService` (idempotency, row lock, rollback).
- Kevin (P3): seeder idempotent, suite Testcontainers, Docker, dan CI.

## Menjalankan Lokal

Prasyarat: Node.js 24 LTS dan Docker Desktop.

1. Dari root repo, nyalakan database: `docker compose up -d db`
2. Masuk ke folder backend: `cd backend`
3. Salin konfigurasi: `Copy-Item .env.example .env` (Windows) atau `cp .env.example .env`
4. Install dependency (otomatis menjalankan `prisma generate`): `npm install`
5. Jalankan server development: `npm run dev`
6. Cek `http://localhost:8080/health`, harus muncul `{"status":"ok","database":"up"}`

| Script | Fungsi |
|---|---|
| `npm run dev` | Menjalankan server dan restart otomatis saat file berubah |
| `npm run build` | Compile TypeScript ke `dist/` |
| `npm start` | Menjalankan hasil build |
| `npm run typecheck` | Cek tipe TypeScript tanpa build |
| `npm run lint` | Cek gaya kode dengan ESLint |
| `npm run docs:openapi` | Ekspor spesifikasi OpenAPI ke `docs/api/openapi.json` |

## Dokumentasi API (Swagger)

Saat server berjalan, buka Swagger UI di `http://localhost:8080/api/docs`. Spec mentahnya tersedia di `http://localhost:8080/api/docs/openapi.json`.

Endpoint baru didaftarkan lewat `registry.registerPath(...)` di `src/docs/openapi.ts`. Setelah menambah atau mengubah endpoint, jalankan `npm run docs:openapi` lalu commit `docs/api/openapi.json`.
