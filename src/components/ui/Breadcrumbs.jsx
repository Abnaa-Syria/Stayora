import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ChevronRight } from 'lucide-react'

/** items: [{ label, to? }]; the last item is the current page. */
export function Breadcrumbs({ items }) {
  const { t } = useTranslation()
  return (
    <nav aria-label={t('common.breadcrumb')}>
      <ol className="flex flex-wrap items-center gap-2 text-base text-muted">
        {items.map((item, i) => {
          const last = i === items.length - 1
          return (
            <li key={item.label} className="flex items-center gap-2">
              {last || !item.to ? (
                <span aria-current={last ? 'page' : undefined} className={last ? 'font-semibold text-primary' : undefined}>
                  {item.label}
                </span>
              ) : (
                <Link to={item.to} className="hover:text-primary">
                  {item.label}
                </Link>
              )}
              {!last && <ChevronRight className="size-4 rtl:-scale-x-100" aria-hidden />}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
