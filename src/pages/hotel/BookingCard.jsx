import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BedDouble, CalendarDays, CircleCheck, CircleAlert, CreditCard, UserRound } from 'lucide-react'
import { subHours } from 'date-fns'
import { Button } from '@/components/ui/Button'
import { DateRangeField } from '@/features/search/DateRangeField'
import { GuestsField } from '@/features/search/GuestsField'
import { useLocalize } from '@/i18n/useLocalize'
import { useMoney } from '@/hooks/useMoney'
import { formatDate, nightsBetween, parseIsoDate } from '@/lib/format'
import { bookingProblem } from './bookingProblem'

function Box({ icon: Icon, label, htmlFor, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-subtle uppercase rtl:tracking-normal">
        <Icon className="size-4" aria-hidden />
        {label}
      </label>
      {children}
    </div>
  )
}

export function BookingCard({ hotel, booking, onChange, onBook }) {
  const { t, i18n } = useTranslation()
  const localize = useLocalize()
  const money = useMoney()
  const ids = useId()
  const [showProblem, setShowProblem] = useState(false)
  const room = hotel.rooms.find((r) => r.id === booking.roomId) ?? hotel.rooms[0]
  const nights = booking.checkIn && booking.checkOut ? nightsBetween(booking.checkIn, booking.checkOut) : 0
  const problem = bookingProblem(room, booking)

  const cancelUntil =
    room.freeCancellationHours && booking.checkIn
      ? formatDate(subHours(parseIsoDate(booking.checkIn), room.freeCancellationHours), i18n.language)
      : null

  const book = () => {
    if (problem) {
      setShowProblem(true)
      return
    }
    onBook(room)
  }

  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-6 shadow-[0_0_24px_rgba(15,106,229,0.1)]">
      <div className="flex items-baseline gap-2 border-b border-line pb-5">
        {room.originalPrice && <span className="text-base text-subtle line-through">{money(room.originalPrice)}</span>}
        <span className="text-3xl font-bold text-primary">{money(room.price)}</span>
        <span className="text-sm text-subtle">/ {t('hotel.night')}</span>
      </div>

      <Box icon={CalendarDays} label={t('booking.dates')} htmlFor={`${ids}-dates`}>
        <DateRangeField id={`${ids}-dates`} tone="light" value={booking} onChange={onChange} panelClassName="lg:start-auto lg:end-0" />
      </Box>

      <Box icon={BedDouble} label={t('booking.roomType')} htmlFor={`${ids}-room`}>
        <select
          id={`${ids}-room`}
          value={room.id}
          onChange={(e) => onChange({ roomId: e.target.value })}
          className="h-12 w-full rounded-xl border border-line-strong bg-white px-3 text-base text-ink hover:border-primary"
        >
          {hotel.rooms.map((r) => (
            <option key={r.id} value={r.id}>
              {localize(r.name)} · {money(r.price)}
            </option>
          ))}
        </select>
      </Box>

      <Box icon={UserRound} label={t('booking.guests')} htmlFor={`${ids}-guests`}>
        <GuestsField id={`${ids}-guests`} tone="light" value={booking} onChange={onChange} />
      </Box>

      {nights > 0 && (
        <dl className="flex flex-col gap-1 rounded-xl bg-surface p-4 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-muted">{t('booking.priceLine', { price: money(room.price), nights: t('search.nights', { count: nights }), rooms: t('search.roomsCount', { count: booking.rooms }) })}</dt>
            <dd className="font-bold text-navy">{money(room.price * nights * booking.rooms)}</dd>
          </div>
          <p className="text-xs text-subtle">{t('booking.taxesLater')}</p>
        </dl>
      )}

      {showProblem && problem && (
        <p role="alert" className="flex items-start gap-2 rounded-xl bg-danger/10 p-3 text-sm text-danger">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          {t(`booking.problems.${problem}`, { count: room.maxGuests, available: room.available })}
        </p>
      )}

      <Button size="lg" block className="text-xl" onClick={book}>
        {t('booking.bookNow')}
      </Button>

      <ul className="flex flex-col gap-2 text-sm">
        {room.freeCancellationHours ? (
          <li className="flex items-center gap-2 text-success">
            <CircleCheck className="size-4 shrink-0" aria-hidden />
            {cancelUntil ? t('booking.freeCancelUntil', { date: cancelUntil }) : t('booking.freeCancelHours', { count: room.freeCancellationHours })}
          </li>
        ) : (
          <li className="flex items-center gap-2 text-muted">
            <CircleAlert className="size-4 shrink-0" aria-hidden />
            {t('booking.nonRefundable')}
          </li>
        )}
        {room.payAtProperty && (
          <li className="flex items-center gap-2 text-muted">
            <CreditCard className="size-4 shrink-0" aria-hidden />
            {t('booking.payAtProperty')}
          </li>
        )}
      </ul>
    </div>
  )
}
