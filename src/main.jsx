import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { USE_MOCKS } from '@/lib/api'
import { i18nReady } from '@/i18n'
import '@/styles/index.css'
import { router } from '@/app/router'
import { startReveal } from '@/lib/reveal'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false },
  },
})

async function startMocks() {
  if (!USE_MOCKS) return
  const { worker } = await import('@/mocks/browser')
  const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('service worker did not start within 4s')), 4000))
  await Promise.race([worker.start({ onUnhandledRequest: 'bypass', quiet: true }), timeout])
}

// The app must render even if the mock API fails to start (e.g. service workers blocked).
const mocksReady = startMocks().catch((err) => console.error('[mocks] failed to start', err))

startReveal()

Promise.all([mocksReady, i18nReady]).finally(() => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </StrictMode>,
  )
})
