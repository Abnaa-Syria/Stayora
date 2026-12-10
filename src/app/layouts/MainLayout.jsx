import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { BackToTop } from '@/components/motion/BackToTop'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Toaster } from '@/components/ui/Toaster'
import { useDocumentTitle, useHashScroll, useRouteHandle } from '@/app/hooks'

export function MainLayout() {
  const handle = useRouteHandle()
  // Pages with a data-driven title (hotel name) set it themselves.
  useDocumentTitle(handle.dynamicTitle ? null : handle.title)
  useHashScroll()
  const { pathname } = useLocation()

  return (
    <div className="flex min-h-dvh flex-col">
      <Header transparent={handle.header === 'transparent'} />
      {/* Keyed by path: each page fades in; filters and search changes on the same page do not. */}
      <main key={pathname} className="flex-1 animate-page-in">
        <Outlet />
      </main>
      <Footer />
      <Toaster />
      <BackToTop />
      <ScrollRestoration />
    </div>
  )
}
