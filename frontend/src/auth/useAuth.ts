import { createContext, useContext } from 'react'
import type { User } from '../api/types'

export interface AuthContextValue {
  user: User | null
  /** true selama kita masih mengecek token lama ke /auth/me saat aplikasi dibuka */
  initializing: boolean
  /** Pesan untuk halaman login, misal "Sesi berakhir" setelah 401 */
  loginNotice: string | null
  login: (username: string, password: string) => Promise<User>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

/** Membaca user yang sedang login, plus fungsi login() dan logout(). */
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth() harus dipakai di dalam <AuthProvider>')
  return ctx
}

/** Halaman awal untuk tiap role setelah login. */
export function homePathFor(user: User) {
  return user.role === 'ADMIN' ? '/admin' : '/app'
}
