import { PlaceholderPage } from '../../components/PlaceholderPage'

// TODO (P5): daftar pengguna + pencarian + paging. Hook: useAdminUsers({ search, page, pageSize }) dari src/api/queries.ts
export function UsersPage() {
  return (
    <PlaceholderPage
      title="Daftar pengguna"
      owner="P5"
      endpoint="E7 GET /api/admin/users?search=&page=&pageSize="
      notes={[
        'Input pencarian + tabel + paging',
        'Hook: useAdminUsers({ search, page, pageSize })',
        'Saldo admin bernilai null, tampilkan "-"',
      ]}
    />
  )
}
