import { useTranslation } from 'react-i18next'
import { CircleAlert } from 'lucide-react'
import { Button } from './Button'

export function QueryError({ onRetry }) {
  const { t } = useTranslation()
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-2xl border border-line py-10 text-center">
      <CircleAlert className="size-8 text-danger" aria-hidden />
      <p className="text-muted">{t('errors.generic')}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={() => onRetry()}>
          {t('errors.retry')}
        </Button>
      )}
    </div>
  )
}
