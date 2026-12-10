import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { pageItems } from '@/features/catalog/filters'
import { formatNumber } from '@/lib/format'
import { cn } from '@/lib/cn'

export function Pagination({ page, totalPages, onChange }) {
  const { t, i18n } = useTranslation()
  if (totalPages <= 1) return null
  const circle = 'flex size-10 items-center justify-center rounded-full border text-base transition-colors'
  return (
    <nav aria-label={t('pagination.label')} className="flex justify-center">
      <ul className="flex flex-wrap items-center gap-2 sm:gap-4">
        <li>
          <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label={t('common.previous')} className={cn(circle, 'border-primary text-primary disabled:border-line disabled:text-line-strong')}>
            <ChevronLeft className="size-5 rtl:-scale-x-100" aria-hidden />
          </button>
        </li>
        {pageItems(page, totalPages).map((item, i) => (
          <li key={`${item}-${i}`}>
            {item === '…' ? (
              <span className={cn(circle, 'border-muted text-muted')} aria-hidden>
                …
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onChange(item)}
                aria-current={item === page ? 'page' : undefined}
                aria-label={t('pagination.page', { number: item })}
                className={cn(circle, item === page ? 'border-primary bg-primary text-white' : 'border-muted text-muted hover:border-primary hover:text-primary')}
              >
                {formatNumber(item, i18n.language)}
              </button>
            )}
          </li>
        ))}
        <li>
          <button type="button" disabled={page >= totalPages} onClick={() => onChange(page + 1)} aria-label={t('common.next')} className={cn(circle, 'border-primary text-primary disabled:border-line disabled:text-line-strong')}>
            <ChevronRight className="size-5 rtl:-scale-x-100" aria-hidden />
          </button>
        </li>
      </ul>
    </nav>
  )
}
