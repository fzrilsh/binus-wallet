# Security Policy — Binus Wallet

## Kebijakan Pengelolaan Rahasia (Secret Hygiene)

1. **Dilarang keras** melakukan commit file `.env`, password database asli, private key, atau `JWT_SECRET` produksi/demo ke repository Git.
2. Seluruh variabel sensitif hanya disimpan di `.env` lokal (yang sudah masuk `.gitignore`) dan didokumentasikan strukturnya di `.env.example`.
3. Kredensial akun demo (`admin`, `andi`, `budi`, `kantin`) di seeder bersifat non-rahasia khusus pengujian lokal dan akan didokumentasikan di `README.md`.

## Pelaporan Bug atau Celah Keamanan

Jika menemukan celah keamanan (misalnya potensi *race condition*, bypass otorisasi role, kebocoran stack trace, atau rahasia yang tidak sengaja ter-commit):
- Buat GitHub Issue dengan template **Bug Report** (untuk bug fungsional non-sensitif), atau
- Hubungi langsung Tech Lead (**P1 — Fazril**, `@fzrilsh`) untuk penanganan segera dan rotasi kredensial bila menyangkut rahasia.
