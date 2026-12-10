import { useCallback, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { DayPicker } from 'react-day-picker'
import { ar, enUS } from 'react-day-picker/locale'
import { addDays, startOfToday } from 'date-fns'
import 'react-day-picker/style.css'
import './daypicker.css'
import { Button } from '@/components/ui/Button'
import { useDismiss } from '@/hooks/useDismiss'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { formatDate, nightsBetween, parseIsoDate, toIsoDate } from '@/lib/format'
import { cn } from '@/lib/cn'
import { Panel } from './Field'
import { fieldBoxClass } from './fieldBoxClass'

const MAX_NIGHTS = 30

/**
 * Check-in / check-out picker. `value`: { checkIn, checkOut } as ISO dates or ''.
 * onChange receives complete ranges only (or both empty): a check-in waiting for its check-out
 * stays inside the field, so parents that keep dates in the URL never see half a range.
 */
export function DateRangeField({ id, value: committed, onChange, tone = 'glass', panelClassName }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const rootRef = useRef(null)
  const [open, setOpen] = useState(false)
  // A check-in picked while the check-out is still open; dropped if the panel closes first.
  const [draft, setDraft] = useState(null)
  const value = draft ?? committed
  const twoMonths = useMediaQuery('(min-width: 768px)')
  const close = useCallback(() => {
    setOpen(false)
    setDraft(null)
  }, [])
  useDismiss(rootRef, open, close)

  const [today] = useState(() => startOfToday())
  const selected = value.checkIn
    ? { from: parseIsoDate(value.checkIn), to: value.checkOut ? parseIsoDate(value.checkOut) : undefined }
    : undefined
  const nights = value.checkIn && value.checkOut ? nightsBetween(value.checkIn, value.checkOut) : 0

  const short = { day: 'numeric', month: 'short', year: undefined }
  const text =
    value.checkIn && value.checkOut
      ? `${formatDate(value.checkIn, lang, short)} — ${formatDate(value.checkOut, lang, short)} · ${t('search.nights', { count: nights })}`
      : null

  const onSelect = (range) => {
    const checkIn = range?.from ? toIsoDate(range.from) : ''
    const checkOut = range?.to && range.to > range.from ? toIsoDate(range.to) : ''
    if (checkIn && checkOut) {
      onChange({ checkIn, checkOut })
      close()
    } else if (checkIn) {
      setDraft({ checkIn, checkOut: '' })
    } else {
      clear()
    }
  }

  const clear = () => {
    setDraft(null)
    onChange({ checkIn: '', checkOut: '' })
  }

  return (
    <div ref={rootRef} className="relative w-full">
      <button
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => (open ? close() : setOpen(true))}
        className={cn(fieldBoxClass(tone), 'truncate')}
      >
        <span className={cn('truncate', !text && (tone === 'glass' ? 'text-white/90' : 'text-subtle'))}>
          {text ?? t('search.datesPlaceholder')}
        </span>
      </button>
      {open && (
        <Panel role="dialog" aria-label={t('search.dates')} className={cn('start-0 w-max max-w-[calc(100vw-2rem)]', panelClassName)}>
          <DayPicker
            className="stayora-rdp"
            mode="range"
            min={1}
            max={MAX_NIGHTS}
            numberOfMonths={twoMonths ? 2 : 1}
            selected={selected}
            onSelect={onSelect}
            disabled={{ before: today }}
            startMonth={today}
            endMonth={addDays(today, 365)}
            defaultMonth={selected?.from ?? today}
            locale={lang === 'ar' ? ar : enUS}
            dir={i18n.dir()}
            excludeDisabled
          />
          <div className="mt-3 flex items-center justify-between gap-4 border-t border-line pt-3">
            <span className="text-sm text-muted">
              {nights ? t('search.nights', { count: nights }) : value.checkIn ? t('search.pickCheckOut') : t('search.pickCheckIn')}
            </span>
            <div className="flex gap-2">
              {value.checkIn && (
                <Button variant="ghost" size="sm" onClick={clear}>
                  {t('common.clear')}
                </Button>
              )}
              <Button size="sm" onClick={close}>
                {t('common.done')}
              </Button>
            </div>
          </div>
        </Panel>
      )}
    </div>
  )
}
