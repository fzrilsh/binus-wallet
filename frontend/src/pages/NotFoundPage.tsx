import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="center-page">
      <h1>404</h1>
      <p>Halaman tidak ditemukan.</p>
      <Link to="/">Kembali</Link>
    </div>
  )
}
