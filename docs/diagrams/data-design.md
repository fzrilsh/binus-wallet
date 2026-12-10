# Desain Data (ERD) Dompet Digital Kampus

| | |
|---|---|
| Proyek | Dompet Digital Kampus (Tema B: skenario klik dua kali) |
| DBMS | PostgreSQL 17 |
| ORM | Prisma 7.x |
| Status | Final v1.0 (10 Desember 2026) |
| Owner | Fazril (P1) |

Dokumen ini menjadi acuan tunggal untuk perancangan tabel, tipe data PostgreSQL, constraint, index, serta invarian transaksi pada tugas `DB-01` dan `BE-02`.

---

## 1. Entity Relationship Diagram (ERD)

![ERD PostgreSQL 17 Dompet Digital Kampus](./erd.png)

Sumber vektor dapat dilihat di [erd.svg](./erd.svg). Versi teks Mermaid dipertahankan di bawah ini sebagai referensi yang mudah di-diff pada GitHub:

```mermaid
erDiagram
    USERS ||--o| WALLETS : "memiliki (khusus role USER)"
    USERS ||--o{ TRANSACTIONS : "memulai (initiated_by)"
    WALLETS ||--o{ TRANSACTIONS : "pengirim (sender)"
    WALLETS ||--o{ TRANSACTIONS : "penerima (receiver)"

    USERS {
        uuid id PK
        varchar username UK
        varchar full_name
        varchar password_hash
        varchar role "ADMIN | USER"
        boolean is_active
        timestamptz created_at
    }
    WALLETS {
        uuid id PK
        uuid user_id FK,UK
        bigint balance "CHECK >= 0"
        timestamptz updated_at
    }
    TRANSACTIONS {
        uuid id PK
        varchar type "TOPUP | TRANSFER"
        uuid sender_wallet_id FK "NULL untuk TOPUP"
        uuid receiver_wallet_id FK
        bigint amount "CHECK > 0"
        bigint sender_balance_after "NULL untuk TOPUP"
        bigint receiver_balance_after "saldo penerima setelah transaksi"
        varchar note
        uuid initiated_by_user_id FK
        uuid idempotency_key
        timestamptz created_at
    }
```

Aturan relasi utama:
- Satu akun `USER` memiliki tepat satu `wallet` (relasi 1-ke-1), sedangkan akun `ADMIN` tidak memiliki `wallet`.
- Setiap baris di `transactions` memiliki satu `initiated_by_user_id` (pengirim pada `TRANSFER`, atau admin pada `TOPUP`).
- Akun kantin dimodelkan sebagai user biasa dengan role `USER`, bukan role atau tabel terpisah.

---

## 2. Kamus Data

### 2.1 Tabel `users`

| Kolom | Tipe PostgreSQL | Null | Default | Aturan & Constraint |
|---|---|---|---|---|
| `id` | `uuid` | No | `gen_random_uuid()` | Primary key (`pk_users`) |
| `username` | `varchar(50)` | No | - | Unik case-insensitive melalui index `uq_users_username_lower` |
| `full_name` | `varchar(100)` | No | - | Nama tampilan pengguna atau kantin |
| `password_hash` | `varchar(100)` | No | - | Hash password `bcryptjs` |
| `role` | `varchar(10)` | No | - | `CONSTRAINT ck_users_role CHECK (role IN ('ADMIN', 'USER'))` |
| `is_active` | `boolean` | No | `true` | Penanda akun aktif yang boleh login dan menerima transfer |
| `created_at` | `timestamptz` | No | `now()` | Timestamp pembuatan akun dalam UTC |

### 2.2 Tabel `wallets`

| Kolom | Tipe PostgreSQL | Null | Default | Aturan & Constraint |
|---|---|---|---|---|
| `id` | `uuid` | No | `gen_random_uuid()` | Primary key (`pk_wallets`) |
| `user_id` | `uuid` | No | - | Foreign key ke `users(id)`, unik (`uq_wallets_user_id`) |
| `balance` | `bigint` | No | `0` | Saldo dalam satuan rupiah bulat; `CONSTRAINT ck_wallets_balance CHECK (balance >= 0)` |
| `updated_at` | `timestamptz` | No | `now()` | Diperbarui setiap debit atau kredit berhasil |

### 2.3 Tabel `transactions`

| Kolom | Tipe PostgreSQL | Null | Default | Aturan & Constraint |
|---|---|---|---|---|
| `id` | `uuid` | No | `gen_random_uuid()` | Primary key (`pk_transactions`) |
| `type` | `varchar(10)` | No | - | `CONSTRAINT ck_transactions_type CHECK (type IN ('TOPUP', 'TRANSFER'))` |
| `sender_wallet_id` | `uuid` | Yes | `NULL` | Foreign key ke `wallets(id)`. `NULL` khusus `TOPUP`, terisi untuk `TRANSFER` |
| `receiver_wallet_id` | `uuid` | No | - | Foreign key ke `wallets(id)` |
| `amount` | `bigint` | No | - | Nominal rupiah bulat; `CONSTRAINT ck_transactions_amount CHECK (amount > 0)` |
| `sender_balance_after` | `bigint` | Yes | `NULL` | `NULL` untuk `TOPUP`; wajib diisi pada `TRANSFER` sebelum `COMMIT` |
| `receiver_balance_after` | `bigint` | Yes | `NULL` | Saldo dompet penerima tepat setelah `TOPUP` atau `TRANSFER` |
| `note` | `varchar(140)` | Yes | `NULL` | Catatan opsional dari pengirim atau admin |
| `initiated_by_user_id` | `uuid` | No | - | Foreign key ke `users(id)` |
| `idempotency_key` | `uuid` | No | - | UUID dari header `Idempotency-Key` |
| `created_at` | `timestamptz` | No | `now()` | Timestamp transaksi berhasil dalam UTC |

Constraint kombinasi tabel `transactions`:
- `CONSTRAINT uq_transactions_idempotency UNIQUE (initiated_by_user_id, idempotency_key)` sebagai penjaga idempotency per pengirim.
- `CONSTRAINT ck_transactions_type_wallets CHECK ((type = 'TOPUP' AND sender_wallet_id IS NULL) OR (type = 'TRANSFER' AND sender_wallet_id IS NOT NULL AND sender_wallet_id <> receiver_wallet_id))` untuk memastikan `TOPUP` tidak memiliki pengirim dan `TRANSFER` tidak dikirim ke dompet sendiri.

---

## 3. Index dan Performa Query

| Nama Index | Tabel & Kolom | Tujuan |
|---|---|---|
| `uq_users_username_lower` | `users (LOWER(username))` | Menjamin username unik tanpa membedakan huruf besar/kecil dan mempercepat pencarian login serta autocomplete |
| `uq_wallets_user_id` | `wallets (user_id)` | Memastikan relasi 1-ke-1 user ke wallet dan mempercepat lookup dompet dari `userId` JWT |
| `uq_transactions_idempotency` | `transactions (initiated_by_user_id, idempotency_key)` | Menahan request kembar bersamaan dan mempercepat pencarian transaksi saat replay |
| `ix_transactions_sender_created` | `transactions (sender_wallet_id, created_at DESC)` | Mempercepat query riwayat keluar (`OUT`) pada `GET /api/me/transactions` |
| `ix_transactions_receiver_created` | `transactions (receiver_wallet_id, created_at DESC)` | Mempercepat query riwayat masuk (`IN`) pada `GET /api/me/transactions` |
| `ix_transactions_created_desc` | `transactions (created_at DESC)` | Mempercepat pagination halaman semua transaksi admin (`GET /api/admin/transactions`) |

---

## 4. Invarian Sistem

Tiga aturan data yang harus selalu bernilai benar pada kondisi apa pun:

1. **Tidak ada saldo negatif:** `balance >= 0` untuk seluruh baris pada `wallets`, dijaga berlapis oleh `UPDATE ... WHERE balance >= amount` dan `ck_wallets_balance`.
2. **Kekekalan jumlah uang:** `SUM(wallets.balance) = SUM(transactions.amount WHERE type = 'TOPUP')`. Transfer hanya memindahkan saldo antar dompet tanpa menambah atau menghilangkan uang di sistem. Invarian ini diuji lewat skenario concurrency `T-07`.
3. **Unik per idempotency key pengirim:** Untuk setiap pasangan `(initiated_by_user_id, idempotency_key)`, maksimal terdapat satu baris transaksi di `transactions`.

---

## 5. Referensi DDL SQL PostgreSQL 17 & Catatan Migrasi Prisma

Prisma `schema.prisma` belum mendukung expression index `LOWER(username)` dan SQL `CHECK` constraint secara deklaratif. Pada tugas `DB-01`, jalankan `npx prisma migrate dev --create-only`, lalu sisipkan constraint dan index di bawah ini ke dalam file `migration.sql` sebelum migrasi diterapkan:

```sql
-- Case-insensitive unique username
CREATE UNIQUE INDEX uq_users_username_lower ON users (LOWER(username));

-- Role constraint on users
ALTER TABLE users
  ADD CONSTRAINT ck_users_role CHECK (role IN ('ADMIN', 'USER'));

-- Non-negative balance safeguard on wallets
ALTER TABLE wallets
  ADD CONSTRAINT ck_wallets_balance CHECK (balance >= 0);

-- Transaction domain constraints
ALTER TABLE transactions
  ADD CONSTRAINT ck_transactions_type CHECK (type IN ('TOPUP', 'TRANSFER')),
  ADD CONSTRAINT ck_transactions_amount CHECK (amount > 0),
  ADD CONSTRAINT ck_transactions_type_wallets CHECK (
    (type = 'TOPUP' AND sender_wallet_id IS NULL)
    OR (
      type = 'TRANSFER'
      AND sender_wallet_id IS NOT NULL
      AND sender_wallet_id <> receiver_wallet_id
    )
  );

-- Query performance indexes
CREATE INDEX ix_transactions_sender_created
  ON transactions (sender_wallet_id, created_at DESC);

CREATE INDEX ix_transactions_receiver_created
  ON transactions (receiver_wallet_id, created_at DESC);

CREATE INDEX ix_transactions_created_desc
  ON transactions (created_at DESC);
```

---

## 6. Catatan Desain & Keterbatasan

- **Hanya transaksi berhasil yang tercatat:** Transaksi yang ditolak (saldo kurang, validasi gagal, atau error tengah jalan) di-rollback penuh sehingga tidak masuk ke `transactions`. Hal ini dicatat sebagai keterbatasan sistem karena belum ada tabel audit khusus untuk percobaan gagal.
- **Penyimpanan waktu UTC:** Seluruh kolom `timestamptz` disimpan dalam UTC dan diformat ke WIB (`Asia/Jakarta`) pada frontend.
- **Serialisasi `BIGINT` di Express:** Prisma memetakan kolom `bigint` PostgreSQL ke tipe JavaScript `bigint` yang ditolak oleh `JSON.stringify`. Seluruh DTO respons API mengonversi nilai uang secara eksplisit menggunakan `Number(...)` (presisi aman hingga `Number.MAX_SAFE_INTEGER`, jauh di atas batas transaksi rupiah).
- **Replay idempotency deterministik:** Kolom `sender_balance_after` dan `receiver_balance_after` diisi di dalam transaksi database yang sama sebelum `COMMIT`. Ketika request kembar masuk belakangan, server mengembalikan saldo historis saat transaksi asli terjadi, bukan saldo terbaru yang mungkin sudah berubah oleh transaksi lain.
