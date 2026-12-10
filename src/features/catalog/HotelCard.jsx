import { Link, useLocation, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Heart, MapPin, Star } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { useLocalize } from '@/i18n/useLocalize'
import { useMoney } from '@/hooks/useMoney'
import { useFavorites } from '@/store/favorites'
import { useIsSignedIn } from '@/store/auth'
import { toast } from '@/store/toast'
import { formatNumber } from '@/lib/format'
import { cn } from '@/lib/cn'

const LOW_AVAILABILITY = 5

export function FavoriteButton({ hotelId, className }) {
  const { t } = useTranslation()
  const signedIn = useIsSignedIn()
  const navigate = useNavigate()
  const location = useLocation()
  const saved = useFavorites((s) => s.ids.includes(hotelId))
  const toggle = useFavorites((s) => s.toggle)
  const restore = useFavorites((s) => s.restore)

  const onClick = () => {
    if (!signedIn) {
      navigate(`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`)
      return
    }
    const index = useFavorites.getState().ids.indexOf(hotelId)
    toggle(hotelId)
    if (index >= 0) {
      toast({ message: t('favorites.removed'), duration: 5000, action: { label: t('favorites.undo'), onClick: () => restore(hotelId, index) } })
    } else {
      toast({ message: t('favorites.added'), tone: 'success' })
    }
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={t(saved ? 'hotel.removeFavorite' : 'hotel.addFavorite')}
      className={cn('flex size-9 items-center justify-center rounded-full bg-black/20 text-white backdrop-blur-sm transition-[background-color,scale] hover:scale-110 hover:bg-black/35 active:scale-90', className)}
    >
      <Heart key={saved ? 'on' : 'off'} className={cn('size-5 transition-colors', saved && 'animate-heart-pop fill-danger text-danger')} aria-hidden />
    </button>
  )
}

/** Vertical hotel card (home carousels, similar hotels, favorites, offers). Price is "from" the cheapest room. `note` adds a line under the location. */
export function HotelCard({ hotel, search = '', note }) {
  const { t, i18n } = useTranslation()
  const localize = useLocalize()
  const money = useMoney()
  const href = `/hotels/${hotel.id}${search}`
  const name = localize(hotel.name)

  return (
    <article
      data-reveal
      className="group flex h-full flex-col overflow-hidden rounded-[20px] bg-white shadow-[0_0_24px_rgba(15,106,229,0.16)] transition-[translate,box-shadow] duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_18px_40px_rgba(15,106,229,0.24)]"
    >
      <div className="relative h-56 overflow-hidden rounded-t-[20px] sm:h-[268px]">
        <img
          src={hotel.image}
          alt={name}
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
          {hotel.discountPercent ? (
            <span className="rounded-full bg-accent px-3 py-1 text-sm font-bold text-navy">
              {t('hotel.off', { percent: hotel.discountPercent })}
            </span>
          ) : hotel.roomsLeft <= LOW_AVAILABILITY ? (
            <span className="rounded-full bg-black/20 px-3 py-1 text-sm font-medium text-white backdrop-blur-sm">
              {t('hotel.roomsLeft', { count: hotel.roomsLeft })}
            </span>
          ) : (
            <span />
          )}
          <FavoriteButton hotelId={hotel.id} />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-xl leading-snug font-bold text-ink">
            <Link to={href} className="hover:text-primary">
              {name}
            </Link>
          </h3>
          <span className="mt-1 flex shrink-0 items-center gap-1 text-sm font-semibold text-subtle">
            <Star className="size-4 fill-star text-star" aria-hidden />
            <span className="sr-only">{t('hotel.rating')}</span>
            {formatNumber(hotel.rating, i18n.language)}
          </span>
        </div>
        <p className="flex items-center gap-1.5 text-sm text-subtle">
          <MapPin className="size-4 shrink-0" aria-hidden />
          {localize(hotel.destination.name)}, {localize(hotel.destination.country)}
        </p>
        {note}

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-4">
          <div className="flex flex-col">
            <span className="text-sm text-subtle">{t('hotel.from')}</span>
            <span className="flex items-baseline gap-2">
              <span className="text-[22px] leading-none font-bold text-primary">{money(hotel.priceFrom)}</span>
              {hotel.originalPrice && (
                <span className="text-sm text-subtle line-through">{money(hotel.originalPrice)}</span>
              )}
            </span>
            <span className="text-sm text-subtle">{t('hotel.perNight')}</span>
          </div>
          <Button to={href} size="lg" className="px-5 text-lg" aria-label={t('hotel.viewDetailsOf', { name })}>
            {t('hotel.viewDetails')}
          </Button>
        </div>
      </div>
    </article>
  )
}

export function HotelCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-[20px] bg-white shadow-card">
      <Skeleton className="h-56 rounded-none sm:h-[268px]" />
      <div className="flex flex-col gap-3 p-4">
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="mt-4 h-12 w-full" />
      </div>
    </div>
  )
}
