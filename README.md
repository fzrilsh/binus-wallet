# Binus Wallet

Aplikasi web dompet digital kampus untuk seleksi ITDEV Binus University (Tema B: skenario klik dua kali). Admin mengisi saldo pengguna lewat top up dan memantau transaksi, sedangkan pengguna mengirim saldo ke akun lain dan mengecek saldo maupun riwayatnya. Sistem dibangun memakai Express, TypeScript, Prisma, PostgreSQL 17 di Docker, dan React dengan TypeScript agar transaksi tetap konsisten tanpa saldo terpotong ganda atau bernilai negatif.

> Status repo: setup awal dan aturan kerja repo sudah selesai (`S-01`). Panduan menjalankan aplikasi dan test akan dilengkapi oleh Kevin (P3) setelah skeleton Docker, backend, dan frontend masuk.

## Tautan Penting

- [Board Rencana Kerja di GitHub Projects (publik)](https://github.com/users/fzrilsh/projects/8)
- [Daftar Milestones dan Backlog](https://github.com/fzrilsh/binus-wallet/milestones)
- [Panduan Kolaborasi Tim](CONTRIBUTING.md)

## Anggota Tim dan Peran

| Kode | Nama | GitHub | Peran | Fokus Utama |
|---|---|---|---|---|
| P1 | Fazril | [@fzrilsh](https://github.com/fzrilsh) | Tech Lead dan Backend Core | Setup repo, ERD dan kontrak API, migration dan constraint Prisma, `TransferService` (kasus khusus), test kasus khusus, review PR `special-case` |
| P2 | Ufai | *TBD* | Backend | Skeleton backend, auth JWT dan role, format error ProblemDetails, endpoint top up, saldo, riwayat, dan admin, Swagger |
| P3 | Kevin | [@kevinvalentinoyi](https://github.com/kevinvalentinoyi) | QA dan DevOps | Docker dan `.env.example`, pipeline CI, seed data, suite Testcontainers, test kasus khusus, README final dan uji ZIP |
| P4 | Nathan | *TBD* | Frontend Lead | Skeleton frontend, alur login dan route guard, halaman Dashboard dan Kirim Saldo, integrasi FE-BE, video demo |
| P5 | Theo | [@sponjb0b](https://github.com/sponjb0b) | Frontend dan Dokumentasi | Halaman Riwayat dan Admin, diagram arsitektur dan flow diagram, dokumen arsitektur PDF, GitHub Projects board |

## Tech Stack

- Backend: Node.js 24 LTS, Express, TypeScript, Prisma ORM, Zod, `jsonwebtoken`, `bcryptjs`
- Database: PostgreSQL 17 di Docker Compose
- Frontend: React, TypeScript, Vite, TanStack Query, Axios
- Testing: Vitest, Supertest, Testcontainers (`@testcontainers/postgresql`)
- Infra dan CI: Docker Compose, Nginx reverse proxy, GitHub Actions

## Struktur Monorepo

```text
binus-wallet/
├─ backend/      # REST API Express TS, schema/migrations/seed Prisma, dan integration tests Vitest
├─ frontend/     # Aplikasi React TS Vite dan konfigurasi Nginx
├─ docs/         # ADR, spesifikasi OpenAPI (openapi.json), diagram, dan ARSITEKTUR.pdf
├─ scripts/      # Skrip demo double-pay dan pembuat ZIP pengumpulan
└─ .github/      # CODEOWNERS, template PR/issue, dan workflow GitHub Actions
```

## Cara Berkontribusi

Baca [CONTRIBUTING.md](CONTRIBUTING.md) sebelum membuat branch atau membuka Pull Request. Push langsung ke `main` dinonaktifkan.
