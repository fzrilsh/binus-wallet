# Panduan Kolaborasi — Binus Wallet

Dokumen ini mengatur standar kerja tim 5 orang pada repository `fzrilsh/binus-wallet` agar kolaborasi tetap rapi, aman, dan terjaga kualitasnya.

## 1. Alur Branch (GitHub Flow)

- **`main`** adalah satu-satunya branch permanen dan harus selalu dalam kondisi *buildable* serta *green*.
- **Dilarang push langsung ke `main`.** Seluruh perubahan wajib masuk melalui Pull Request (PR).
- Buat branch kerja dari `main` terbaru dengan format:
  `<type>/<TASK-ID>-<deskripsi-singkat>`
  Contoh:
  - `feat/BE-02-transfer-service`
  - `feat/FE-02-transfer-page`
  - `fix/BE-01-problem-details`
  - `test/TEST-02-double-pay`
  - `docs/D-06-adr`
  - `chore/S-05-docker-postgres`

## 2. Standar Commit & Judul PR (Conventional Commits)

Repository ini menggunakan **Squash and Merge**, sehingga **judul PR akan menjadi commit message di `main`**. Judul PR diverifikasi otomatis oleh CI (`PR Title Check`).

Format:
```text
<type>(<scope>): <ringkasan singkat dalam bahasa Inggris>
```

`type` yang diizinkan:
- `feat`: fitur baru
- `fix`: perbaikan bug
- `docs`: dokumentasi (`README`, ADR, OpenAPI, diagram)
- `test`: penambahan atau perbaikan test
- `refactor`: perubahan kode tanpa mengubah perilaku
- `chore`: setup repo, config, dependencies
- `ci`: perubahan GitHub Actions / workflow
- `build`: perubahan Dockerfile / script build

Contoh:
- `feat(transfer): implement idempotent transfer with row locking`
- `fix(auth): return 401 problem details on expired token`
- `test(transfer): add concurrent double-pay test T-02`

> **Penting:** Pastikan setiap anggota melakukan commit menggunakan akun GitHub pribadi masing-masing.

## 3. Aturan Pull Request & Code Review

1. **Ukuran PR:** Usahakan kecil dan fokus (< 400 baris perubahan bila memungkinkan).
2. **Minimum Approval:** Minimal **1 approval** dari reviewer + approval dari **Code Owner** area terkait.
3. **Tugas `special-case`:** Semua PR yang menyentuh kasus khusus transaksi (`TransferService`, `TopupService`, schema/migration saldo & idempotency) **wajib** diberi label `special-case` dan di-review oleh **P1 (Fazril)**.
4. **SLA Review:** Maksimal **24 jam** sejak PR dibuka (prioritaskan task di *critical path*).
5. **Konvensi Komentar Review:**
   - `blocker:` — wajib diperbaiki sebelum merge
   - `saran:` — opsional, perbaikan kualitas
   - `tanya:` — butuh penjelasan dari author
6. Seluruh thread komentar review wajib **resolved** dan seluruh CI check wajib **hijau** sebelum merge.

## 4. Kebijakan Keamanan & Rahasia

- **Jangan pernah** men-commit file `.env`, password database, JWT secret, atau kredensial apa pun ke repository.
- Gunakan `.env.example` sebagai template konfigurasi dengan nilai placeholder.
- GitHub Secret Scanning & Push Protection aktif pada repository ini.
