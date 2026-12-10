import { useTranslation } from 'react-i18next'
import { MapPinOff } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useDocumentTitle } from '@/app/hooks'

export default function NotFoundPage() {
  const { t } = useTranslation()
  useDocumentTitle('notFound.title')

  return (
    <section className="container-site grid place-items-center py-24 text-center sm:py-32">
      <span className="grid size-24 place-items-center rounded-full bg-primary-soft">
        <MapPinOff className="size-11 text-primary" aria-hidden />
      </span>
      <p className="mt-6 font-display text-6xl font-bold text-primary num">404</p>
      <h1 className="mt-3 text-3xl font-bold text-navy sm:text-4xl">{t('notFound.title')}</h1>
      <p className="mt-3 max-w-md text-lg text-muted">{t('notFound.body')}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button to="/">{t('notFound.home')}</Button>
        <Button to="/hotels" variant="outline">
          {t('notFound.search')}
        </Button>
      </div>
    </section>
  )
}
