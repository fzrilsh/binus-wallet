// Menyimpan "siapa yang sedang login" untuk seluruh aplikasi.
// Komponen mana pun bisa memanggil useAuth() (dari ./useAuth) untuk membaca user, login, atau logout.

import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import * as api from '../api/endpoints'
import { setForbiddenHandler, setUnauthorizedHandler } from '../api/client'
import type { User } from '../api/types'
import { tokenStorage } from './tokenStorage'
import { AuthContext } from './useAuth'

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [user, setUser] = useState<User | null>(null)
  // Ada token tersimpan? Berarti perlu dicek dulu ke /auth/me sebelum menampilkan halaman.
  const [initializing, setInitializing] = useState(() => tokenStorage.getToken() !== null)
  const [loginNotice, setLoginNotice] = useState<string | null>(null)

  // 401 di mana pun -> hapus token, kembali ke login dengan pesan "Sesi berakhir"
  useEffect(() => {
    setUnauthorizedHandler(() => {
      tokenStorage.clear()
      queryClient.clear() // buang data milik akun sebelumnya
      setLoginNotice('Sesi berakhir, silakan login lagi.')
      setUser(null) // RequireRole otomatis mengarahkan ke /login
      navigate('/login', { replace: true })
    })
  }, [navigate, queryClient])

  // 403 di mana pun -> tampilkan halaman 403 (token tetap dipakai, user tidak di-logout)
  useEffect(() => {
    setForbiddenHandler(() => navigate('/403', { replace: true }))
  }, [navigate])

  // Saat aplikasi dibuka: kalau ada token tersimpan, ambil data user dari E2 /auth/me
  useEffect(() => {
    if (!tokenStorage.getToken()) return
    api
      .getMe()
      .then(setUser)
      .catch(() => tokenStorage.clear())
      .finally(() => setInitializing(false))
  }, [])

  const login = useCallback(
    async (username: string, password: string) => {
      const res = await api.login({ username, password })
      tokenStorage.save(res.accessToken, res.expiresAt)
      queryClient.clear()
      setLoginNotice(null)
      setUser(res.user)
      return res.user
    },
    [queryClient],
  )

  const logout = useCallback(() => {
    tokenStorage.clear()
    queryClient.clear()
    setLoginNotice(null)
    setUser(null)
    navigate('/login', { replace: true })
  }, [navigate, queryClient])

  return (
    <AuthContext.Provider value={{ user, initializing, loginNotice, login, logout }}>{children}</AuthContext.Provider>
  )
}
