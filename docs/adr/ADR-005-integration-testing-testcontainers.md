# ADR-005: Integration Testing dengan PostgreSQL Asli lewat Testcontainers

| | |
|---|---|
| Status | Accepted |
| Tanggal | 2026-12-10 |
| Owner | Fazril (P1) |

## Konteks

Jaminan kasus khusus pada Tema B bergantung penuh pada perilaku engine database: unique constraint violation yang menahan transaksi kembar paralel, `SELECT ... FOR UPDATE` row locking, deteksi deadlock, constraint `CHECK (balance >= 0)`, dan rollback otomatis saat error di tengah transaksi.

## Keputusan

Menggunakan **Vitest + Supertest + Testcontainers (`@testcontainers/postgresql`)** yang menyalakan container `postgres:17-alpine` asli selama integration test berlangsung, menjalankan seluruh migration Prisma (termasuk raw SQL `CHECK` dan index), mereset tabel antar skenario memakai `TRUNCATE ... RESTART IDENTITY CASCADE`, serta memverifikasi suite kasus khusus (`T-01`..`T-07`, `T-15`, `T-16`) lolos lima kali berturut-turut tanpa flaky.

## Alasan

- **Perilaku lock dan constraint autentik:** Mock Prisma atau database ringan seperti SQLite tidak mereplikasi row lock `FOR UPDATE`, status aborted transaction (`25P02`), kode error `23505`/`40P01`, dan eksekusi raw SQL constraint PostgreSQL 17 secara akurat.
- **Terisolasi dan deterministik:** Setiap kali test suite berjalan (baik di laptop anggota tim maupun di GitHub Actions CI), container database baru dibuat bersih dari migration yang sama tanpa mengotori database development lokal.
- **Memanggil Express app langsung:** Supertest menguji seluruh rantai routing, middleware JWT, validasi Zod, `TransferService`, Prisma, dan error handler ProblemDetails melalui request HTTP nyata.

## Alternatif yang Ditolak

- **Unit test dengan mocking `PrismaClient`:** Tidak membuktikan query SQL, unique violation, row lock, dan rollback benar-benar berjalan di PostgreSQL.
- **SQLite in-memory:** Tidak mendukung `SELECT ... FOR UPDATE`, `uuid`, atau perilaku concurrency multi-koneksi yang sama dengan PostgreSQL.
- **Database PostgreSQL bersama atau lokal permanen:** Rentan sisa data dari test sebelumnya dan gagal jalan jika developer lupa menyiapkan database uji terpisah.

## Konsekuensi

- Docker Desktop (atau Docker daemon di runner CI) harus aktif saat menjalankan integration test.
- Waktu startup container pertama membutuhkan beberapa detik di awal suite sebelum seluruh skenario berjalan cepat pada satu container yang dipakai ulang per file/suite dengan pembersihan `TRUNCATE`.
