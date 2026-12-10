import { useState } from 'react'
import { subHours } from 'date-fns'
import { useTranslation } from 'react-i18next'
import { BedDouble, CalendarDays, CalendarX, Check, Clock, Copy, ExternalLink, MapPin, MessageSquare, Plane, ShieldCheck, UserRound, Wallet } from 'lucide-react'
import { Skeleton } from '@/components/ui/Skeleton'
import { Stars } from '@/components/ui/Stars'
import { useLocalize } from '@/i18n/useLocalize'
import { useMoney } from '@/hooks/useMoney'
import { formatDate, parseIsoDate } from '@/lib/format'
import { cn } from '@/lib/cn'
import { OrderSummary } from './OrderSummary'

export function CopyButton({ text }) {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard blocked: the number stays visible to copy by hand.
    }
  }
  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-sm font-semibold text-primary hover:bg-primary-soft print:hidden"
    >
      {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
      <span aria-live="polite">{copied ? t('bookingFlow.confirmation.copied') : t('bookingFlow.confirmation.copy')}</span>
    </button>
  )
}

const STATUS_STYLES = {
  confirmed: 'bg-success/10 text-success',
  completed: 'bg-surface text-muted',
  cancelled: 'bg-danger/10 text-danger',
}

/** Confirmed (green), Completed (grey) or Cancelled (red). */
export function StatusBadge({ status, className }) {
  const { t } = useTranslation()
  return <span className={cn('rounded-full px-3 py-1 text-xs font-bold', STATUS_STYLES[status], className)}>{t(`bookings.status.${status}`)}</span>
}

function Item({ icon: Icon, label, children }) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
      <div className="flex min-w-0 flex-col">
        <dt className="text-sm text-subtle">{label}</dt>
        <dd className="font-semibold text-navy">{children}</dd>
      </div>
    </div>
  )
}

function Card({ title, children, className }) {
  return (
    <section className={cn('flex flex-col gap-5 rounded-2xl border border-line bg-white p-5 sm:p-6 print:break-inside-avoid', className)}>
      <h2 className="text-xl font-bold text-navy">{title}</h2>
      {children}
    </section>
  )
}

/** Stay details, useful information and the price summary of a booking. Used by confirmation and booking details. */
export function BookingInfo({ booking }) {
  const { t, i18n } = useTranslation()
  const localize = useLocalize()
  const money = useMoney()
  const lang = i18n.language
  const { hotel, room, stay, payment, guest, cancellation } = booking
  const day = (iso) => formatDate(iso, lang, { weekday: 'long' })
  const cancelUntil = room.freeCancellationHours
    ? formatDate(subHours(parseIsoDate(stay.checkIn), room.freeCancellationHours), lang, { hour: 'numeric', minute: '2-digit' })
    : null
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${hotel.name.en}, ${hotel.destination.name.en}, ${hotel.destination.country.en}`)}`
  const transfers = booking.addOns.filter((a) => a.details)

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_400px] print:grid-cols-1">
      <div className="flex flex-col gap-6">
        {cancellation && (
          <Card title={t('bookings.cancelled.title')} className="border-danger/30 bg-danger/5">
            <dl className="grid gap-5 sm:grid-cols-2">
              <Item icon={CalendarX} label={t('bookings.cancelled.on')}>
                {formatDate(new Date(cancellation.at), lang)}
              </Item>
              <Item icon={Wallet} label={t('bookings.cancelled.refund')}>
                {cancellation.refund > 0 ? money(cancellation.refund) : t('bookings.cancelled.noRefund')}
                {cancellation.fee > 0 && <span className="block text-sm font-normal text-muted">{t('bookings.cancelled.fee', { amount: money(cancellation.fee) })}</span>}
              </Item>
            </dl>
          </Card>
        )}

        <Card title={t('bookingFlow.confirmation.yourStay')}>
          <div className="flex gap-4">
            <img src={hotel.image} alt="" className="size-24 shrink-0 rounded-xl object-cover" />
            <div className="flex flex-col gap-1">
              <p className="text-lg font-bold text-navy">{localize(hotel.name)}</p>
              <Stars count={hotel.stars} />
              <p className="flex items-center gap-1 text-sm text-muted">
                <MapPin className="size-4" aria-hidden />
                {localize(hotel.destination.name)}, {localize(hotel.destination.country)}
              </p>
            </div>
          </div>
          <dl className="grid gap-5 sm:grid-cols-2">
            <Item icon={CalendarDays} label={t('bookingFlow.summary.arrival')}>
              {day(stay.checkIn)}
            </Item>
            <Item icon={CalendarDays} label={t('bookingFlow.summary.departure')}>
              {day(stay.checkOut)}
            </Item>
            <Item icon={BedDouble} label={t('bookingFlow.confirmation.room')}>
              {localize(room.name)}
              {stay.rooms > 1 && ` × ${stay.rooms}`}
            </Item>
            <Item icon={UserRound} label={t('bookingFlow.confirmation.guests')}>
              {[t('search.adultsCount', { count: stay.adults }), stay.children > 0 && t('search.childrenCount', { count: stay.children })]
                .filter(Boolean)
                .join(lang === 'ar' ? '، ' : ', ')}
              <span className="block text-sm font-normal text-muted">
                {guest.firstName} {guest.lastName}
              </span>
            </Item>
            <Item icon={Wallet} label={t('bookingFlow.confirmation.payment')}>
              <span className="flex flex-wrap items-center gap-2">
                {t(`bookingFlow.methods.${payment.method}.title`)}
                {payment.last4 && (
                  <bdi dir="ltr" className="font-normal text-muted">
                    •••• {payment.last4}
                  </bdi>
                )}
                <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-bold', payment.status === 'paid' ? 'bg-success/10 text-success' : 'bg-accent/20 text-navy')}>
                  {t(`bookingFlow.paymentStatus.${payment.status}`)}
                </span>
              </span>
            </Item>
            {guest.requests && (
              <Item icon={MessageSquare} label={t('bookingFlow.checkout.requests')}>
                <span className="font-normal">{guest.requests}</span>
              </Item>
            )}
            {transfers.map((a) => (
              <Item key={a.id} icon={Plane} label={localize(a.title)}>
                <bdi dir="ltr">{a.details.flightNumber}</bdi> · {t('bookingFlow.flight.arrivesAt', { time: a.details.arrivalTime })}
              </Item>
            ))}
          </dl>
        </Card>

        <Card title={t('bookingFlow.confirmation.goodToKnow')}>
          <dl className="grid gap-5 sm:grid-cols-2">
            <Item icon={Clock} label={t('bookingFlow.confirmation.checkInOut')}>
              {t('bookingFlow.confirmation.times', { checkIn: hotel.checkIn, checkOut: hotel.checkOut })}
            </Item>
            <Item icon={MapPin} label={t('bookingFlow.confirmation.address')}>
              {localize(hotel.destination.name)}, {localize(hotel.destination.country)}
              <a href={mapUrl} target="_blank" rel="noreferrer" className="mt-1 flex w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline print:hidden">
                {t('bookingFlow.confirmation.map')}
                <ExternalLink className="size-3.5" aria-hidden />
                <span className="sr-only">({t('bookingFlow.confirmation.newTab')})</span>
              </a>
            </Item>
            <Item icon={ShieldCheck} label={t('bookingFlow.confirmation.cancellation')}>
              <span className="font-normal">{cancelUntil ? t('booking.freeCancelUntil', { date: cancelUntil }) : t('booking.nonRefundable')}</span>
            </Item>
          </dl>
        </Card>
      </div>

      <OrderSummary hotel={hotel} room={room} stay={stay} pricing={booking.pricing} addOns={booking.addOns} />
    </div>
  )
}

/** Loading state of a booking page. */
export function BookingSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-40 w-full" />
      <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
        <Skeleton className="h-96" />
        <Skeleton className="h-96" />
      </div>
    </div>
  )
}

