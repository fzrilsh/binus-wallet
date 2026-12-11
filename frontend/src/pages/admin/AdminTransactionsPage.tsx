import { PlaceholderPage } from '../../components/PlaceholderPage'

// TODO (P5): semua transaksi + filter. Hook: useAdminTransactions(filter) dari src/api/queries.ts
export function AdminTransactionsPage() {
  return (
    <PlaceholderPage
      title="Semua transaksi"
      owner="P5"
      endpoint="E9 GET /api/admin/transactions?type=&userId=&from=&to=&page=&pageSize="
      notes={['Filter tipe, user, rentang tanggal + paging', 'Hook: useAdminTransactions(filter)']}
    />
  )
}
