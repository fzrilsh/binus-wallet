# ADR-001: Pemilihan Tech Stack (Express 5, TypeScript, Prisma 7, PostgreSQL Docker, React Vite)

| | |
|---|---|
| Status | Accepted |
| Tanggal | 2026-12-10 |
| Owner | Fazril (P1) |

## Konteks

Proyek Dompet Digital Kampus (Tema B) dikerjakan oleh tim beranggotakan lima orang dalam sprint singkat (10-14 Desember 2026) dengan fokus utama pada integritas transaksi keuangan, pemisahan frontend dan backend lewat REST API JSON, serta kemudahan penilai menjalankan sistem dari arsip ZIP bersih.

## Keputusan

1. **Runtime dan Backend:** Node.js 24 LTS dengan Express 5 dan TypeScript.
2. **ORM dan Migration:** Prisma ORM dikunci pada versi `7.x`.
3. **Validasi Input:** Zod.
4. **Database:** PostgreSQL 17 berjalan di container Docker Compose untuk pengembangan lokal, pengujian, dan pengiriman ZIP.
5. **Frontend:** React + TypeScript + Vite + TanStack Query + Axios, disajikan lewat Nginx di Docker.

## Alasan

- **Satu bahasa (TypeScript):** Seluruh anggota tim sudah terbiasa dengan JavaScript/TypeScript sehingga frontend dan backend bisa saling bantu dan me-review kode lebih cepat.
- **Sifat beban kerja I/O-bound:** Operasi dompet digital sebagian besar menunggu query database, sehingga model non-blocking Node.js 24 LTS cocok dan efisien.
- **Express 5:** Meneruskan error dari route handler `async` ke middleware error secara otomatis tanpa perlu wrapper `try/catch` di setiap controller.
- **Prisma 7.x (dikunci):** Menyediakan skema dan migration yang rapi serta dukungan `$transaction` dan raw SQL (`$queryRaw`/`$executeRaw`) untuk row lock. Versi dikunci di `7.x` agar tidak terkena perubahan API pada Prisma 8 release candidate per Desember 2026.
- **PostgreSQL 17 di Docker:** Transaksi uang membutuhkan jaminan ACID, constraint `CHECK (balance >= 0)`, unique constraint idempotency, dan row-level lock (`SELECT ... FOR UPDATE`). Container Docker lokal dipilih dibanding layanan cloud seperti Supabase agar penilai bisa menjalankan seluruh aplikasi dengan satu perintah `docker compose up --build` tanpa koneksi internet atau kredensial cloud eksternal.

## Alternatif yang Ditolak

- **NoSQL (MongoDB):** Tidak mendukung constraint relasional dan `CHECK` antar baris maupun multi-table ACID sekuat RDBMS secara bawaan.
- **Supabase sebagai database pengembangan & ZIP:** Memaksa ketergantungan pada layanan eksternal dan menyulitkan uji offline penilai; Supabase hanya dipertimbangkan untuk bonus deploy publik opsional dengan kredensial terpisah dari repo dan ZIP.
- **Stack terpisah beda bahasa (misalnya .NET/Go di backend dan TS di frontend):** Menambah beban kurva belajar untuk anggota yang sudah terbiasa dengan TypeScript dalam sprint lima hari.

## Konsekuensi

- Fitur PostgreSQL yang belum didukung deklaratif oleh `schema.prisma` (seperti `CHECK` constraint dan unique index `LOWER(username)`) harus ditulis manual di file `migration.sql` saat `DB-01`.
- Docker Desktop menjadi prasyarat utama untuk menjalankan database dan test suite.
