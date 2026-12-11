// Kerangka halaman setelah login: header + menu samping + isi halaman.
// Menu berbeda untuk USER dan ADMIN.

import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import type { Role } from '../api/types'

interface MenuItem {
  to: string
  label: string
}

const MENU: Record<Role, MenuItem[]> = {
  USER: [
    { to: '/app', label: 'Dashboard' },
    { to: '/app/transfer', label: 'Kirim saldo' },
    { to: '/app/history', label: 'Riwayat' },
  ],
  ADMIN: [
    { to: '/admin', label: 'Daftar pengguna' },
    { to: '/admin/topup', label: 'Top up' },
    { to: '/admin/transactions', label: 'Semua transaksi' },
  ],
}

export function AppLayout() {
  const { user, logout } = useAuth()
  if (!user) return null

  return (
    <div className="layout">
      <header className="header">
        <strong>Dompet Digital Kampus</strong>
        <div className="header-user">
          <span>
            {user.fullName} <span className="badge">{user.role}</span>
          </span>
          <button type="button" className="btn-secondary" onClick={logout}>
            Keluar
          </button>
        </div>
      </header>

      <nav className="sidebar">
        {MENU[user.role].map((item) => (
          // `end` supaya "/app" tidak ikut aktif saat berada di "/app/transfer"
          <NavLink key={item.to} to={item.to} end>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}
