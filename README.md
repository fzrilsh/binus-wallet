# Binus Wallet

Aplikasi web dompet digital kampus (**Tema B — "Klik dua kali"**) untuk seleksi ITDEV Binus University. Dibangun dengan fokus pada integritas data transaksi keuangan menggunakan **Express + TypeScript + Prisma + PostgreSQL 17 (Docker)** dan **React + TypeScript + Vite**.

> **Status Repository:** Setup awal & tata kelola kolaborasi selesai (`S-01`). Instruksi menjalankan aplikasi & pengujian otomatis akan dilengkapi oleh P3 (Kevin) setelah skeleton Docker, backend, dan frontend selesai.

## Tautan Penting

- **Rencana Kerja (GitHub Projects — Public):** https://github.com/users/fzrilsh/projects/8
- **Milestones & Backlog:** https://github.com/fzrilsh/binus-wallet/milestones
- **Panduan Kolaborasi Tim:** [CONTRIBUTING.md](CONTRIBUTING.md)

## Anggota Tim & Peran

| Kode | Nama | GitHub | Peran | Fokus Utama |
|---|---|---|---|---|
| P1 | Fazril | [@fzrilsh](https://github.com/fzrilsh) | Tech Lead & Backend Core | Repo setup, ERD & kontrak API, Prisma migration & constraints, `TransferService` (kasus khusus), test kasus khusus, review PR `special-case` |
| P2 | Ufai | *TBD* | Backend | Skeleton backend, auth JWT & role, ProblemDetails error handling, endpoint top up/saldo/riwayat/admin, Swagger |
| P3 | Kevin | [@kevinvalentinoyi](https://github.com/kevinvalentinoyi) | QA & DevOps | Docker & `.env.example`, CI pipeline, seed data, Testcontainers test suite, test kasus khusus, README final & uji ZIP |
| P4 | Nathan | *TBD* | Frontend Lead | Skeleton frontend, auth flow & route guard, halaman Dashboard & Kirim Saldo, integrasi FE–BE, video demo |
| P5 | Theo | [@sponjb0b](https://github.com/sponjb0b) | Frontend & Dokumentasi | Halaman Riwayat & Admin, diagram arsitektur & flow diagram, dokumen arsitektur PDF, GitHub Projects board |

## Tech Stack

- **Backend:** Node.js 24 LTS, Express, TypeScript, Prisma ORM, Zod, `jsonwebtoken`, `bcryptjs`
- **Database:** PostgreSQL 17 (berjalan di Docker Compose)
- **Frontend:** React, TypeScript, Vite, TanStack Query, Axios
- **Testing:** Vitest, Supertest, Testcontainers (`@testcontainers/postgresql`)
- **Infra & CI:** Docker Compose, Nginx reverse proxy, GitHub Actions

## Struktur Monorepo

```text
binus-wallet/
├─ backend/      # Express TS API, Prisma schema/migrations/seed, & Vitest integration tests
├─ frontend/     # React TS Vite SPA & Nginx config
├─ docs/         # ADR, OpenAPI spec (openapi.json), diagram arsitektur/flow, ARSITEKTUR.pdf
├─ scripts/      # Skrip demo double-pay & generator ZIP pengumpulan
└─ .github/      # CODEOWNERS, PR/Issue templates, & GitHub Actions workflows
```

## Cara Berkontribusi

Baca [CONTRIBUTING.md](CONTRIBUTING.md) sebelum membuat branch atau membuka Pull Request. Push langsung ke `main` dinonaktifkan.
