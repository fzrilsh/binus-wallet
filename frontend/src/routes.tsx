// Daftar semua halaman (route) aplikasi.

import { Navigate, Route, Routes } from 'react-router-dom'
import { homePathFor, useAuth } from './auth/useAuth'
import { RequireRole } from './auth/RequireRole'
import { AppLayout } from './components/AppLayout'
import { Loading } from './components/Loading'
import { LoginPage } from './pages/LoginPage'
import { ForbiddenPage } from './pages/ForbiddenPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { DashboardPage } from './pages/user/DashboardPage'
import { TransferPage } from './pages/user/TransferPage'
import { HistoryPage } from './pages/user/HistoryPage'
import { UsersPage } from './pages/admin/UsersPage'
import { TopupPage } from './pages/admin/TopupPage'
import { AdminTransactionsPage } from './pages/admin/AdminTransactionsPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/403" element={<ForbiddenPage />} />

      {/* Halaman USER (mahasiswa) */}
      <Route path="/app" element={<RequireRole role="USER" />}>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="transfer" element={<TransferPage />} />
          <Route path="history" element={<HistoryPage />} />
        </Route>
      </Route>

      {/* Halaman ADMIN */}
      <Route path="/admin" element={<RequireRole role="ADMIN" />}>
        <Route element={<AppLayout />}>
          <Route index element={<UsersPage />} />
          <Route path="topup" element={<TopupPage />} />
          <Route path="transactions" element={<AdminTransactionsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

/** "/" -> arahkan ke halaman utama sesuai role, atau ke login. */
function HomeRedirect() {
  const { user, initializing } = useAuth()
  if (initializing) return <Loading />
  return <Navigate to={user ? homePathFor(user) : '/login'} replace />
}
