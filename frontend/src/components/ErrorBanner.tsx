// Komponen error yang dipakai di semua halaman.
// Aturan tim: selalu tampilkan `detail` dari ProblemDetails backend.

import { parseApiError } from '../api/errors'

interface Props {
  error: unknown
  /** Opsional: tombol "Coba lagi" */
  onRetry?: () => void
}

export function ErrorBanner({ error, onRetry }: Props) {
  if (!error) return null

  const { message, fieldErrors } = parseApiError(error)

  return (
    <div className="alert alert-error" role="alert">
      <p>{message}</p>
      {fieldErrors.length > 0 && (
        <ul>
          {fieldErrors.map((msg) => (
            <li key={msg}>{msg}</li>
          ))}
        </ul>
      )}
      {onRetry && (
        <button type="button" className="btn-secondary" onClick={onRetry}>
          Coba lagi
        </button>
      )}
    </div>
  )
}
