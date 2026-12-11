// Dashboard USER: saldo (E3) + 5 transaksi terakhir (E6 pageSize=5).
// Contoh pola standar mengambil data dengan TanStack Query: loading, error + "Coba lagi", lalu data.

import { Link } from 'react-router-dom'
import { useMyTransactions, useMyWallet } from '../../api/queries'
import { useAuth } from '../../auth/useAuth'
import { ErrorBanner } from '../../components/ErrorBanner'
import { Loading } from '../../components/Loading'
import { MoneyText } from '../../components/MoneyText'
import { formatDateTime, myTransactionLabel } from '../../utils/format'

export function DashboardPage() {
  const { user } = useAuth()
  const wallet = useMyWallet()
  const recent = useMyTransactions(1, 5)

  return (
    <section>
      <h1>Halo, {user?.fullName}</h1>

      {/* Saldo */}
      {wallet.isPending && <Loading />}
      {wallet.isError && <ErrorBanner error={wallet.error} onRetry={() => wallet.refetch()} />}
      {wallet.isSuccess && (
        <div className="card balance-card">
          <p className="muted">Saldo kamu</p>
          <div className="balance-row">
            <p className="balance">
              <MoneyText amount={wallet.data.balance} />
            </p>
            <Link to="/app/transfer" className="btn">
              Kirim saldo
            </Link>
          </div>
        </div>
      )}

      {/* Transaksi terakhir */}
      <div className="card">
        <div className="card-title">
          <h2>Transaksi terakhir</h2>
          <Link to="/app/history">Lihat semua</Link>
        </div>

        {recent.isPending && <Loading />}
        {recent.isError && <ErrorBanner error={recent.error} onRetry={() => recent.refetch()} />}
        {recent.isSuccess &&
          (recent.data.items.length === 0 ? (
            <p className="muted">Belum ada transaksi.</p>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Waktu</th>
                    <th>Jenis</th>
                    <th>Keterangan</th>
                    <th className="num">Jumlah</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.data.items.map((tx) => (
                    <tr key={tx.transactionId}>
                      <td className="nowrap">{formatDateTime(tx.createdAt)}</td>
                      <td>{myTransactionLabel(tx)}</td>
                      <td>{tx.counterparty?.fullName ?? tx.note ?? '-'}</td>
                      <td className={`num ${tx.direction === 'OUT' ? 'out' : 'in'}`}>
                        {tx.direction === 'OUT' ? '-' : '+'}
                        <MoneyText amount={tx.amount} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
      </div>
    </section>
  )
}
