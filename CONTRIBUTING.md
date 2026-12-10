# Panduan Kolaborasi Dompet Digital Kampus

Dokumen ini mengatur alur branch, format Pull Request, dan aturan review tim lima orang di repository `fzrilsh/dompet-digital-kampus`.

## 1. Alur Branch (GitHub Flow)

`main` adalah satu-satunya branch permanen dan harus selalu bisa di-build serta lolos CI. Push langsung ke `main` dinonaktifkan, jadi setiap perubahan harus masuk lewat Pull Request (PR).

Buat branch kerja dari `main` terbaru dengan format `<type>/<TASK-ID>-<deskripsi-singkat>`:
- `feat/BE-02-transfer-service`
- `feat/FE-02-transfer-page`
- `fix/BE-01-problem-details`
- `test/TEST-02-double-pay`
- `docs/D-06-adr`
- `chore/S-05-docker-postgres`

## 2. Standar Commit dan Judul PR (Conventional Commits)

Repository ini memakai Squash and Merge, sehingga judul PR menjadi pesan commit di `main`. Workflow `PR Title Check` memvalidasi judul PR secara otomatis.

Gunakan format `<type>(<scope>): <ringkasan singkat dalam bahasa Inggris>` dengan pilihan `type`:
- `feat`: fitur baru
- `fix`: perbaikan bug
- `docs`: dokumentasi (`README`, ADR, OpenAPI, diagram)
- `test`: penambahan atau perbaikan test
- `refactor`: perapihan kode tanpa mengubah perilaku
- `chore`: pengaturan repo, config, atau dependencies
- `ci`: perubahan workflow GitHub Actions
- `build`: perubahan Dockerfile atau skrip build

Contoh:
- `feat(transfer): implement idempotent transfer with row locking`
- `fix(auth): return 401 problem details on expired token`
- `test(transfer): add concurrent double-pay test T-02`

Pastikan setiap anggota commit menggunakan akun GitHub pribadi masing-masing.

## 3. Aturan Pull Request dan Code Review

1. Usahakan satu PR tetap kecil dan fokus (sebaiknya di bawah 400 baris perubahan).
2. Setiap PR butuh minimal satu approval dari anggota tim serta approval dari Code Owner area yang diubah.
3. PR yang menyentuh transaksi, saldo, atau idempotency (`TransferService`, `TopupService`, maupun schema/migration Prisma) harus diberi label `special-case` dan di-review oleh Fazril (P1).
4. Review PR diselesaikan maksimal dalam 24 jam sejak dibuka, dengan prioritas pada task jalur kritis.
5. Awali komentar review dengan label berikut agar statusnya jelas:
   - `blocker:` harus diperbaiki sebelum merge
   - `saran:` usulan perbaikan yang bersifat opsional
   - `tanya:` butuh klarifikasi dari penulis PR
6. Semua thread komentar harus berstatus resolved dan seluruh check CI harus hijau sebelum merge.

## 4. Menjaga Kredensial dan Rahasia

Jangan commit file `.env`, password database, JWT secret, atau kredensial apa pun ke repository. Simpan konfigurasi sensitif di `.env` lokal dan perbarui `.env.example` memakai nilai placeholder jika menambah variabel baru. GitHub Secret Scanning dan Push Protection aktif di repo ini.
