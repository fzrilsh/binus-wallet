# Security Policy

## Handling Secrets and Environment Files

1. Never commit `.env` files, real database passwords, private keys, or `JWT_SECRET` values to this repository.
2. Keep all sensitive values in a local `.env` file (ignored via `.gitignore`), and document required keys with placeholder values in `.env.example`.
3. Demo accounts in the seed script (`admin`, `andi`, `budi`, `kantin`) are for local testing only and are documented in `README.md`.

## Reporting a Bug or Vulnerability

- For non-sensitive functional bugs, open a GitHub Issue using the Bug Report template.
- For security issues (such as race conditions, role authorization bypasses, leaked stack traces, or accidentally committed secrets), contact the Tech Lead directly (Fazril, P1, `@fzrilsh`) so the team can patch the issue and rotate credentials immediately.
