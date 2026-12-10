# ADR-003: Strategi Idempotency dan Transaksi Saldo Aman

| | |
|---|---|
| Status | Accepted |
| Tanggal | 2026-12-10 |
| Owner | Fazril (P1) |

## Konteks

Tema B menuntut tiga jaminan inti pada fitur transfer (`POST /api/me/transfers`) dan top up (`POST /api/admin/topups`):
1. Request pembayaran identik yang terkirim dua kali (berurutan maupun bersamaan di milidetik yang sama) hanya memotong saldo satu kali.
2. Saldo tidak boleh pernah minus, termasuk ketika dua transfer berbeda saling berebut saldo yang sama.
3. Kegagalan di tengah proses transaksi harus mengembalikan saldo pengirim seperti semula.

## Keputusan

Menegakkan seluruh jaminan di level PostgreSQL dengan urutan dan mekanisme berikut:
1. **Insert-first idempotency:** Frontend mengirim UUID unik pada header `Idempotency-Key`. Di dalam `prisma.$transaction`, backend langsung melakukan `INSERT` ke `transactions` yang dilindungi constraint `UNIQUE (initiated_by_user_id, idempotency_key)` sebelum menyentuh tabel `wallets`.
2. **Penguncian dompet deterministik:** Kedua baris `wallets` dikunci dengan `SELECT id FROM wallets WHERE id IN ($1, $2) ORDER BY id FOR UPDATE` agar transfer A->B dan B->A yang berjalan bersamaan tidak saling deadlock.
3. **Debit atomic bersyarat + defense in depth:** Saldo pengirim dipotong lewat `UPDATE wallets SET balance = balance - $amount, updated_at = NOW() WHERE id = $senderWalletId AND balance >= $amount RETURNING balance`. Jika 0 baris berubah, transaksi di-rollback dengan `422 INSUFFICIENT_BALANCE`. Tabel `wallets` juga dilindungi constraint `CHECK (balance >= 0)`.
4. **Snapshot saldo untuk replay:** Kolom `sender_balance_after` dan `receiver_balance_after` diperbarui di dalam transaksi yang sama sebelum `COMMIT` agar replay `200 OK` (`Idempotent-Replayed: true`) selalu mengembalikan angka yang sama.
5. **Penanganan error PostgreSQL di luar `$transaction`:** Catch unique violation (`P2002` / PG `23505`) untuk jalur replay dan loop retry deadlock (`P2034` / PG `40P01`, maks. 3x) diletakkan di luar `prisma.$transaction(...)` dengan `{ timeout: 15000, maxWait: 10000 }`, karena satu error SQL di PostgreSQL langsung membuat transaksi aktif masuk status aborted (`25P02`).
6. **Fault injection hook:** `IFaultInjector` (`NoOpFaultInjector` di produksi) dipasang tepat setelah debit untuk membuktikan rollback penuh pada integration test `T-06`.

## Alasan

Menaruh `INSERT` transaksi paling awal membuat request kembaran langsung tertahan di level database sebelum memotong saldo. Menggabungkan cek dan potong saldo dalam satu query `UPDATE ... WHERE balance >= amount RETURNING balance` menghilangkan celah race condition antara pembacaan saldo dan pembaruan saldo.

## Alternatif yang Ditolak

- **`SELECT` saldo dulu lalu `UPDATE` di kode TypeScript:** Rentan race condition ketika dua request berbeda membaca saldo yang sama sebelum salah satunya melakukan commit.
- **Lock di memori proses Node.js:** Gagal bila API dijalankan dalam lebih dari satu instance.
- **Menonaktifkan tombol Bayar di frontend saja:** Tidak melindungi backend dari retry jaringan, double-submit HTTP, atau panggilan langsung via Postman/curl.
- **Menyimpan idempotency key hanya di Redis:** Redis dan PostgreSQL tidak berada dalam satu transaksi atomik; jika Redis restart atau gagal setelah commit DB, jaminan idempotency hilang.
- **Isolation level `SERIALIZABLE` untuk seluruh query:** Memicu error serialisasi lebih sering bahkan pada transaksi yang tidak saling bertabrakan; `READ COMMITTED` dengan `FOR UPDATE` dan update bersyarat sudah cukup dan lebih mudah diprediksi.

## Konsekuensi

- Request kembaran yang datang bersamaan akan menunggu transaksi pertama selesai hingga batas `timeout: 15000`, lalu masuk jalur replay `200 OK` tanpa memotong saldo lagi.
- Transaksi yang gagal di-rollback dan tidak menyisakan baris di `transactions`, sehingga key yang sama boleh dipakai untuk mencoba ulang transaksi yang gagal.
