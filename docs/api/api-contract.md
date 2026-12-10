# Kontrak REST API Dompet Digital Kampus

| | |
|---|---|
| Proyek | Dompet Digital Kampus (Tema B: skenario klik dua kali) |
| Versi | 1.0 Final (10 Desember 2026) |
| Isi | Kontrak REST API antara frontend dan backend |
| Jumlah endpoint | 10 (E1 sampai E10) |
| Status | Siap review dan freeze oleh P1 (Fazril), P2 (Ufai), P4 (Nathan), dan P5 (Theo) |

---

## 1. Pendahuluan

Dokumen ini menjadi kontrak resmi antara frontend dan backend agar kedua tim bisa bekerja paralel tanpa menunggu satu sama lain. Setiap endpoint menjabarkan hak akses, validasi input, format respons sukses, dan seluruh skenario error.

Dua endpoint pengubah saldo (`E5` transfer dan `E8` top up) menjamin tiga kasus khusus Tema B:
1. Request pembayaran identik yang terkirim dua kali hanya memotong saldo satu kali (lihat [Bagian 6](#6-idempotency-key)).
2. Saldo tidak pernah bernilai negatif.
3. Transfer yang gagal di tengah transaksi tidak mengubah saldo pengirim.

---

## 2. Konvensi Umum

| Hal | Aturan |
|---|---|
| Base URL | `/api` (kecuali `/health`; Nginx di Docker mem-proxy `/api/*` dan `/health`) |
| Format data | JSON (`Content-Type: application/json`), penamaan field `camelCase` |
| Autentikasi | Header `Authorization: Bearer <token>` dari endpoint `E1` |
| ID | UUID v4, contoh `6f1c2b7e-8a3d-4f5e-9b1a-2c3d4e5f6a7b` |
| Uang | Bilangan bulat dalam rupiah tanpa desimal (`15000` berarti Rp15.000). Disimpan sebagai `BIGINT` di PostgreSQL dan dikonversi memakai `Number(...)` pada DTO backend |
| Waktu di respons | ISO-8601 UTC, contoh `2026-12-10T03:15:00Z`. Frontend menampilkannya dalam WIB (`Asia/Jakarta`) |
| Filter tanggal | Format `YYYY-MM-DD`, dihitung sebagai batas WIB inklusif |
| Paging | Query `page` (mulai 1, default 1) dan `pageSize` (default 20, maksimal 100) |
| Bentuk respons paging | `{ "items": [...], "page", "pageSize", "totalItems", "totalPages" }` |
| Urutan riwayat | Transaksi selalu diurutkan dari yang terbaru (`created_at DESC`) |
| Format error | ProblemDetails (RFC 9457), lihat [Bagian 8](#8-format-error-problemdetails) |

---

## 3. Autentikasi dan Hak Akses

Hak akses dibatasi berdasarkan prefix path. Identitas dan role selalu diambil dari payload JWT terverifikasi, bukan dari parameter URL atau body request.

| Prefix | Yang boleh memanggil | Keterangan |
|---|---|---|
| `/api/auth/*` | Publik (`/login`) dan akun login (`/me`) | Dipakai oleh `ADMIN` dan `USER` |
| `/api/me/*` | Khusus role `USER` | Data milik akun yang sedang login |
| `/api/admin/*` | Khusus role `ADMIN` | Seluruh fitur administrasi dan pemantauan |

Aturan penolakan akses:
- Tanpa token, token salah, atau token kedaluwarsa mengembalikan `401 UNAUTHENTICATED`.
- Token valid tetapi role tidak cocok dengan prefix mengembalikan `403 FORBIDDEN`.
- Akun `ADMIN` tidak memiliki wallet sehingga tidak boleh mengakses `/api/me/*`.

---

## 4. Ringkasan Endpoint

| No | Method | Path | Akses | Fungsi |
|---|---|---|---|---|
| E1 | POST | `/api/auth/login` | Publik | Login dan terbitkan JWT |
| E2 | GET | `/api/auth/me` | Login (`USER` / `ADMIN`) | Profil akun yang sedang login |
| E3 | GET | `/api/me/wallet` | `USER` | Saldo dompet sendiri |
| E4 | GET | `/api/me/recipients` | `USER` | Daftar calon penerima transfer |
| E5 | POST | `/api/me/transfers` | `USER` | Kirim saldo ke pengguna lain (`Idempotency-Key`) |
| E6 | GET | `/api/me/transactions` | `USER` | Riwayat transaksi sendiri (`IN`/`OUT`) |
| E7 | GET | `/api/admin/users` | `ADMIN` | Daftar pengguna dan saldonya |
| E8 | POST | `/api/admin/topups` | `ADMIN` | Top up saldo pengguna (`Idempotency-Key`) |
| E9 | GET | `/api/admin/transactions` | `ADMIN` | Semua transaksi dengan filter |
| E10 | GET | `/health` | Publik | Cek kesehatan server dan koneksi PostgreSQL |

---

## 5. Detail Endpoint

### E1: Login

`POST /api/auth/login` (Akses: Publik)

Body request:

| Field | Tipe | Wajib | Aturan |
|---|---|---|---|
| `username` | string | Ya | Tidak boleh kosong |
| `password` | string | Ya | Tidak boleh kosong |

```json
{ "username": "andi", "password": "User123!" }
```

Respons `200 OK`:

```json
{
  "accessToken": "eyJhbGciOi...",
  "expiresAt": "2026-12-10T11:00:00Z",
  "user": {
    "id": "<uuid>",
    "username": "andi",
    "fullName": "Andi Pratama",
    "role": "USER"
  }
}
```

Error:

| Status | Kode | Kapan |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Username atau password kosong |
| 401 | `INVALID_CREDENTIALS` | Username tidak ada, password salah, atau akun nonaktif (pesan sama agar username tidak bisa ditebak) |

---

### E2: Data Akun yang Sedang Login

`GET /api/auth/me` (Akses: Login `USER` atau `ADMIN`)

Dipanggil frontend saat halaman di-refresh untuk memastikan token masih valid dan membaca role akun.

Respons `200 OK`:

```json
{ "id": "<uuid>", "username": "andi", "fullName": "Andi Pratama", "role": "USER" }
```

Error: `401 UNAUTHENTICATED`.

---

### E3: Saldo Sendiri

`GET /api/me/wallet` (Akses: `USER`)

Respons `200 OK`:

```json
{ "walletId": "<uuid>", "balance": 150000, "updatedAt": "2026-12-10T03:15:00Z" }
```

Error: `401 UNAUTHENTICATED`, `403 FORBIDDEN`.

---

### E4: Cari Calon Penerima

`GET /api/me/recipients?search=kan` (Akses: `USER`)

Dipakai pada autocomplete penerima di halaman Kirim Saldo.

Query parameter:

| Parameter | Tipe | Wajib | Aturan |
|---|---|---|---|
| `search` | string | Tidak | Maksimal 50 karakter (setelah di-trim). Mencocokkan awal `username` atau bagian dari `fullName` secara case-insensitive. Jika `search` kosong atau tidak dikirim, endpoint tetap mengembalikan hingga 10 akun pertama |

Ketentuan hasil: maksimal 10 pengguna, urut `username` ascending, hanya akun aktif role `USER`, dan tidak termasuk akun pengirim sendiri. Saldo pengguna lain tidak pernah dikembalikan.

Respons `200 OK`:

```json
[
  { "id": "<uuid>", "username": "kantin", "fullName": "Kantin Kampus" }
]
```

Error: `400 VALIDATION_ERROR` (panjang `search` > 50), `401`, `403`.

---

### E5: Kirim Saldo

`POST /api/me/transfers` (Akses: `USER`, wajib header `Idempotency-Key`)

Header:

| Header | Wajib | Aturan |
|---|---|---|
| `Idempotency-Key` | Ya | UUID v4. Dibuat sekali oleh frontend saat klik Bayar dan dipakai ulang jika request dikirim ulang |

Body request:

| Field | Tipe | Wajib | Aturan |
|---|---|---|---|
| `recipientUserId` | UUID | Ya | Akun aktif role `USER`, bukan diri sendiri |
| `amount` | integer | Ya | `1` sampai `5.000.000` |
| `note` | string | Tidak | Maksimal 140 karakter (dinormalisasi `trim() \|\| null` untuk pembandingan replay) |

```http
POST /api/me/transfers
Authorization: Bearer <token>
Idempotency-Key: 6f1c2b7e-8a3d-4f5e-9b1a-2c3d4e5f6a7b
Content-Type: application/json

{ "recipientUserId": "<uuid-kantin>", "amount": 15000, "note": "Nasi goreng" }
```

Respons `201 Created` (transfer baru) atau `200 OK` dengan header `Idempotent-Replayed: true` (request kembar; `senderBalanceAfter` dikembalikan dari nilai tersimpan saat transaksi asli terjadi):

```json
{
  "transactionId": "<uuid>",
  "type": "TRANSFER",
  "amount": 15000,
  "note": "Nasi goreng",
  "recipient": { "id": "<uuid-kantin>", "username": "kantin", "fullName": "Kantin Kampus" },
  "senderBalanceAfter": 135000,
  "createdAt": "2026-12-10T03:15:00Z"
}
```

Error:

| Status | Kode | Kapan |
|---|---|---|
| 400 | `IDEMPOTENCY_KEY_MISSING` | Header `Idempotency-Key` tidak dikirim |
| 400 | `VALIDATION_ERROR` | Field tidak valid atau `Idempotency-Key` bukan UUID |
| 400 | `SELF_TRANSFER` | Penerima sama dengan pengirim |
| 401 / 403 | `UNAUTHENTICATED` / `FORBIDDEN` | Masalah token atau role bukan `USER` |
| 404 | `RECIPIENT_NOT_FOUND` | Penerima tidak ditemukan, nonaktif, atau bukan role `USER` |
| 422 | `INSUFFICIENT_BALANCE` | Saldo pengirim kurang dari `amount`. Saldo tidak berubah dan transaksi tidak tercatat |
| 422 | `IDEMPOTENCY_KEY_REUSED` | `Idempotency-Key` sama dipakai dengan penerima, nominal, atau catatan berbeda |

---

### E6: Riwayat Transaksi Sendiri

`GET /api/me/transactions?page=1&pageSize=20` (Akses: `USER`)

Menampilkan semua transaksi yang melibatkan dompet pengirim atau penerima akun login, urut terbaru. Halaman Dashboard memanggil endpoint ini dengan `pageSize=5`.

Respons `200 OK`:

```json
{
  "items": [
    {
      "transactionId": "<uuid>",
      "type": "TRANSFER",
      "direction": "OUT",
      "amount": 15000,
      "counterparty": { "id": "<uuid>", "username": "kantin", "fullName": "Kantin Kampus" },
      "note": "Nasi goreng",
      "createdAt": "2026-12-10T03:15:00Z"
    },
    {
      "transactionId": "<uuid>",
      "type": "TOPUP",
      "direction": "IN",
      "amount": 200000,
      "counterparty": null,
      "note": "Setor tunai loket",
      "createdAt": "2026-12-09T02:00:00Z"
    }
  ],
  "page": 1,
  "pageSize": 20,
  "totalItems": 2,
  "totalPages": 1
}
```

- `direction`: `OUT` jika dompet sendiri sebagai pengirim, `IN` jika dompet sendiri sebagai penerima.
- `counterparty`: lawan transaksi (`null` untuk `TOPUP`).

Error: `400 VALIDATION_ERROR` (paging tidak valid), `401`, `403`.

---

### E7: Daftar Pengguna dan Saldo

`GET /api/admin/users?search=&page=1&pageSize=20` (Akses: `ADMIN`)

Dipakai di halaman Daftar Pengguna dan dropdown pemilih target pada halaman Top Up.

Query parameter: `search` (opsional, maks. 50 karakter, cocok ke `username` atau `fullName`), `page`, `pageSize`.

Respons `200 OK`:

```json
{
  "items": [
    {
      "id": "<uuid>",
      "username": "andi",
      "fullName": "Andi Pratama",
      "role": "USER",
      "isActive": true,
      "balance": 135000
    }
  ],
  "page": 1,
  "pageSize": 20,
  "totalItems": 4,
  "totalPages": 1
}
```

`balance` bernilai `null` untuk akun `ADMIN` karena admin tidak memiliki dompet.

Error: `400 VALIDATION_ERROR`, `401`, `403`.

---

### E8: Top Up Saldo Pengguna

`POST /api/admin/topups` (Akses: `ADMIN`, wajib header `Idempotency-Key`)

Body request:

| Field | Tipe | Wajib | Aturan |
|---|---|---|---|
| `userId` | UUID | Ya | Akun aktif role `USER` |
| `amount` | integer | Ya | `1.000` sampai `10.000.000` |
| `note` | string | Tidak | Maksimal 140 karakter |

```json
{ "userId": "<uuid-andi>", "amount": 200000, "note": "Setor tunai loket" }
```

Respons `201 Created` (top up baru) atau `200 OK` dengan header `Idempotent-Replayed: true` (mengembalikan `receiver_balance_after` tersimpan sebagai `balanceAfter`):

```json
{
  "transactionId": "<uuid>",
  "type": "TOPUP",
  "amount": 200000,
  "note": "Setor tunai loket",
  "user": { "id": "<uuid-andi>", "username": "andi", "fullName": "Andi Pratama" },
  "balanceAfter": 335000,
  "createdAt": "2026-12-09T02:00:00Z"
}
```

Error:

| Status | Kode | Kapan |
|---|---|---|
| 400 | `IDEMPOTENCY_KEY_MISSING` | Header `Idempotency-Key` tidak dikirim |
| 400 | `VALIDATION_ERROR` | Field tidak valid atau `Idempotency-Key` bukan UUID |
| 401 / 403 | `UNAUTHENTICATED` / `FORBIDDEN` | Masalah token atau role bukan `ADMIN` |
| 404 | `USER_NOT_FOUND` | Target user tidak ada, nonaktif, atau ber-role `ADMIN` |
| 422 | `IDEMPOTENCY_KEY_REUSED` | `Idempotency-Key` sama dipakai untuk target user, nominal, atau catatan berbeda |

---

### E9: Semua Transaksi

`GET /api/admin/transactions?type=TRANSFER&userId=&from=2026-12-01&to=2026-12-10&page=1&pageSize=20` (Akses: `ADMIN`)

Query parameter (semua opsional):

| Parameter | Tipe | Aturan |
|---|---|---|
| `type` | string | `TRANSFER` atau `TOPUP` |
| `userId` | UUID | Mencocokkan transaksi dengan kondisi `OR` pada wallet pengirim milik `userId`, wallet penerima milik `userId`, atau `initiatedByUserId = userId` agar transaksi `TOPUP` tetap muncul |
| `from`, `to` | tanggal | `YYYY-MM-DD`, WIB inklusif. Backend memetakan filter tanggal ke interval half-open `[from 00:00:00+07:00, nextDay(to) 00:00:00+07:00)`. `from` tidak boleh lebih besar dari `to` |
| `page`, `pageSize` | integer | Lihat [Bagian 2](#2-konvensi-umum) |

Respons `200 OK`:

```json
{
  "items": [
    {
      "transactionId": "<uuid>",
      "type": "TRANSFER",
      "amount": 15000,
      "sender": { "id": "<uuid>", "username": "andi", "fullName": "Andi Pratama" },
      "receiver": { "id": "<uuid>", "username": "kantin", "fullName": "Kantin Kampus" },
      "initiatedBy": { "id": "<uuid>", "username": "andi" },
      "note": "Nasi goreng",
      "createdAt": "2026-12-10T03:15:00Z"
    }
  ],
  "page": 1,
  "pageSize": 20,
  "totalItems": 40,
  "totalPages": 2
}
```

Untuk transaksi `TOPUP`, `sender` bernilai `null` dan `initiatedBy` berisi akun admin yang melakukan top up.

Error: `400 VALIDATION_ERROR`, `401`, `403`.

---

### E10: Health Check

`GET /health` (Akses: Publik, juga di-proxy oleh Nginx)

Memastikan proses Express berjalan dan PostgreSQL merespons query ringan `SELECT 1`.

| Status | Respons |
|---|---|
| 200 | `{ "status": "ok", "database": "up" }` |
| 503 | `{ "status": "error", "database": "down" }` |

---

## 6. Idempotency Key

| Situasi | Hasil |
|---|---|
| Key baru | Diproses normal -> `201 Created` |
| Key sama, isi sama (target, nominal, catatan setelah trim) | Tidak memotong/menambah saldo ulang. Mengembalikan hasil transaksi asli -> `200 OK` + header `Idempotent-Replayed: true` |
| Key sama, isi berbeda | Ditolak -> `422 IDEMPOTENCY_KEY_REUSED` |
| Header `Idempotency-Key` tidak dikirim | Ditolak -> `400 IDEMPOTENCY_KEY_MISSING` |
| Dua request dengan key sama datang bersamaan | Unique constraint di PostgreSQL menahan transaksi kedua sampai transaksi pertama selesai, lalu mengembalikan replay `200 OK` |

Ketentuan:
- Key berlaku unik per `initiated_by_user_id`.
- Jika transaksi gagal (misalnya `INSUFFICIENT_BALANCE` atau error tengah jalan sebelum commit), transaksi di-rollback sehingga key tidak tercatat dan boleh dipakai ulang untuk percobaan berikutnya.
- Frontend membuat UUID baru hanya setelah transaksi sukses atau saat pengguna mengubah isi form.

---

## 7. Kode Status dan Kode Error

| Status | Arti | Kode Error (`code`) |
|---|---|---|
| 200 | Berhasil atau replay idempotency | - |
| 201 | Transfer atau top up baru berhasil dibuat | - |
| 400 | Input atau header tidak valid | `VALIDATION_ERROR`, `IDEMPOTENCY_KEY_MISSING`, `SELF_TRANSFER` |
| 401 | Belum login, token tidak valid, atau login gagal | `UNAUTHENTICATED`, `INVALID_CREDENTIALS` |
| 403 | Sudah login tetapi role tidak diizinkan | `FORBIDDEN` |
| 404 | Penerima atau user target tidak ditemukan | `RECIPIENT_NOT_FOUND`, `USER_NOT_FOUND` |
| 422 | Melanggar aturan bisnis | `INSUFFICIENT_BALANCE`, `IDEMPOTENCY_KEY_REUSED` |
| 429 | Rate limit terlampaui (bonus) | `RATE_LIMITED` |
| 500 | Kesalahan tak terduga; transaksi DB di-rollback | `INTERNAL_ERROR` |
| 503 | Database tidak bisa dihubungi pada `/health` | - |

---

## 8. Format Error (ProblemDetails)

Semua respons error memakai `Content-Type: application/problem+json` (RFC 9457) dengan field tambahan `code`. Frontend menampilkan isi `detail` ke pengguna.

```json
{
  "type": "about:blank",
  "title": "Saldo tidak cukup",
  "status": 422,
  "detail": "Saldo kamu Rp10.000, kurang untuk transfer Rp15.000.",
  "code": "INSUFFICIENT_BALANCE"
}
```

Error validasi Zod menyertakan objek `errors`:

```json
{
  "type": "about:blank",
  "title": "Input tidak valid",
  "status": 400,
  "detail": "Periksa kembali isian kamu.",
  "code": "VALIDATION_ERROR",
  "errors": {
    "amount": ["Nominal minimal Rp1 dan maksimal Rp5.000.000"]
  }
}
```

Respons error tidak boleh membocorkan stack trace atau detail query database.

---

## 9. Ringkasan Alur Service Transaksi (Express 5 + Prisma 7)

Seluruh langkah modifikasi saldo pada `TransferService` (`E5`) berjalan di dalam satu interactive transaction Prisma (`{ timeout: 15000, maxWait: 10000 }`), sedangkan penanganan unique violation (`P2002` / PG `23505`) untuk replay dan retry deadlock (`P2034` / PG `40P01`) diletakkan di luar `$transaction` (karena PostgreSQL menandai transaksi aborted pada error SQL pertama):

1. Validasi payload Zod dan header `Idempotency-Key`, cek penerima aktif role `USER` dan bukan diri sendiri.
2. Buka loop retry deadlock (maksimal 3 percobaan) di luar `$transaction`.
3. Di dalam `prisma.$transaction`:
   - `INSERT` ke `transactions` dengan `idempotency_key` terlebih dahulu.
   - Kunci kedua dompet urut `id` ascending: `SELECT id FROM wallets WHERE id IN ($1, $2) ORDER BY id FOR UPDATE`.
   - Debit atomic: `UPDATE wallets SET balance = balance - $amount, updated_at = NOW() WHERE id = $senderWalletId AND balance >= $amount RETURNING balance`. Jika 0 baris berubah, lempar `InsufficientBalanceError` (`422`).
   - Panggil `faultInjector.hit('Transfer.AfterDebit')`.
   - Kredit atomic: `UPDATE wallets SET balance = balance + $amount, updated_at = NOW() WHERE id = $receiverWalletId RETURNING balance`.
   - Update `sender_balance_after` dan `receiver_balance_after` pada baris transaksi sebelum `COMMIT`.
4. Di luar `$transaction`: jika catch `P2002`/`23505`, baca transaksi lama berdasarkan `(initiated_by_user_id, idempotency_key)` lalu kembalikan `200 OK` + `Idempotent-Replayed: true` (atau `422 IDEMPOTENCY_KEY_REUSED` jika payload berbeda). Jika catch `P2034`/`40P01`, ulangi transaksi.

`TopupService` (`E8`) memakai pola idempotency dan penyimpanan `receiver_balance_after` yang sama tanpa langkah debit pengirim.

---

## 10. Sinkronisasi Tipe OpenAPI dan Pemakaian Halaman

- Backend mempublikasikan OpenAPI spec ke `docs/api/openapi.json` (`BE-05`).
- Frontend meng-generate tipe TypeScript memakai `openapi-typescript` ke `frontend/src/api/types.gen.ts` agar struktur request/response selalu sinkron.

| Halaman | Role | Endpoint yang Dipakai |
|---|---|---|
| Login | Semua | `E1`, lalu `E2` saat halaman di-refresh |
| Dashboard | `USER` | `E3`, `E6` (`pageSize=5`) |
| Kirim Saldo | `USER` | `E4`, `E5` |
| Riwayat | `USER` | `E6` |
| Daftar Pengguna | `ADMIN` | `E7` |
| Top Up | `ADMIN` | `E7` (memilih target user), `E8` |
| Semua Transaksi | `ADMIN` | `E9` |
