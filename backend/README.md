# Backend — Binus Wallet (Express + TypeScript + Prisma)

Direktori ini berisi seluruh kode backend REST API dan integration tests.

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

## Kepemilikan Area
- **P2 (Ufai):** Skeleton Express TS, Auth/JWT, ProblemDetails error handler, endpoints saldo/penerima/riwayat/admin, TopupService, Swagger UI.
- **P1 (Fazril):** Prisma schema & migrations (`CHECK` & `LOWER(username)` constraints), `TransferService` (kasus khusus idempotency, locking, rollback).
- **P3 (Kevin):** Seeder idempotent, Testcontainers suite, & Docker/CI.
