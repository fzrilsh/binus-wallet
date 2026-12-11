// Mock API: meniru backend Express sesuai docs/api/api-contract.md (E1 - E10).
//
// Trik untuk testing (isi di kolom "Catatan" saat Kirim saldo):
//   "gagal-jaringan" -> percobaan pertama gagal jaringan, lalu sukses (tes retry + Idempotency-Key)
//   "sesi-habis"     -> backend balas 401 (tes redirect ke login "Sesi berakhir")

import { delay, http, HttpResponse } from 'msw'
import type {
  AdminTransaction,
  AdminUser,
  ErrorCode,
  MyTransaction,
  PagedResult,
  ProblemDetails,
  Role,
  TopupRequest,
  TopupResponse,
  TransferRequest,
  TransferResponse,
  UserSummary,
} from '../api/types'
import { transactions, users, type MockTransaction, type MockUser } from './data'

const API = '*/api'
const TOKEN_TTL_MS = 2 * 60 * 60 * 1000 // 2 jam (JWT_EXPIRES_IN=2h)

// ---------- Helper ----------

const TITLES: Record<ErrorCode, string> = {
  VALIDATION_ERROR: 'Input tidak valid',
  IDEMPOTENCY_KEY_MISSING: 'Idempotency-Key wajib diisi',
  SELF_TRANSFER: 'Tidak bisa transfer ke diri sendiri',
  UNAUTHENTICATED: 'Belum login',
  INVALID_CREDENTIALS: 'Login gagal',
  FORBIDDEN: 'Akses ditolak',
  RECIPIENT_NOT_FOUND: 'Penerima tidak ditemukan',
  USER_NOT_FOUND: 'Pengguna tidak ditemukan',
  INSUFFICIENT_BALANCE: 'Saldo tidak cukup',
  IDEMPOTENCY_KEY_REUSED: 'Idempotency-Key sudah dipakai',
  RATE_LIMITED: 'Terlalu banyak request',
  INTERNAL_ERROR: 'Kesalahan server',
}

function problem(status: number, code: ErrorCode, detail: string, errors?: Record<string, string[]>) {
  const body: ProblemDetails = { type: 'about:blank', title: TITLES[code], status, detail, code, errors }
  return HttpResponse.json(body, { status, headers: { 'Content-Type': 'application/problem+json' } })
}

const validation = (field: string, message: string) =>
  problem(400, 'VALIDATION_ERROR', 'Periksa kembali isian kamu.', { [field]: [message] })

/** Token mock = "mock.<userId>.<expiresAtMs>" (bukan JWT asli) */
function makeToken(user: MockUser) {
  const expiresAt = Date.now() + TOKEN_TTL_MS
  return { accessToken: `mock.${user.id}.${expiresAt}`, expiresAt: new Date(expiresAt).toISOString() }
}

/** Cek header Authorization. Hasil: user, atau Response error 401/403. */
function authenticate(request: Request, role?: Role): MockUser | Response {
  const header = request.headers.get('Authorization') ?? ''
  const [, userId, exp] = header.replace('Bearer ', '').split('.')
  const user = users.find((u) => u.id === userId && u.isActive)
  if (!user || Number(exp) < Date.now()) return problem(401, 'UNAUTHENTICATED', 'Sesi berakhir, silakan login lagi.')
  if (role && user.role !== role) return problem(403, 'FORBIDDEN', 'Kamu tidak punya akses ke fitur ini.')
  return user
}

/** Membaca page & pageSize. Hasil: angka, atau Response 400. */
function readPaging(url: URL): { page: number; pageSize: number } | Response {
  const page = Number(url.searchParams.get('page') ?? 1)
  const pageSize = Number(url.searchParams.get('pageSize') ?? 20)
  if (!Number.isInteger(page) || page < 1) return validation('page', 'page minimal 1')
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100)
    return validation('pageSize', 'pageSize antara 1 dan 100')
  return { page, pageSize }
}

function paginate<T>(items: T[], { page, pageSize }: { page: number; pageSize: number }): PagedResult<T> {
  return {
    items: items.slice((page - 1) * pageSize, page * pageSize),
    page,
    pageSize,
    totalItems: items.length,
    totalPages: Math.ceil(items.length / pageSize),
  }
}

const toPublicUser = ({ id, username, fullName, role }: MockUser) => ({ id, username, fullName, role })
const toSummary = ({ id, username, fullName }: MockUser): UserSummary => ({ id, username, fullName })
const userById = (id: string) => users.find((u) => u.id === id)!
const newestFirst = (a: MockTransaction, b: MockTransaction) => b.createdAt.localeCompare(a.createdAt)
const isUuid = (s: string | null) => !!s && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)
const normalizeNote = (note: unknown) => (typeof note === 'string' ? note.trim() || null : null)

/** "2026-12-10" (WIB) -> Date awal hari itu */
const wibStartOfDay = (date: string) => new Date(`${date}T00:00:00+07:00`)
const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(wibStartOfDay(s).getTime())

// Idempotency: simpan transaksi per (initiatedById, key). Key sama + isi sama = replay, isi beda = 422.
const idempotencyStore = new Map<string, { fingerprint: string; transactionId: string }>()
const failedOnce = new Set<string>()

function transferResponse(tx: MockTransaction): TransferResponse {
  return {
    transactionId: tx.transactionId,
    type: 'TRANSFER',
    amount: tx.amount,
    note: tx.note,
    recipient: toSummary(userById(tx.receiverId)),
    senderBalanceAfter: tx.senderBalanceAfter!,
    createdAt: tx.createdAt,
  }
}

function topupResponse(tx: MockTransaction): TopupResponse {
  return {
    transactionId: tx.transactionId,
    type: 'TOPUP',
    amount: tx.amount,
    note: tx.note,
    user: toSummary(userById(tx.receiverId)),
    balanceAfter: tx.receiverBalanceAfter,
    createdAt: tx.createdAt,
  }
}

// ---------- Handlers ----------

export const handlers = [
  // E1
  http.post(`${API}/auth/login`, async ({ request }) => {
    await delay(400)
    const { username, password } = (await request.json()) as { username?: string; password?: string }
    if (!username?.trim() || !password) {
      return problem(400, 'VALIDATION_ERROR', 'Username dan password wajib diisi.')
    }
    const user = users.find(
      (u) => u.username.toLowerCase() === username.trim().toLowerCase() && u.password === password && u.isActive,
    )
    if (!user) return problem(401, 'INVALID_CREDENTIALS', 'Username atau password salah.')
    return HttpResponse.json({ ...makeToken(user), user: toPublicUser(user) })
  }),

  // E2
  http.get(`${API}/auth/me`, ({ request }) => {
    const user = authenticate(request)
    if (user instanceof Response) return user
    return HttpResponse.json(toPublicUser(user))
  }),

  // E3
  http.get(`${API}/me/wallet`, async ({ request }) => {
    await delay(300)
    const user = authenticate(request, 'USER')
    if (user instanceof Response) return user
    return HttpResponse.json({ walletId: user.walletId, balance: user.balance, updatedAt: user.walletUpdatedAt })
  }),

  // E4: awal username ATAU bagian fullName, case-insensitive, maks 10, urut username, tanpa diri sendiri
  http.get(`${API}/me/recipients`, async ({ request }) => {
    await delay(200)
    const user = authenticate(request, 'USER')
    if (user instanceof Response) return user
    const q = (new URL(request.url).searchParams.get('search') ?? '').trim().toLowerCase()
    if (q.length > 50) return validation('search', 'Pencarian maksimal 50 karakter')
    const result = users
      .filter((u) => u.role === 'USER' && u.isActive && u.id !== user.id)
      .filter((u) => u.username.toLowerCase().startsWith(q) || u.fullName.toLowerCase().includes(q))
      .sort((a, b) => a.username.localeCompare(b.username))
      .slice(0, 10)
      .map(toSummary)
    return HttpResponse.json(result)
  }),

  // E5
  http.post(`${API}/me/transfers`, async ({ request }) => {
    await delay(600)
    const sender = authenticate(request, 'USER')
    if (sender instanceof Response) return sender

    const key = request.headers.get('Idempotency-Key')
    if (!key) return problem(400, 'IDEMPOTENCY_KEY_MISSING', 'Header Idempotency-Key wajib dikirim.')
    if (!isUuid(key)) return validation('Idempotency-Key', 'Idempotency-Key harus UUID v4')

    const body = (await request.json()) as TransferRequest

    // Simulasi untuk testing
    if (body.note === 'sesi-habis') return problem(401, 'UNAUTHENTICATED', 'Sesi berakhir, silakan login lagi.')
    if (body.note === 'gagal-jaringan' && !failedOnce.has(key)) {
      failedOnce.add(key)
      return HttpResponse.error()
    }

    // Validasi (400)
    if (!Number.isInteger(body.amount) || body.amount < 1 || body.amount > 5_000_000) {
      return validation('amount', 'Nominal minimal Rp1 dan maksimal Rp5.000.000')
    }
    if (typeof body.note === 'string' && body.note.length > 140) {
      return validation('note', 'Catatan maksimal 140 karakter')
    }
    if (!isUuid(body.recipientUserId)) return validation('recipientUserId', 'Penerima tidak valid')
    if (body.recipientUserId === sender.id) {
      return problem(400, 'SELF_TRANSFER', 'Kamu tidak bisa mengirim saldo ke diri sendiri.')
    }

    // Idempotency: key sama + isi sama -> replay 200, isi beda -> 422
    const note = normalizeNote(body.note)
    const storeKey = `${sender.id}:${key}`
    const fingerprint = JSON.stringify([body.recipientUserId, body.amount, note])
    const previous = idempotencyStore.get(storeKey)
    if (previous) {
      if (previous.fingerprint !== fingerprint) {
        return problem(422, 'IDEMPOTENCY_KEY_REUSED', 'Idempotency-Key ini sudah dipakai untuk transaksi lain.')
      }
      const tx = transactions.find((t) => t.transactionId === previous.transactionId)!
      return HttpResponse.json(transferResponse(tx), { status: 200, headers: { 'Idempotent-Replayed': 'true' } })
    }

    // Penerima (404)
    const recipient = users.find((u) => u.id === body.recipientUserId && u.role === 'USER' && u.isActive)
    if (!recipient) return problem(404, 'RECIPIENT_NOT_FOUND', 'Penerima tidak ditemukan.')

    // Saldo (422). Saldo tidak berubah dan key tidak dicatat, jadi boleh dicoba lagi.
    if (sender.balance! < body.amount) {
      return problem(
        422,
        'INSUFFICIENT_BALANCE',
        `Saldo kamu Rp${sender.balance!.toLocaleString('id-ID')}, kurang untuk transfer Rp${body.amount.toLocaleString('id-ID')}.`,
      )
    }

    const createdAt = new Date().toISOString()
    sender.balance! -= body.amount
    recipient.balance! += body.amount
    sender.walletUpdatedAt = createdAt
    recipient.walletUpdatedAt = createdAt

    const tx: MockTransaction = {
      transactionId: crypto.randomUUID(),
      type: 'TRANSFER',
      amount: body.amount,
      senderId: sender.id,
      receiverId: recipient.id,
      initiatedById: sender.id,
      note,
      senderBalanceAfter: sender.balance,
      receiverBalanceAfter: recipient.balance!,
      createdAt,
    }
    transactions.push(tx)
    idempotencyStore.set(storeKey, { fingerprint, transactionId: tx.transactionId })
    return HttpResponse.json(transferResponse(tx), { status: 201 })
  }),

  // E6
  http.get(`${API}/me/transactions`, async ({ request }) => {
    await delay(300)
    const user = authenticate(request, 'USER')
    if (user instanceof Response) return user
    const paging = readPaging(new URL(request.url))
    if (paging instanceof Response) return paging

    const mine: MyTransaction[] = transactions
      .filter((t) => t.senderId === user.id || t.receiverId === user.id)
      .sort(newestFirst)
      .map((t) => {
        const direction = t.senderId === user.id ? 'OUT' : 'IN'
        const otherId = direction === 'OUT' ? t.receiverId : t.senderId
        return {
          transactionId: t.transactionId,
          type: t.type,
          direction,
          amount: t.amount,
          counterparty: t.type === 'TOPUP' || !otherId ? null : toSummary(userById(otherId)),
          note: t.note,
          createdAt: t.createdAt,
        }
      })
    return HttpResponse.json(paginate(mine, paging))
  }),

  // E7
  http.get(`${API}/admin/users`, async ({ request }) => {
    await delay(300)
    const admin = authenticate(request, 'ADMIN')
    if (admin instanceof Response) return admin
    const url = new URL(request.url)
    const paging = readPaging(url)
    if (paging instanceof Response) return paging
    const q = (url.searchParams.get('search') ?? '').trim().toLowerCase()
    if (q.length > 50) return validation('search', 'Pencarian maksimal 50 karakter')

    const list: AdminUser[] = users
      .filter((u) => u.username.toLowerCase().includes(q) || u.fullName.toLowerCase().includes(q))
      .sort((a, b) => a.username.localeCompare(b.username))
      .map((u) => ({ ...toPublicUser(u), isActive: u.isActive, balance: u.balance }))
    return HttpResponse.json(paginate(list, paging))
  }),

  // E8
  http.post(`${API}/admin/topups`, async ({ request }) => {
    await delay(500)
    const admin = authenticate(request, 'ADMIN')
    if (admin instanceof Response) return admin

    const key = request.headers.get('Idempotency-Key')
    if (!key) return problem(400, 'IDEMPOTENCY_KEY_MISSING', 'Header Idempotency-Key wajib dikirim.')
    if (!isUuid(key)) return validation('Idempotency-Key', 'Idempotency-Key harus UUID v4')

    const body = (await request.json()) as TopupRequest
    if (!Number.isInteger(body.amount) || body.amount < 1_000 || body.amount > 10_000_000) {
      return validation('amount', 'Nominal top up minimal Rp1.000 dan maksimal Rp10.000.000')
    }
    if (typeof body.note === 'string' && body.note.length > 140) {
      return validation('note', 'Catatan maksimal 140 karakter')
    }

    const note = normalizeNote(body.note)
    const storeKey = `${admin.id}:${key}`
    const fingerprint = JSON.stringify([body.userId, body.amount, note])
    const previous = idempotencyStore.get(storeKey)
    if (previous) {
      if (previous.fingerprint !== fingerprint) {
        return problem(422, 'IDEMPOTENCY_KEY_REUSED', 'Idempotency-Key ini sudah dipakai untuk transaksi lain.')
      }
      const tx = transactions.find((t) => t.transactionId === previous.transactionId)!
      return HttpResponse.json(topupResponse(tx), { status: 200, headers: { 'Idempotent-Replayed': 'true' } })
    }

    const target = users.find((u) => u.id === body.userId && u.role === 'USER' && u.isActive)
    if (!target) return problem(404, 'USER_NOT_FOUND', 'Pengguna tidak ditemukan.')

    const createdAt = new Date().toISOString()
    target.balance! += body.amount
    target.walletUpdatedAt = createdAt
    const tx: MockTransaction = {
      transactionId: crypto.randomUUID(),
      type: 'TOPUP',
      amount: body.amount,
      senderId: null,
      receiverId: target.id,
      initiatedById: admin.id,
      note,
      senderBalanceAfter: null,
      receiverBalanceAfter: target.balance!,
      createdAt,
    }
    transactions.push(tx)
    idempotencyStore.set(storeKey, { fingerprint, transactionId: tx.transactionId })
    return HttpResponse.json(topupResponse(tx), { status: 201 })
  }),

  // E9: filter tanggal WIB inklusif -> [from 00:00 WIB, (to + 1 hari) 00:00 WIB)
  http.get(`${API}/admin/transactions`, async ({ request }) => {
    await delay(300)
    const admin = authenticate(request, 'ADMIN')
    if (admin instanceof Response) return admin
    const url = new URL(request.url)
    const paging = readPaging(url)
    if (paging instanceof Response) return paging

    const type = url.searchParams.get('type')
    const userId = url.searchParams.get('userId')
    const from = url.searchParams.get('from')
    const to = url.searchParams.get('to')
    if (type && type !== 'TRANSFER' && type !== 'TOPUP') return validation('type', 'type harus TRANSFER atau TOPUP')
    if (userId && !isUuid(userId)) return validation('userId', 'userId harus UUID')
    if (from && !isDate(from)) return validation('from', 'Format tanggal YYYY-MM-DD')
    if (to && !isDate(to)) return validation('to', 'Format tanggal YYYY-MM-DD')
    if (from && to && from > to) return validation('from', 'Tanggal awal tidak boleh setelah tanggal akhir')

    const fromTime = from ? wibStartOfDay(from).getTime() : -Infinity
    const toTime = to ? wibStartOfDay(to).getTime() + 24 * 3_600_000 : Infinity

    const list: AdminTransaction[] = transactions
      .filter((t) => !type || t.type === type)
      .filter((t) => !userId || t.senderId === userId || t.receiverId === userId || t.initiatedById === userId)
      .filter((t) => {
        const time = new Date(t.createdAt).getTime()
        return time >= fromTime && time < toTime
      })
      .sort(newestFirst)
      .map((t) => {
        const initiator = userById(t.initiatedById)
        return {
          transactionId: t.transactionId,
          type: t.type,
          amount: t.amount,
          sender: t.senderId ? toSummary(userById(t.senderId)) : null,
          receiver: toSummary(userById(t.receiverId)),
          initiatedBy: { id: initiator.id, username: initiator.username },
          note: t.note,
          createdAt: t.createdAt,
        }
      })
    return HttpResponse.json(paginate(list, paging))
  }),

  // E10
  http.get('*/health', () => HttpResponse.json({ status: 'ok', database: 'up' })),
]
