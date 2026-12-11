import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { App } from './App'
import { queryClient } from './api/queryClient'
import { AuthProvider } from './auth/AuthContext'
import { USE_MOCK } from './config'
import './styles.css'

// Mode mock: nyalakan mock API (MSW) dulu sebelum aplikasi jalan.
// Hanya aktif saat `npm run dev`; build production tidak pernah memakai mock.
async function enableMocking() {
  // Cek import.meta.env.DEV langsung di sini supaya kode mock dibuang dari hasil build production.
  if (!import.meta.env.DEV || !USE_MOCK) return
  const { worker } = await import('./mocks/browser')
  await worker.start({ onUnhandledFrame: 'bypass' })
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthProvider>
            <App />
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </StrictMode>,
  )
})
