import { PlaceholderPage } from '../../components/PlaceholderPage'

// TODO (P5): form top up. Hook: useCreateTopup() dari src/api/queries.ts
// (pilih target user pakai useAdminUsers). Pola Idempotency-Key bisa dicontek dari pages/user/TransferPage.tsx
export function TopupPage() {
  return (
    <PlaceholderPage
      title="Top up"
      owner="P5"
      endpoint="E8 POST /api/admin/topups (header Idempotency-Key)"
      notes={[
        'Pilih user (useAdminUsers) + nominal Rp1.000 sampai Rp10.000.000',
        'Pola Idempotency-Key & retry: lihat pages/user/TransferPage.tsx',
        'Hook: useCreateTopup()',
      ]}
    />
  )
}
