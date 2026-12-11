# Frontend Dompet Digital Kampus (React, TypeScript, Vite)

Aplikasi SPA yang berkomunikasi dengan backend Express lewat REST API JSON sesuai [`docs/api/api-contract.md`](../docs/api/api-contract.md).

Stack: React 19, TypeScript, Vite, React Router, TanStack Query, Axios, ESLint, Prettier. Mock API memakai MSW, jadi frontend bisa jalan tanpa backend.

## Cara Menjalankan

Butuh Node.js 24 LTS (minimal 22.12) dan npm.

```bash
cd frontend
npm install
npm run dev
```

Buka http://localhost:5173

Saat `npm run dev`, mock API (MSW) menyala secara default. Akun mock:

| Username | Password    | Role  |
| -------- | ----------- | ----- |
| andi     | `User123!`  | USER  |
| budi     | `User123!`  | USER  |
| kantin   | `User123!`  | USER  |
| admin    | `Admin123!` | ADMIN |

Password di atas hanya berlaku di mode mock. Data mock disimpan di memori, jadi kembali ke awal setiap halaman di-refresh.

## Mock vs Backend Asli

Salin `.env.example` menjadi `.env` (file `.env` tidak ikut di-commit), lalu ubah nilainya:

```bash
cp .env.example .env
```

```
VITE_USE_MOCK=false                      # true = mock (MSW), false = backend Express
VITE_BACKEND_URL=http://localhost:8080   # alamat backend Express saat mock dimatikan
VITE_API_BASE_URL=/api                   # prefix URL yang dipanggil Axios
```

Saat mock mati, Vite meneruskan request `/api/*` dan `/health` ke `VITE_BACKEND_URL` (proxy), jadi tidak ada masalah CORS saat development. Saat aplikasi berjalan di Docker, tugas proxy ini dipegang Nginx. Restart `npm run dev` setelah mengubah `.env`.

Build production (`npm run build`) tidak pernah memakai mock.

## Script

| Perintah               | Fungsi                                    |
| ---------------------- | ----------------------------------------- |
| `npm run dev`          | Jalankan development server               |
| `npm run build`        | Cek tipe lalu build production ke `dist/` |
| `npm run typecheck`    | Cek tipe TypeScript saja                  |
| `npm run lint`         | Cek kode dengan ESLint                    |
| `npm run format`       | Rapikan format kode dengan Prettier       |
| `npm run format:check` | Cek format tanpa mengubah file            |

Sebelum membuka PR, pastikan `npm run build`, `npm run lint`, dan `npm run format:check` lulus.

## Struktur Folder

```text
src/
├─ main.tsx              # titik awal: nyalakan mock (kalau aktif), pasang QueryClient + Router + Auth
├─ App.tsx               # membungkus routes.tsx
├─ routes.tsx            # daftar semua route
├─ config.ts             # USE_MOCK
├─ styles.css            # styling polos
├─ api/
│  ├─ types.ts           # tipe request/response sesuai kontrak API
│  ├─ client.ts          # Axios instance: token, ProblemDetails -> ApiError, 401 -> sesi berakhir, 403 -> /403
│  ├─ errors.ts          # parseApiError(): error -> { message, code, fieldErrors }
│  ├─ endpoints.ts       # satu fungsi per endpoint E1-E10
│  ├─ queries.ts         # hook TanStack Query (useMyWallet, useCreateTransfer, dst.)
│  └─ queryClient.ts     # aturan default retry/cache
├─ auth/
│  ├─ tokenStorage.ts    # simpan/hapus token di localStorage
│  ├─ AuthContext.tsx    # <AuthProvider>
│  ├─ useAuth.ts         # useAuth(): user, login(), logout()
│  ├─ RequireAuth.tsx    # penjaga route: belum login -> /login
│  └─ RequireRole.tsx    # penjaga route: role salah -> 403
├─ components/           # AppLayout, ErrorBanner, ConfirmDialog, MoneyText, Pagination, Loading, PlaceholderPage
├─ pages/
│  ├─ LoginPage, ForbiddenPage (403), NotFoundPage (404)
│  ├─ user/              # DashboardPage, TransferPage (P4), HistoryPage (P5)
│  └─ admin/             # UsersPage, TopupPage, AdminTransactionsPage (P5)
├─ mocks/                # data palsu + handler MSW untuk E1-E10
└─ utils/                # format Rupiah & WIB, idempotency key, useDebouncedValue
```

## Route

| Path                  | Role  | Halaman         | Endpoint              |
| --------------------- | ----- | --------------- | --------------------- |
| `/login`              | -     | Login           | E1, E2                |
| `/app`                | USER  | Dashboard       | E3, E6 (`pageSize=5`) |
| `/app/transfer`       | USER  | Kirim saldo     | E4, E5                |
| `/app/history`        | USER  | Riwayat         | E6                    |
| `/admin`              | ADMIN | Daftar pengguna | E7                    |
| `/admin/topup`        | ADMIN | Top up          | E7, E8                |
| `/admin/transactions` | ADMIN | Semua transaksi | E9                    |

Membuka halaman dengan role yang salah menampilkan halaman 403. Kapan pun backend membalas 401, token dihapus dan pengguna kembali ke login dengan pesan "Sesi berakhir".

## Cara Mengambil Data di Halaman Baru

Pakai hook dari `src/api/queries.ts`, jangan `useEffect` + `fetch` manual:

```tsx
import { useMyTransactions } from '../../api/queries'
import { ErrorBanner } from '../../components/ErrorBanner'
import { Loading } from '../../components/Loading'

const [page, setPage] = useState(1)
const history = useMyTransactions(page, 20)

if (history.isPending) return <Loading />
if (history.isError) return <ErrorBanner error={history.error} onRetry={() => history.refetch()} />
// history.data.items, history.data.totalPages, ...
```

`<ErrorBanner>` selalu menampilkan `detail` dari ProblemDetails backend. Contoh lengkap ada di `pages/user/DashboardPage.tsx`.

## Alur Kirim Saldo (Idempotency-Key)

1. Key (UUID v4) dibuat saat tombol **Bayar** diklik.
2. Form dan tombol dinonaktifkan selama proses.
3. Gagal jaringan: TanStack Query mengirim ulang dengan key **yang sama**, maksimal 2 kali.
4. Key di-reset hanya setelah sukses atau saat isi form diubah.
5. Error dari backend (400/404/422): tampilkan `detail`, form tetap terisi.

Untuk tes di mode mock, isi kolom **Catatan** dengan:

- `gagal-jaringan`: percobaan pertama gagal jaringan, lalu sukses (tes retry, saldo hanya terpotong sekali)
- `sesi-habis`: backend membalas 401 (tes kembali ke login)
- nominal lebih besar dari saldo: 422 `INSUFFICIENT_BALANCE`

## Tipe API

Tipe di `src/api/types.ts` ditulis manual mengikuti kontrak API v1.0. Setelah backend mempublikasikan `docs/api/openapi.json` (`BE-05`), tipe ini bisa diganti hasil generate `openapi-typescript` ke `src/api/types.gen.ts`.

## Pembagian Area

- Nathan (P4): skeleton Vite React TS, login dan route guard, tampilan error ProblemDetails, Dashboard dan Kirim Saldo, serta integrasi FE-BE.
- Theo (P5): halaman Riwayat dan seluruh halaman Admin.
