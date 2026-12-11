// Penjaga route: hanya boleh lewat kalau sudah login DAN role-nya cocok.
//   - belum login        -> ke /login (lewat RequireAuth)
//   - role tidak cocok   -> tampilkan halaman 403

import { Outlet } from 'react-router-dom'
import type { Role } from '../api/types'
import { useAuth } from './useAuth'
import { RequireAuth } from './RequireAuth'
import { ForbiddenPage } from '../pages/ForbiddenPage'

export function RequireRole({ role }: { role: Role }) {
  const { user } = useAuth()

  return <RequireAuth>{user?.role !== role ? <ForbiddenPage /> : <Outlet />}</RequireAuth>
}
