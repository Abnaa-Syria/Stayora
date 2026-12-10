import { useCallback, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useDismiss } from '@/hooks/useDismiss'
import { formatNumber } from '@/lib/format'
import { cn } from '@/lib/cn'
import { Panel } from './Field'
import { fieldBoxClass } from './fieldBoxClass'
import { GUEST_LIMITS } from './searchParams'

function Stepper({ label, hint, value, min, max, onChange }) {
  const { t, i18n } = useTranslation()
  const btn =
    'flex size-9 items-center justify-center rounded-full border border-primary text-primary hover:bg-primary-soft disabled:border-line disabled:text-line-strong disabled:hover:bg-transparent'
  return (
    <div className="flex items-center justify-between gap-6 py-3">
      <div className="flex flex-col">
        <span className="font-semibold text-navy">{label}</span>
        {hint && <span className="text-sm text-subtle">{hint}</span>}
      </div>
      <div className="flex items-center gap-3">
        <button type="button" className={btn} disabled={value <= min} onClick={() => onChange(value - 1)} aria-label={t('search.decrease', { label })}>
          <Minus className="size-4" aria-hidden />
        </button>
        <span className="w-6 text-center text-lg font-semibold" aria-live="polite">
          {formatNumber(value, i18n.language)}
        </span>
        <button type="button" className={btn} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label={t('search.increase', { label })}>
          <Plus className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  )
}

/** Adults / children / rooms. `value`: { adults, children, rooms }. Rooms never exceed adults. */
export function GuestsField({ id, value, onChange, tone = 'glass', panelClassName }) {
  const { t } = useTranslation()
  const rootRef = useRef(null)
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  useDismiss(rootRef, open, close)

  const set = (key) => (n) => {
    const next = { ...value, [key]: n }
    if (next.rooms > next.adults) next.rooms = next.adults
    onChange(next)
  }

  return (
    <div ref={rootRef} className="relative w-full">
      <button id={id} type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={cn(fieldBoxClass(tone), 'truncate')}>
        <span className="truncate">{[t('search.adultsCount', { count: value.adults }), t('search.childrenCount', { count: value.children }), t('search.roomsCount', { count: value.rooms })].join(' · ')}</span>
      </button>
      {open && (
        <Panel role="dialog" aria-label={t('search.occupancy')} className={cn('end-0 w-80 max-w-[calc(100vw-2rem)] sm:start-0 sm:end-auto', panelClassName)}>
          <div className="divide-y divide-line">
            <Stepper label={t('search.adults')} hint={t('search.adultsHint')} value={value.adults} {...GUEST_LIMITS.adults} onChange={set('adults')} />
            <Stepper label={t('search.children')} hint={t('search.childrenHint')} value={value.children} {...GUEST_LIMITS.children} onChange={set('children')} />
            <Stepper label={t('search.rooms')} value={value.rooms} min={GUEST_LIMITS.rooms.min} max={Math.min(GUEST_LIMITS.rooms.max, value.adults)} onChange={set('rooms')} />
          </div>
          <Button block size="sm" className="mt-3" onClick={close}>
            {t('common.done')}
          </Button>
        </Panel>
      )}
    </div>
  )
}
