/**
 * true = pakai mock API (MSW). Default menyala saat `npm run dev` supaya frontend bisa jalan tanpa backend.
 * Matikan dengan VITE_USE_MOCK=false di file .env. Build production (`npm run build`) selalu false.
 */
export const USE_MOCK = import.meta.env.DEV && import.meta.env.VITE_USE_MOCK !== 'false'
