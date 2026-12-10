import { isRouteErrorResponse, useRouteError } from 'react-router'
import { useTranslation } from 'react-i18next'
import { TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import NotFoundPage from '@/pages/NotFoundPage'

/** Shown instead of a blank screen when a page fails to load or crashes. */
export function RouteError() {
  const error = useRouteError()
  const { t } = useTranslation()
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />
  if (import.meta.env.DEV) console.error(error)

  return (
    <section className="container-site grid place-items-center py-24 text-center">
      <span className="grid size-20 place-items-center rounded-full bg-danger/10">
        <TriangleAlert className="size-10 text-danger" aria-hidden />
      </span>
      <h1 className="mt-6 text-2xl font-bold text-navy sm:text-3xl">{t('routeError.title')}</h1>
      <p className="mt-3 max-w-md text-muted">{t('routeError.body')}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button onClick={() => window.location.reload()}>{t('routeError.reload')}</Button>
        <Button as="a" href="/" variant="outline">
          {t('notFound.home')}
        </Button>
      </div>
    </section>
  )
}
