// Helper format tampilan. Data dari API tetap angka/ISO, format hanya saat ditampilkan.

import type { MyTransaction } from '../api/types'

const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

/** 150000 -> "Rp 150.000" */
export function formatRupiah(amount: number): string {
  return rupiahFormatter.format(amount)
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Jakarta',
})

/** "2026-12-09T08:00:00Z" -> "9 Des 2026, 15.00" (waktu WIB) */
export function formatDateTime(isoUtc: string): string {
  return dateFormatter.format(new Date(isoUtc))
}

/** Label transaksi milik sendiri (E6): gabungan type + direction. */
export function myTransactionLabel(tx: Pick<MyTransaction, 'type' | 'direction'>): string {
  if (tx.type === 'TOPUP') return 'Top up'
  return tx.direction === 'OUT' ? 'Kirim saldo' : 'Terima saldo'
}

/** Label tipe transaksi untuk halaman admin (E9). */
export const TRANSACTION_TYPE_LABEL: Record<string, string> = {
  TOPUP: 'Top up',
  TRANSFER: 'Transfer',
}
