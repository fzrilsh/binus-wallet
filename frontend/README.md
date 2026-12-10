# Frontend Dompet Digital Kampus (React, TypeScript, Vite)

Direktori ini menyimpan aplikasi SPA frontend yang berkomunikasi dengan backend lewat REST API JSON.

## Struktur Target

```text
frontend/
├─ src/
│  ├─ api/          # Axios client, tipe hasil generate OpenAPI, parser error
│  ├─ auth/         # AuthContext, RequireAuth, RequireRole
│  ├─ components/   # Layout, Navbar, ErrorBanner, MoneyText, Pagination
│  ├─ pages/
│  │  ├─ user/      # DashboardPage, TransferPage, HistoryPage
│  │  ├─ admin/     # UsersPage, TopupPage, TransactionsPage
│  │  └─ ...        # LoginPage, ForbiddenPage, NotFoundPage
│  └─ utils/        # Format rupiah, format WIB, helper idempotency
└─ nginx.conf
```

## Pembagian Area

- Nathan (P4): skeleton Vite React TS, login dan route guard, tampilan error ProblemDetails, Dashboard dan Kirim Saldo, serta integrasi FE-BE.
- Theo (P5): halaman Riwayat dan seluruh halaman Admin.
