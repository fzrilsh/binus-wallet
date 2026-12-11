// Idempotency-Key untuk E5 POST /api/me/transfers: UUID v4, dibuat saat user menekan "Bayar".

export function newIdempotencyKey(): string {
  return crypto.randomUUID()
}
