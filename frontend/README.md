# Frontend — Binus Wallet (React + TypeScript + Vite)

Direktori ini berisi aplikasi SPA frontend yang berkomunikasi dengan backend melalui REST API JSON.

## Struktur Target

```text
frontend/
├─ src/
│  ├─ api/          # Axios client, OpenAPI generated types, error parser
│  ├─ auth/         # AuthContext, RequireAuth, RequireRole
│  ├─ components/   # Layout, Navbar, ErrorBanner, MoneyText, Pagination
│  ├─ pages/
│  │  ├─ user/      # DashboardPage, TransferPage, HistoryPage
│  │  ├─ admin/     # UsersPage, TopupPage, TransactionsPage
│  │  └─ ...        # LoginPage, ForbiddenPage, NotFoundPage
│  └─ utils/        # Format rupiah, format WIB, idempotency helper
└─ nginx.conf
```

## Kepemilikan Area
- **P4 (Nathan):** Skeleton Vite React TS, login & role guard, error handling ProblemDetails, Dashboard & Kirim Saldo, integrasi FE–BE.
- **P5 (Theo):** Halaman Riwayat & semua halaman Admin.
