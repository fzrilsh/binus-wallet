// Halaman Kirim saldo (E4 cari penerima + E5 transfer).
//
// Aturan Idempotency-Key (supaya saldo tidak terpotong dua kali), sesuai kontrak API Bagian 6:
//   0. Klik "Bayar" -> validasi -> muncul pop up konfirmasi (penerima + nominal).
//   1. Key (UUID v4) dibuat saat "Ya, kirim" ditekan di pop up, kalau belum ada.
//   2. Tombol dan form dinonaktifkan selama proses.
//   3. Gagal jaringan -> TanStack Query mengirim ulang dengan key YANG SAMA, maksimal 2 kali
//      (lihat useCreateTransfer di api/queries.ts).
//   4. Key di-reset hanya setelah sukses, atau saat isi form diubah.
//   5. Error dari backend (400/404/422) -> tampilkan `detail`, form tetap terisi.

import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { MONEY_MUTATION_MAX_RETRIES, useCreateTransfer, useMyWallet, useRecipients } from '../../api/queries'
import type { Recipient } from '../../api/types'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { ErrorBanner } from '../../components/ErrorBanner'
import { formatRupiah } from '../../utils/format'
import { newIdempotencyKey } from '../../utils/idempotency'
import { MoneyText } from '../../components/MoneyText'
import { useDebouncedValue } from '../../utils/useDebouncedValue'

const MIN_AMOUNT = 1
const MAX_AMOUNT = 5_000_000
const NOTE_MAX_LENGTH = 140
const SEARCH_MAX_LENGTH = 50

export function TransferPage() {
  // --- Isi form ---
  const [search, setSearch] = useState('')
  const [recipient, setRecipient] = useState<Recipient | null>(null)
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [validationError, setValidationError] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)

  // --- Data dari server ---
  const wallet = useMyWallet()
  const debouncedSearch = useDebouncedValue(search, 300)
  const recipients = useRecipients(debouncedSearch, !recipient) // tidak perlu cari kalau sudah memilih
  const transfer = useCreateTransfer()

  // useRef: nilainya bertahan antar render tapi tidak memicu render ulang
  const idempotencyKey = useRef<string | null>(null)

  /** Dipanggil setiap kali isi form berubah: key lama tidak berlaku lagi. */
  function onFormChanged() {
    idempotencyKey.current = null
    setValidationError('')
    transfer.reset() // hapus pesan sukses/error sebelumnya
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (transfer.isPending) return

    // Validasi sederhana di sisi frontend (backend tetap memvalidasi ulang)
    const amountNumber = Number(amount)
    if (!recipient) return setValidationError('Pilih penerima terlebih dahulu.')
    if (!Number.isInteger(amountNumber) || amountNumber < MIN_AMOUNT || amountNumber > MAX_AMOUNT)
      return setValidationError(
        `Nominal harus bilangan bulat antara ${formatRupiah(MIN_AMOUNT)} dan ${formatRupiah(MAX_AMOUNT)}.`,
      )
    setValidationError('')
    setConfirmOpen(true) // kirim baru dijalankan setelah user menekan "Ya, kirim"
  }

  function sendTransfer() {
    setConfirmOpen(false)
    if (!recipient || transfer.isPending) return

    // (1) Buat key hanya kalau belum ada
    if (!idempotencyKey.current) idempotencyKey.current = newIdempotencyKey()

    transfer.mutate(
      {
        req: { recipientUserId: recipient.id, amount: Number(amount), note: note.trim() || undefined },
        idempotencyKey: idempotencyKey.current,
      },
      {
        // (4) Sukses: reset form dan key
        onSuccess: () => {
          idempotencyKey.current = null
          setRecipient(null)
          setSearch('')
          setAmount('')
          setNote('')
        },
        // (5) Error: tidak perlu apa-apa, form tetap terisi dan <ErrorBanner> menampilkan `detail`
      },
    )
  }

  const result = transfer.data
  const retrying = transfer.isPending && transfer.failureCount > 0

  return (
    <section>
      <h1>Kirim saldo</h1>
      {wallet.isSuccess && (
        <p className="muted">
          Saldo kamu: <MoneyText amount={wallet.data.balance} />
        </p>
      )}

      {result && (
        <div className="alert alert-success">
          <p>
            Berhasil mengirim{' '}
            <strong>
              <MoneyText amount={result.transfer.amount} />
            </strong>{' '}
            ke {result.transfer.recipient.fullName}. Sisa saldo{' '}
            <MoneyText amount={result.transfer.senderBalanceAfter} />.
          </p>
          {result.replayed && (
            <p className="small">Request ini sudah pernah diproses, saldo tidak dipotong dua kali.</p>
          )}
          <Link to="/app">Kembali ke Dashboard</Link>
        </div>
      )}

      <form className="card form" onSubmit={handleSubmit}>
        {/* (2) fieldset disabled = semua input dan tombol nonaktif selama proses */}
        <fieldset disabled={transfer.isPending}>
          {/* Penerima */}
          <label>
            Penerima
            {recipient ? (
              <div className="selected-recipient">
                <span>
                  {recipient.fullName} <span className="muted">@{recipient.username}</span>
                </span>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setRecipient(null)
                    onFormChanged()
                  }}
                >
                  Ganti
                </button>
              </div>
            ) : (
              <input
                placeholder="Cari nama atau username..."
                value={search}
                maxLength={SEARCH_MAX_LENGTH}
                onChange={(e) => {
                  setSearch(e.target.value)
                  onFormChanged()
                }}
              />
            )}
          </label>

          {!recipient && recipients.isError && <ErrorBanner error={recipients.error} />}
          {!recipient && recipients.data && recipients.data.length > 0 && (
            <ul className="recipient-list">
              {recipients.data.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setRecipient(r)
                      onFormChanged()
                    }}
                  >
                    {r.fullName} <span className="muted">@{r.username}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {/* Nominal */}
          <label>
            Nominal (Rp)
            <input
              type="number"
              inputMode="numeric"
              min={MIN_AMOUNT}
              max={MAX_AMOUNT}
              step={1}
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value)
                onFormChanged()
              }}
            />
          </label>

          {/* Catatan */}
          <label>
            Catatan (opsional)
            <input
              value={note}
              maxLength={NOTE_MAX_LENGTH}
              onChange={(e) => {
                setNote(e.target.value)
                onFormChanged()
              }}
            />
          </label>

          {validationError && <div className="alert alert-error">{validationError}</div>}
          <ErrorBanner error={transfer.error} />
          {retrying && (
            <p className="muted">
              Koneksi gagal, mencoba ulang ({transfer.failureCount}/{MONEY_MUTATION_MAX_RETRIES})...
            </p>
          )}

          <button type="submit">{transfer.isPending ? 'Memproses...' : 'Bayar'}</button>
        </fieldset>
      </form>

      <ConfirmDialog
        open={confirmOpen}
        title="Konfirmasi kirim saldo"
        confirmLabel="Ya, kirim"
        onConfirm={sendTransfer}
        onCancel={() => setConfirmOpen(false)}
      >
        <p>
          Kamu akan mengirim <strong>{formatRupiah(Number(amount))}</strong> ke <strong>{recipient?.fullName}</strong>{' '}
          <span className="muted">@{recipient?.username}</span>. Lanjutkan?
        </p>
      </ConfirmDialog>
    </section>
  )
}
