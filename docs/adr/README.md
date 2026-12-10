# Architecture Decision Records (ADR)

Dokumen di direktori ini mencatat keputusan teknis utama pada proyek **Dompet Digital Kampus**, alasan pemilihan di balik setiap keputusan, serta alternatif yang ditolak. Catatan ini menjadi bahan langsung untuk dokumen arsitektur PDF (`DOC-01`).

| ID | Judul | Status | Tanggal |
|---|---|---|---|
| [ADR-001](ADR-001-tech-stack.md) | Pemilihan Tech Stack (Express 5, TypeScript, Prisma 7, PostgreSQL Docker, React Vite) | Accepted | 2026-12-10 |
| [ADR-002](ADR-002-jwt-stateless-auth.md) | Autentikasi Stateless dengan JWT Bearer | Accepted | 2026-12-10 |
| [ADR-003](ADR-003-idempotency-strategy.md) | Strategi Idempotency dan Transaksi Saldo Aman | Accepted | 2026-12-10 |
| [ADR-004](ADR-004-money-as-bigint-rupiah.md) | Penyimpanan Nilai Uang sebagai `BIGINT` Rupiah | Accepted | 2026-12-10 |
| [ADR-005](ADR-005-integration-testing-testcontainers.md) | Integration Testing dengan PostgreSQL Asli lewat Testcontainers | Accepted | 2026-12-10 |
