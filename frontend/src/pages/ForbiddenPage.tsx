import { Link } from 'react-router-dom'
import { homePathFor, useAuth } from '../auth/useAuth'

export function ForbiddenPage() {
  const { user } = useAuth()
  return (
    <div className="center-page">
      <h1>403</h1>
      <p>Kamu tidak punya akses ke halaman ini.</p>
      <Link to={user ? homePathFor(user) : '/login'}>Kembali ke halaman utama</Link>
    </div>
  )
}
