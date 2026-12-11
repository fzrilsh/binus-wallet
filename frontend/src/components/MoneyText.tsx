// Menampilkan nominal rupiah (integer) dengan format Indonesia: 150000 -> "Rp 150.000".

import { formatRupiah } from '../utils/format'

export function MoneyText({ amount, className }: { amount: number; className?: string }) {
  return <span className={className}>{formatRupiah(amount)}</span>
}
