export function Loading({ text = 'Memuat...' }: { text?: string }) {
  return <p className="muted">{text}</p>
}
