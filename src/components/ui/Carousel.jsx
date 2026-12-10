import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/cn'

/** The two round arrow buttons from the design (muted when there is nowhere to go). */
export function CarouselArrows({ carousel, className }) {
  const { t } = useTranslation()
  const btn = (enabled) =>
    cn(
      'flex size-10 items-center justify-center rounded-full border transition-colors',
      enabled ? 'border-primary text-primary hover:bg-primary-soft' : 'border-muted/50 text-muted/60 cursor-default',
    )
  return (
    <div className={cn('flex items-center gap-4', className)}>
      <button type="button" onClick={carousel.prev} disabled={!carousel.canPrev} aria-label={t('common.previous')} className={btn(carousel.canPrev)}>
        <ChevronLeft className="size-5 rtl:-scale-x-100" aria-hidden />
      </button>
      <button type="button" onClick={carousel.next} disabled={!carousel.canNext} aria-label={t('common.next')} className={btn(carousel.canNext)}>
        <ChevronRight className="size-5 rtl:-scale-x-100" aria-hidden />
      </button>
    </div>
  )
}

/** Viewport + track. Children are the slides; size them with `slideClassName`. */
export function Carousel({ carousel, children, slideClassName, className }) {
  return (
    <div ref={carousel.ref} className={cn('overflow-hidden', className)}>
      <div className="-ms-6 flex touch-pan-y py-6">
        {[children].flat().map((child, i) => (
          <div key={child?.key ?? i} className={cn('min-w-0 shrink-0 grow-0 ps-6', slideClassName)}>
            {child}
          </div>
        ))}
      </div>
    </div>
  )
}
