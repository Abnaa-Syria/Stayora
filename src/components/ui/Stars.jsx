import { Star } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'

/** Hotel class as filled stars (screen readers hear "5-star hotel"). */
export function Stars({ count, size = 'size-4', className }) {
  const { t } = useTranslation()
  return (
    <span className={cn('inline-flex items-center gap-1', className)} role="img" aria-label={t('hotel.starClass', { count })}>
      {Array.from({ length: count }, (_, i) => (
        <Star key={i} className={cn(size, 'fill-star text-star')} aria-hidden />
      ))}
    </span>
  )
}
