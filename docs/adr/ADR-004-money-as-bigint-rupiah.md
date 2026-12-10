# ADR-004: Penyimpanan Nilai Uang sebagai `BIGINT` Rupiah

| | |
|---|---|
| Status | Accepted |
| Tanggal | 2026-12-10 |
| Owner | Fazril (P1) |

## Konteks

Aplikasi dompet digital kampus memproses nominal top up, transfer, dan saldo dalam mata uang rupiah. Diperlukan representasi angka uang yang konsisten antara PostgreSQL, Prisma ORM, Express JSON API, dan TypeScript frontend.

## Keputusan

Seluruh kolom uang (`wallets.balance`, `transactions.amount`, `transactions.sender_balance_after`, `transactions.receiver_balance_after`) disimpan sebagai `BIGINT` PostgreSQL dalam satuan rupiah bulat (tanpa desimal). Pada layer DTO respons backend di Express, nilai `bigint` dari Prisma dikonversi secara eksplisit memakai `Number(...)` sebelum dikirim sebagai JSON.

## Alasan

- **Bebas galat pembulatan:** Tipe floating-point (`float`/`double`) rawan galat presisi biner (`0.1 + 0.2 !== 0.3`). Rupiah tidak membutuhkan pecahan sen untuk transaksi kampus.
- **Kapasitas aman dibanding `INT` 32-bit:** Batas maksimum integer 32-bit (~2,14 miliar) terlalu sempit untuk agregasi total saldo atau top up besar jangka panjang, sedangkan `BIGINT` (64-bit) menampung nilai sangat besar tanpa overflow.
- **Mencegah crash `JSON.stringify` di Node.js:** Prisma memetakan `BIGINT` PostgreSQL menjadi tipe primitif JavaScript `bigint`, yang melempar `TypeError: Do not know how to serialize a BigInt` saat masuk `res.json()`. Konversi eksplisit `Number(...)` pada layer DTO menjaga kompatibilitas JSON standar sekaligus tetap presisi penuh hingga `Number.MAX_SAFE_INTEGER` (sekitar 9 kuadriliun rupiah).

## Alternatif yang Ditolak

- **`DOUBLE PRECISION` / `REAL`:** Berisiko galat pembulatan saat penjumlahan dan pengurangan saldo berulang.
- **`DECIMAL` / `NUMERIC`:** Dikembalikan sebagai string atau objek `Prisma.Decimal` yang membutuhkan parsing manual di banyak titik padahal aplikasi tidak memakai nilai desimal.
- **`INTEGER` 32-bit:** Risiko overflow jika total saldo atau volume simulasi meningkat.

## Konsekuensi

- Validasi Zod di backend menolak input angka desimal (hanya menerima `Number.isInteger` dalam rentang aturan bisnis).
- Semua mapper DTO di backend wajib mengonversi kolom `bigint` dengan `Number(...)` sebelum mengembalikan respons HTTP.
