import { useEffect, useState } from 'react'

/** Mengembalikan `value` setelah tidak berubah selama `delayMs`. Dipakai untuk kolom pencarian. */
export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(timer)
  }, [value, delayMs])

  return debounced
}
