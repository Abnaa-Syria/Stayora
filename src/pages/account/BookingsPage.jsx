import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Luggage } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { QueryError } from '@/components/ui/QueryError'
import { useBookings } from '@/features/booking/queries'
import { bookingTab, displayStatus } from '@/lib/cancellation'
import { formatNumber, toIsoDate } from '@/lib/format'
import { cn } from '@/lib/cn'
import { BookingCard, BookingCardSkeleton, EmptyState, PageTitle } from './BookingCard'

const TABS = ['upcoming', 'past', 'cancelled']

/** Upcoming, past and cancelled stays (requirements doc, section 5.4). The tab lives in the URL. */
export default function BookingsPage() {
  const { t, i18n } = useTranslation()
  const [params, setParams] = useSearchParams()
  const [today] = useState(() => toIsoDate(new Date()))
  const tab = TABS.includes(params.get('tab')) ? params.get('tab') : 'upcoming'
  const { data, isPending, isError, refetch } = useBookings()

  const groups = useMemo(() => {
    const out = { upcoming: [], past: [], cancelled: [] }
    for (const b of data ?? []) out[bookingTab(b, today)].push(b)
    // Next stay first; past and cancelled most recent first.
    out.upcoming.sort((a, b) => a.stay.checkIn.localeCompare(b.stay.checkIn))
    out.past.sort((a, b) => b.stay.checkIn.localeCompare(a.stay.checkIn))
    return out
  }, [data, today])

  const select = (next) => setParams(next === 'upcoming' ? {} : { tab: next }, { replace: true })
  const onKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!step) return
    const dir = i18n.dir() === 'rtl' ? -step : step
    const next = TABS[(TABS.indexOf(tab) + dir + TABS.length) % TABS.length]
    select(next)
    document.getElementById(`tab-${next}`)?.focus()
  }

  return (
    <>
      <PageTitle subtitle={t('bookings.subtitle')}>{t('account.bookings')}</PageTitle>
      <div role="tablist" aria-label={t('account.bookings')} onKeyDown={onKeyDown} className="mb-6 flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map((key) => (
          <button
            key={key}
            id={`tab-${key}`}
            type="button"
            role="tab"
            aria-selected={tab === key}
            aria-controls="bookings-panel"
            tabIndex={tab === key ? 0 : -1}
            onClick={() => select(key)}
            className={cn(
              '-mb-px flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 font-semibold transition-colors',
              tab === key ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-navy',
            )}
          >
            {t(`bookings.tabs.${key}`)}
            {data && <span className={cn('rounded-full px-2 py-0.5 text-xs', tab === key ? 'bg-primary text-white' : 'bg-surface text-muted')}>{formatNumber(groups[key].length, i18n.language)}</span>}
          </button>
        ))}
      </div>

      <div id="bookings-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="flex flex-col gap-4">
        {isPending ? (
          [0, 1, 2].map((i) => <BookingCardSkeleton key={i} />)
        ) : isError ? (
          <QueryError onRetry={refetch} />
        ) : groups[tab].length ? (
          groups[tab].map((b) => <BookingCard key={b.id} booking={b} status={displayStatus(b, today)} />)
        ) : (
          <EmptyState icon={Luggage} title={t(`bookings.empty.${tab}`)} text={t('bookings.empty.text')} action={<Button to="/hotels">{t('bookings.empty.cta')}</Button>} />
        )}
      </div>
    </>
  )
}
