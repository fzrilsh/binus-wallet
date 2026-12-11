// Penjaga route: hanya boleh lewat kalau sudah login. Belum login -> ke /login.

import type { ReactNode } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from './useAuth'
import { Loading } from '../components/Loading'

export function RequireAuth({ children }: { children?: ReactNode }) {
  const { user, initializing } = useAuth()

  if (initializing) return <Loading />
  if (!user) return <Navigate to="/login" replace />

  return children ?? <Outlet />
}
