import { useTranslation } from 'react-i18next'
import { CalendarX } from 'lucide-react'
import { Button } from '@/components/ui/Button'

/** Shown when the booking in the URL can't continue (no hotel, no room, missing dates, too many guests…). */
export function BookingUnavailable({ problem, hotelLink, room }) {
  const { t } = useTranslation()
  const toHotel = problem !== 'hotel'
  return (
    <div className="container-site flex flex-col items-center gap-4 py-20 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-primary-soft text-primary">
        <CalendarX className="size-8" aria-hidden />
      </span>
      <h1 className="text-2xl font-bold text-navy">{t('bookingFlow.unavailable.title')}</h1>
      <p className="max-w-md text-muted">
        {problem === 'hotel' || problem === 'room'
          ? t(`bookingFlow.unavailable.${problem}`)
          : t(`booking.problems.${problem}`, { count: room?.maxGuests, available: room?.available })}
      </p>
      <Button to={toHotel ? hotelLink : '/hotels'}>{toHotel ? t('bookingFlow.unavailable.backToHotel') : t('bookingFlow.unavailable.browse')}</Button>
    </div>
  )
}
