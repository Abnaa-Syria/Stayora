import { Outlet, ScrollRestoration } from 'react-router'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Toaster } from '@/components/ui/Toaster'
import { useDocumentTitle, useHashScroll, useRouteHandle } from '@/app/hooks'

export function MainLayout() {
  const handle = useRouteHandle()
  // Pages with a data-driven title (hotel name) set it themselves.
  useDocumentTitle(handle.dynamicTitle ? null : handle.title)
  useHashScroll()

  return (
    <div className="flex min-h-dvh flex-col">
      <Header transparent={handle.header === 'transparent'} />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <Toaster />
      <ScrollRestoration />
    </div>
  )
}
