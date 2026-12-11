// Halaman sementara untuk fitur yang belum dikerjakan.

interface Props {
  title: string
  owner: string
  endpoint: string
  notes?: string[]
}

export function PlaceholderPage({ title, owner, endpoint, notes = [] }: Props) {
  return (
    <section>
      <h1>{title}</h1>
      <div className="card placeholder">
        <p>
          Halaman ini belum dibuat. Dikerjakan oleh <strong>{owner}</strong>.
        </p>
        <p>
          Endpoint: <code>{endpoint}</code>
        </p>
        {notes.length > 0 && (
          <ul>
            {notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
