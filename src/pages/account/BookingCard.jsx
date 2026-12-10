import { useTranslation } from 'react-i18next'
import { CalendarDays, MapPin, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatusBadge } from '@/features/booking/BookingInfo'
import { useLocalize } from '@/i18n/useLocalize'
import { useMoney } from '@/hooks/useMoney'
import { formatDate } from '@/lib/format'

/** Horizontal booking card (requirements doc, section 5.4). */
export function BookingCard({ booking, status }) {
  const { t, i18n } = useTranslation()
  const localize = useLocalize()
  const money = useMoney()
  const { hotel, stay } = booking
  const name = localize(hotel.name)
  const date = (iso) => formatDate(iso, i18n.language)

  return (
    <article
      data-reveal
      className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_14px_36px_rgba(15,106,229,0.14)] sm:flex-row"
    >
      <img src={hotel.image} alt="" loading="lazy" className="h-44 w-full object-cover sm:h-auto sm:w-56" />
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h3 className="text-lg font-bold text-navy">{name}</h3>
            <p className="flex items-center gap-1 text-sm text-muted">
              <MapPin className="size-4 shrink-0" aria-hidden />
              {localize(hotel.destination.name)}, {localize(hotel.destination.country)}
            </p>
          </div>
          <StatusBadge status={status} />
        </div>

        <dl className="grid gap-3 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-subtle">{t('bookings.card.dates')}</dt>
            <dd className="flex items-center gap-1.5 font-semibold text-navy">
              <CalendarDays className="size-4 shrink-0 text-primary" aria-hidden />
              {date(stay.checkIn)} – {date(stay.checkOut)}
            </dd>
          </div>
          <div>
            <dt className="text-subtle">{t('bookingFlow.confirmation.number')}</dt>
            <dd className="font-semibold text-navy" dir="ltr">
              <bdi>{booking.id}</bdi>
            </dd>
          </div>
          <div>
            <dt className="text-subtle">{t('bookingFlow.summary.total')}</dt>
            <dd className="font-bold text-primary">{money(booking.pricing.total)}</dd>
          </div>
        </dl>

        <div className="mt-auto flex flex-wrap justify-end gap-2">
          {status === 'completed' && (
            <Button to={`/hotels/${hotel.id}`} variant="ghost" size="sm" aria-label={t('bookings.card.bookAgainNamed', { name })}>
              <RotateCcw className="size-4" aria-hidden />
              {t('bookings.card.bookAgain')}
            </Button>
          )}
          <Button to={`/account/bookings/${booking.id}`} variant="outline" size="sm" aria-label={t('bookings.card.viewNamed', { name })}>
            {t('bookings.card.view')}
          </Button>
        </div>
      </div>
    </article>
  )
}

export function BookingCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-line sm:flex-row">
      <Skeleton className="h-44 rounded-none sm:h-40 sm:w-56" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <Skeleton className="h-6 w-1/2" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  )
}

/** Empty state: icon, why it's empty, next step. */
export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div data-reveal="scale" className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line-strong px-6 py-14 text-center">
      <span className="flex size-16 animate-float items-center justify-center rounded-full bg-primary-soft text-primary">
        <Icon className="size-8" aria-hidden />
      </span>
      <h2 className="text-lg font-bold text-navy">{title}</h2>
      <p className="max-w-sm text-muted">{text}</p>
      {action}
    </div>
  )
}

export function PageTitle({ children, subtitle }) {
  return (
    <div className="mb-6 flex flex-col gap-1">
      <h1 className="text-2xl font-bold text-navy sm:text-3xl">{children}</h1>
      {subtitle && <p className="text-muted">{subtitle}</p>}
    </div>
  )
}

