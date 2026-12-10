# Kebijakan Keamanan Binus Wallet

## Menjaga Kredensial dan File Lingkungan

1. Jangan commit file `.env`, password database asli, private key, atau `JWT_SECRET` ke repository Git.
2. Simpan seluruh variabel sensitif hanya di file `.env` lokal (sudah diabaikan oleh `.gitignore`), dan catat daftar variabelnya dengan nilai placeholder di `.env.example`.
3. Akun demo pada seeder (`admin`, `andi`, `budi`, `kantin`) hanya dipakai untuk pengujian lokal dan akan didokumentasikan di `README.md`.

## Pelaporan Bug atau Celah Keamanan

Jika kamu menemukan bug atau celah keamanan (misalnya potensi race condition, bypass cek role, stack trace bocor ke respons API, atau rahasia yang tidak sengaja ter-commit):
- Buat GitHub Issue lewat template Bug Report untuk bug fungsional non-sensitif.
- Hubungi langsung Tech Lead (Fazril, P1, `@fzrilsh`) untuk penanganan cepat dan rotasi kredensial jika menyangkut data rahasia.
