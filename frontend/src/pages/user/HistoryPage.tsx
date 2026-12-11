import { PlaceholderPage } from '../../components/PlaceholderPage'

// TODO (P5): tabel riwayat transaksi + paging.
// Pakai hook useMyTransactions(page, pageSize) dari src/api/queries.ts.
// Contoh cara ambil data ada di DashboardPage.tsx (bagian "Transaksi terakhir").
export function HistoryPage() {
  return (
    <PlaceholderPage
      title="Riwayat"
      owner="P5"
      endpoint="E6 GET /api/me/transactions?page=&pageSize="
      notes={[
        'Tabel transaksi + tombol halaman sebelumnya/berikutnya',
        'Hook: useMyTransactions(page, pageSize)',
        'Label jenis: myTransactionLabel() di utils/format.ts',
      ]}
    />
  )
}
