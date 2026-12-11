// Data palsu (in-memory) untuk mock API. Kembali ke awal setiap halaman di-refresh.
// Akun mengikuti akun demo seed backend (admin, andi, budi, kantin). Password di sini hanya untuk mock.

import type { Role, TransactionType } from '../api/types'

export interface MockUser {
  id: string
  username: string
  password: string
  fullName: string
  role: Role
  isActive: boolean
  /** null untuk ADMIN (admin tidak punya dompet) */
  walletId: string | null
  balance: number | null
  walletUpdatedAt: string | null
}

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString()

export const users: MockUser[] = [
  {
    id: '6f1c2b7e-8a3d-4f5e-9b1a-00000000ad01',
    username: 'admin',
    password: 'Admin123!',
    fullName: 'Admin Kampus',
    role: 'ADMIN',
    isActive: true,
    walletId: null,
    balance: null,
    walletUpdatedAt: null,
  },
  {
    id: '6f1c2b7e-8a3d-4f5e-9b1a-000000000001',
    username: 'andi',
    password: 'User123!',
    fullName: 'Andi Pratama',
    role: 'USER',
    isActive: true,
    walletId: '9a2d4c1e-5b3f-4e6a-8c7d-000000000001',
    balance: 135_000,
    walletUpdatedAt: hoursAgo(20),
  },
  {
    id: '6f1c2b7e-8a3d-4f5e-9b1a-000000000002',
    username: 'budi',
    password: 'User123!',
    fullName: 'Budi Santoso',
    role: 'USER',
    isActive: true,
    walletId: '9a2d4c1e-5b3f-4e6a-8c7d-000000000002',
    balance: 50_000,
    walletUpdatedAt: hoursAgo(48),
  },
  {
    id: '6f1c2b7e-8a3d-4f5e-9b1a-000000000003',
    username: 'kantin',
    password: 'User123!',
    fullName: 'Kantin Kampus',
    role: 'USER',
    isActive: true,
    walletId: '9a2d4c1e-5b3f-4e6a-8c7d-000000000003',
    balance: 15_000,
    walletUpdatedAt: hoursAgo(20),
  },
]

/**
 * Satu baris = satu transaksi (seperti tabel `transactions` di database).
 * TOPUP: senderId = null, receiverId = user yang di-top up, initiatedById = admin.
 * TRANSFER: senderId = pengirim, receiverId = penerima, initiatedById = pengirim.
 */
export interface MockTransaction {
  transactionId: string
  type: TransactionType
  amount: number
  senderId: string | null
  receiverId: string
  initiatedById: string
  note: string | null
  senderBalanceAfter: number | null
  receiverBalanceAfter: number
  createdAt: string
}

const [admin, andi, budi, kantin] = users

export const transactions: MockTransaction[] = [
  {
    transactionId: crypto.randomUUID(),
    type: 'TOPUP',
    amount: 150_000,
    senderId: null,
    receiverId: andi.id,
    initiatedById: admin.id,
    note: 'Setor tunai loket',
    senderBalanceAfter: null,
    receiverBalanceAfter: 150_000,
    createdAt: hoursAgo(72),
  },
  {
    transactionId: crypto.randomUUID(),
    type: 'TOPUP',
    amount: 50_000,
    senderId: null,
    receiverId: budi.id,
    initiatedById: admin.id,
    note: null,
    senderBalanceAfter: null,
    receiverBalanceAfter: 50_000,
    createdAt: hoursAgo(48),
  },
  {
    transactionId: crypto.randomUUID(),
    type: 'TRANSFER',
    amount: 15_000,
    senderId: andi.id,
    receiverId: kantin.id,
    initiatedById: andi.id,
    note: 'Nasi goreng',
    senderBalanceAfter: 135_000,
    receiverBalanceAfter: 15_000,
    createdAt: hoursAgo(20),
  },
]
