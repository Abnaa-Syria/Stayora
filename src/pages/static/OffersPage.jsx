import { useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Clock, Lock, TicketPercent } from 'lucide-react'
import heroImage from '@/assets/hotels/hero.webp'
import { PageHero } from '@/components/layout/PageHero'
import { Button } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { QueryError } from '@/components/ui/QueryError'
import { HotelCard, HotelCardSkeleton } from '@/features/catalog/HotelCard'
import { api } from '@/lib/api'
import { formatNumber } from '@/lib/format'
import { useIsSignedIn } from '@/store/auth'
import { EmptyState } from '@/pages/account/BookingCard'

const TYPES = ['all', 'weekend', 'lastMinute', 'longStay', 'members']
const DAY = 86_400_000

function useOffers(type) {
  const signedIn = useIsSignedIn()
  return useQuery({
    queryKey: ['offers', type, signedIn],
    queryFn: ({ signal }) => api('/offers', { params: { type }, signal }),
    placeholderData: keepPreviousData,
  })
}

/** "Ends in 3 days" / "Ends today". */
function EndsIn({ endsAt, now }) {
  const { t } = useTranslation()
  const days = Math.max(0, Math.floor((new Date(endsAt) - now) / DAY))
  return (
    <p className="flex items-center gap-1.5 text-sm font-semibold text-danger">
      <Clock className="size-4 shrink-0" aria-hidden />
      {days === 0 ? t('offers.endsToday') : t('offers.endsIn', { count: days })}
    </p>
  )
}

function OfferCard({ offer, now }) {
  const { t } = useTranslation()
  const location = useLocation()
  const note = (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary">{t(`offers.types.${offer.type}`)}</span>
      <EndsIn endsAt={offer.endsAt} now={now} />
    </div>
  )
  if (!offer.locked) return <HotelCard hotel={offer.hotel} note={note} />

  // Members-only deals are visible to guests but locked (requirements doc, section 5.8).
  return (
    <div className="relative h-full">
      <div aria-hidden inert className="h-full blur-[3px] select-none">
        <HotelCard hotel={offer.hotel} note={note} />
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-[20px] bg-white/60 p-6 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-navy text-white">
          <Lock className="size-6" aria-hidden />
        </span>
        <p className="text-lg font-bold text-navy">{t('offers.locked.title')}</p>
        <p className="text-sm text-muted">{t('offers.locked.text', { percent: offer.hotel.discountPercent })}</p>
        <Button to={`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`}>{t('offers.locked.cta')}</Button>
      </div>
    </div>
  )
}

/** Deals (requirements doc, section 5.8). The tab lives in the URL. */
export default function OffersPage() {
  const { t, i18n } = useTranslation()
  const [params, setParams] = useSearchParams()
  const [now] = useState(() => Date.now())
  const type = TYPES.includes(params.get('type')) ? params.get('type') : 'all'
  const { data, isPending, isError, refetch, isPlaceholderData } = useOffers(type)
  const counts = data?.counts ?? {}
  const total = Object.values(counts).reduce((a, b) => a + b, 0)

  return (
    <>
      <PageHero image={heroImage} eyebrow={t('offers.eyebrow')} title={t('offers.title')} subtitle={t('offers.subtitle')} />
      <section className="container-site flex flex-col gap-8 py-12 lg:py-16">
        <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1" role="group" aria-label={t('offers.filter')}>
          {TYPES.map((key) => (
            <Chip key={key} selected={type === key} onClick={() => setParams(key === 'all' ? {} : { type: key }, { replace: true, preventScrollReset: true })}>
              {t(`offers.types.${key}`)}
              {data && <span className="ms-2 text-sm opacity-70">{formatNumber(key === 'all' ? total : (counts[key] ?? 0), i18n.language)}</span>}
            </Chip>
          ))}
        </div>

        {isError ? (
          <QueryError onRetry={refetch} />
        ) : isPending ? (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <li key={i}>
                <HotelCardSkeleton />
              </li>
            ))}
          </ul>
        ) : data.items.length ? (
          <ul className={`grid gap-6 transition-opacity sm:grid-cols-2 lg:grid-cols-3 ${isPlaceholderData ? 'opacity-60' : ''}`}>
            {data.items.map((offer) => (
              <li key={offer.id}>
                <OfferCard offer={offer} now={now} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={TicketPercent} title={t('offers.empty.title')} text={t('offers.empty.text')} action={<Button to="/hotels">{t('offers.empty.cta')}</Button>} />
        )}
        <p className="text-sm text-muted">{t('offers.terms')}</p>
      </section>
    </>
  )
}
