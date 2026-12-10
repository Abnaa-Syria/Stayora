import { useTranslation } from 'react-i18next'
import { Construction } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useRouteHandle } from '@/app/hooks'

/** Stand-in for pages built in later phases; shows the route's own title. */
export default function PlaceholderPage() {
  const { t } = useTranslation()
  const { title } = useRouteHandle()

  return (
    <section className="container-site grid place-items-center py-24 text-center sm:py-32">
      <Construction className="size-14 text-primary" aria-hidden />
      <h1 className="mt-6 text-3xl font-bold text-navy sm:text-4xl">{t('placeholder.title', { page: t(title) })}</h1>
      <p className="mt-3 max-w-md text-lg text-muted">{t('placeholder.body')}</p>
      <Button to="/" variant="outline" className="mt-8">
        {t('placeholder.back')}
      </Button>
    </section>
  )
}
