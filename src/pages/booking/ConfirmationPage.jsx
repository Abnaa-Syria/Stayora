import { useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Download } from 'lucide-react'
import { Confetti } from '@/components/motion/Confetti'
import { SuccessCheck } from '@/components/motion/SuccessCheck'
import logo from '@/assets/brand/logo.svg'
import { Button } from '@/components/ui/Button'
import { QueryError } from '@/components/ui/QueryError'
import { BookingInfo, BookingSkeleton, CopyButton } from '@/features/booking/BookingInfo'
import { useBooking } from '@/features/booking/queries'
import { Steps } from '@/features/booking/Steps'

/** Step 3 of booking (requirements doc, section 5.3). Also the printable receipt. */
export default function ConfirmationPage() {
  const { bookingId } = useParams()
  const { t } = useTranslation()
  const { data: booking, isPending, error, refetch } = useBooking(bookingId)

  if (isPending) {
    return (
      <div className="container-site py-10">
        <BookingSkeleton />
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

  return (
    <div className="container-site flex flex-col gap-8 pt-8 pb-16 print:pt-0">
      <Steps current={2} />
      <img src={logo} alt="Stayora" className="hidden h-10 w-fit print:block" />

      <Confetti />
      <header className="flex flex-col items-center gap-3 rounded-2xl bg-success/5 px-6 py-8 text-center">
        <SuccessCheck />
        <h1 className="animate-fade-up text-2xl font-bold text-navy [animation-delay:200ms] sm:text-3xl">{t('bookingFlow.confirmation.title')}</h1>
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
          {t('bookingFlow.confirmation.sentTo')} <bdi className="font-semibold text-navy">{booking.guest.email}</bdi>
        </p>
      </header>

      <div data-reveal>
        <BookingInfo booking={booking} />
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
