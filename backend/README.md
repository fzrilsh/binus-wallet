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
