import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Check, Coffee, MapPin, UserRound, Waves, Wifi } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { Stars } from '@/components/ui/Stars'
import { useLocalize } from '@/i18n/useLocalize'
import { useMoney } from '@/hooks/useMoney'
import { formatNumber } from '@/lib/format'
import { FavoriteButton } from './HotelCard'

const FEATURE_ICONS = { wifi: Wifi, breakfast: Coffee, pool: Waves }

/**
 * Horizontal result card. With dates, it also shows the total for the stay
 * (nightly price × nights × rooms, before taxes).
 */
export function HotelListCard({ hotel, search, nights, rooms }) {
  const { t, i18n } = useTranslation()
  const localize = useLocalize()
  const money = useMoney()
  const name = localize(hotel.name)
  const href = `/hotels/${hotel.id}${search}`
  const features = ['wifi', 'breakfast', 'pool'].filter((f) => hotel.amenities.includes(f)).slice(0, 2)

  return (
    <article
      data-reveal
      className="group flex flex-col overflow-hidden rounded-xl border border-line bg-white transition-[translate,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_14px_36px_rgba(15,106,229,0.16)] md:flex-row"
    >
      <div className="relative h-52 shrink-0 overflow-hidden md:h-auto md:w-[300px]">
        <img src={hotel.image} alt={name} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between">
          {hotel.discountPercent ? (
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-navy">{t('hotel.off', { percent: hotel.discountPercent })}</span>
          ) : hotel.rating >= 4.7 ? (
            <span className="rounded-full bg-accent/90 px-3 py-1 text-xs font-semibold text-navy">{t('hotel.topRated')}</span>
          ) : (
            <span />
          )}
          <FavoriteButton hotelId={hotel.id} className="size-8" />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5 md:flex-row">
        <div className="flex flex-1 flex-col gap-2">
          <h3 className="text-xl font-bold text-ink">
            <Link to={href} className="hover:text-primary">
              {name}
            </Link>
          </h3>
          <p className="flex flex-wrap items-center gap-2 text-sm text-subtle">
            <Stars count={hotel.stars} />
            <span className="font-semibold text-ink">{formatNumber(hotel.rating, i18n.language)}</span>
            <span>({t('hotel.reviews', { count: hotel.reviewCount })})</span>
          </p>
          <p className="flex items-center gap-1.5 text-sm text-subtle">
            <MapPin className="size-4 shrink-0" aria-hidden />
            {localize(hotel.destination.name)}, {localize(hotel.destination.country)}
          </p>
          <ul className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-3 text-sm text-muted">
            <li>{t(`propertyTypes.${hotel.type}`)}</li>
            <li className="flex items-center gap-1">
              <UserRound className="size-4" aria-hidden />
              {t('hotel.upToGuests', { count: hotel.maxGuests })}
            </li>
            {features.map((f) => {
              const Icon = FEATURE_ICONS[f]
              return (
                <li key={f} className="flex items-center gap-1">
                  <Icon className="size-4" aria-hidden />
                  {t(`amenities.${f}`)}
                </li>
              )
            })}
          </ul>
          {hotel.freeCancellation && (
            <p className="flex items-center gap-1.5 text-sm text-success">
              <Check className="size-4" aria-hidden />
              {t('amenities.freeCancellation')}
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-row items-end justify-between gap-4 border-t border-line pt-4 md:w-40 md:flex-col md:border-t-0 md:border-s md:ps-5 md:pt-0">
          <div className="flex flex-col md:items-end md:text-end">
            <span className="text-xs text-subtle">{t('hotel.from')}</span>
            {hotel.originalPrice && <span className="text-sm text-subtle line-through">{money(hotel.originalPrice)}</span>}
            <span className="text-2xl leading-tight font-bold text-navy">{money(hotel.priceFrom)}</span>
            <span className="text-sm text-subtle">{t('hotel.perNight')}</span>
            {nights > 0 && (
              <span className="mt-1 text-xs text-muted">
                {t('hotel.totalFor', { price: money(hotel.priceFrom * nights * rooms), count: nights })}
              </span>
            )}
          </div>
          <Button to={href} size="lg" className="px-5 text-lg" aria-label={t('hotel.viewDetailsOf', { name })}>
            {t('hotel.viewDetails')}
          </Button>
        </div>
      </div>
    </article>
  )
}

export function HotelListCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-line md:h-[220px] md:flex-row">
      <Skeleton className="h-52 rounded-none md:h-full md:w-[300px]" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <Skeleton className="h-6 w-1/2" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="mt-auto h-4 w-2/3" />
      </div>
    </div>
  )
}
