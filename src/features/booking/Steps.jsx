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
                    'flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold',
                    done && 'bg-success text-white',
                    active && 'bg-primary text-white',
                    !done && !active && 'bg-surface text-subtle',
                  )}
                >
                  {done ? <Check className="size-4" aria-hidden /> : i + 1}
                </span>
                <span className={cn('text-sm font-semibold', active ? 'text-navy' : 'text-subtle', !active && 'max-sm:sr-only')}>
                  {t(`bookingFlow.steps.${step}`)}
                  {done && <span className="sr-only"> ({t('bookingFlow.steps.done')})</span>}
                </span>
              </span>
              {i < STEPS.length - 1 && <span aria-hidden className={cn('h-0.5 flex-1 rounded-full', done ? 'bg-success' : 'bg-line')} />}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
