import { useState } from 'react'
import { useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { subHours } from 'date-fns'
import { BedDouble, CalendarDays, Check, CircleCheck, Clock, Copy, Download, ExternalLink, MapPin, MessageSquare, Plane, ShieldCheck, UserRound, Wallet } from 'lucide-react'
import logo from '@/assets/brand/logo.svg'
import { Button } from '@/components/ui/Button'
import { QueryError } from '@/components/ui/QueryError'
import { Skeleton } from '@/components/ui/Skeleton'
import { Stars } from '@/components/ui/Stars'
import { OrderSummary } from '@/features/booking/OrderSummary'
import { useBooking } from '@/features/booking/queries'
import { Steps } from '@/features/booking/Steps'
import { useLocalize } from '@/i18n/useLocalize'
import { formatDate, parseIsoDate } from '@/lib/format'
import { cn } from '@/lib/cn'

function CopyButton({ text }) {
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
      className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm font-semibold text-primary hover:bg-primary-soft print:hidden"
    >
      {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
      <span aria-live="polite">{copied ? t('bookingFlow.confirmation.copied') : t('bookingFlow.confirmation.copy')}</span>
    </button>
  )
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

/** Step 3 of booking (requirements doc, section 5.3). Also the printable receipt. */
export default function ConfirmationPage() {
  const { bookingId } = useParams()
  const { t, i18n } = useTranslation()
  const localize = useLocalize()
  const { data: booking, isPending, error, refetch } = useBooking(bookingId)
  const lang = i18n.language

  if (isPending) {
    return (
      <div className="container-site flex flex-col gap-6 py-10">
        <Skeleton className="mx-auto h-40 w-full max-w-2xl" />
        <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
          <Skeleton className="h-96" />
          <Skeleton className="h-96" />
        </div>
      </div>
    )
  }
  if (error) {
    return (
      <div className="container-site py-16">
        {error.status === 404 ? (
          <div className="flex flex-col items-center gap-4 text-center">
            <h1 className="text-2xl font-bold text-navy">{t('bookingFlow.confirmation.notFound')}</h1>
            <Button to="/account/bookings">{t('bookingFlow.confirmation.myBookings')}</Button>
          </div>
        ) : (
          <QueryError onRetry={refetch} />
        )}
      </div>
    )
  }

  const { hotel, room, stay, payment, guest } = booking
  const day = (iso) => formatDate(iso, lang, { weekday: 'long' })
  const cancelUntil = room.freeCancellationHours ? formatDate(subHours(parseIsoDate(stay.checkIn), room.freeCancellationHours), lang, { hour: 'numeric', minute: '2-digit' }) : null
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${hotel.name.en}, ${hotel.destination.name.en}, ${hotel.destination.country.en}`)}`
  const transfers = booking.addOns.filter((a) => a.details)

  return (
    <div className="container-site flex flex-col gap-8 pt-8 pb-16 print:pt-0">
      <Steps current={2} />
      <img src={logo} alt="Stayora" className="hidden h-10 w-fit print:block" />

      <header className="flex flex-col items-center gap-3 rounded-2xl bg-success/5 px-6 py-8 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-success text-white">
          <CircleCheck className="size-9" aria-hidden />
        </span>
        <h1 className="text-2xl font-bold text-navy sm:text-3xl">{t('bookingFlow.confirmation.title')}</h1>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <p className="text-muted">
            {t('bookingFlow.confirmation.number')}{' '}
            <bdi dir="ltr" className="font-bold tracking-wide text-navy">
              {booking.id}
            </bdi>
          </p>
          <CopyButton text={booking.id} />
        </div>
        <p className="text-sm text-muted">
          {t('bookingFlow.confirmation.sentTo')} <bdi className="font-semibold text-navy">{guest.email}</bdi>
        </p>
      </header>

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_400px] print:grid-cols-1">
        <div className="flex flex-col gap-6">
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

      <div className="flex flex-wrap justify-center gap-3 print:hidden">
        <Button to="/account/bookings">{t('bookingFlow.confirmation.myBookings')}</Button>
        <Button variant="outline" onClick={() => window.print()}>
          <Download className="size-5" aria-hidden />
          {t('bookingFlow.confirmation.receipt')}
        </Button>
        <Button variant="ghost" to="/">
          {t('bookingFlow.confirmation.home')}
        </Button>
      </div>
    </div>
  )
}
