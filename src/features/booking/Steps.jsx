import { useTranslation } from 'react-i18next'
import { Check } from 'lucide-react'
import { cn } from '@/lib/cn'

const STEPS = ['addOns', 'payment', 'confirmation']

/** Booking progress: 1 Add-ons, 2 Payment, 3 Confirmation. `current` is the step index. */
export function Steps({ current }) {
  const { t } = useTranslation()
  return (
    <nav aria-label={t('bookingFlow.steps.label')} className="print:hidden">
      <ol className="flex items-center gap-2 sm:gap-3">
        {STEPS.map((step, i) => {
          const done = i < current
          const active = i === current
          return (
            <li key={step} className="flex flex-1 items-center gap-2 last:flex-none sm:gap-3">
              <span className="flex items-center gap-2" aria-current={active ? 'step' : undefined}>
                <span
                  className={cn(
                    'flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-colors duration-500',
                    active && 'ring-4 ring-primary/15',
                    done && 'bg-success text-white',
                    active && 'bg-primary text-white',
                    !done && !active && 'bg-surface text-subtle',
                  )}
                >
                  {done ? <Check className="size-4 animate-[pop-in_0.35s_var(--ease-spring)_both]" aria-hidden /> : i + 1}
                </span>
                <span className={cn('text-sm font-semibold', active ? 'text-navy' : 'text-subtle', !active && 'max-sm:sr-only')}>
                  {t(`bookingFlow.steps.${step}`)}
                  {done && <span className="sr-only"> ({t('bookingFlow.steps.done')})</span>}
                </span>
              </span>
              {i < STEPS.length - 1 && (
                <span aria-hidden className="relative h-0.5 flex-1 overflow-hidden rounded-full bg-line">
                  <span className={cn('absolute inset-0 origin-left rounded-full bg-success transition-transform duration-700 rtl:origin-right', done ? 'scale-x-100' : 'scale-x-0')} />
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
