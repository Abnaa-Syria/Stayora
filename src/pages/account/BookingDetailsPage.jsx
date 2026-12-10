import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, CalendarX, Download, LifeBuoy } from 'lucide-react'
import logo from '@/assets/brand/logo.svg'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { QueryError } from '@/components/ui/QueryError'
import { BookingInfo, BookingSkeleton, CopyButton, StatusBadge } from '@/features/booking/BookingInfo'
import { useBooking, useCancelBooking } from '@/features/booking/queries'
import { useMoney } from '@/hooks/useMoney'
import { cancellationTerms, displayStatus } from '@/lib/cancellation'
import { formatDate, toIsoDate } from '@/lib/format'
import { toast } from '@/store/toast'

const REASONS = ['plansChanged', 'foundBetter', 'wrongDetails', 'travelIssue', 'other']

function CancelDialog({ booking, open, onClose }) {
  const { t, i18n } = useTranslation()
  const money = useMoney()
  const navigate = useNavigate()
  const cancel = useCancelBooking(booking.id)
  const [reason, setReason] = useState('')
  const [showError, setShowError] = useState(false)
  const terms = cancellationTerms(booking)
  const paid = booking.payment.status === 'paid'

  const confirm = () => {
    if (!reason) {
      setShowError(true)
      return
    }
    cancel.mutate(reason, {
      onSuccess: () => {
        onClose()
        toast({ message: t('bookings.cancel.done'), tone: 'success' })
        navigate('/account/bookings?tab=cancelled')
      },
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('bookings.cancel.title')}
      icon={
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-danger/10 text-danger">
          <CalendarX className="size-5" aria-hidden />
        </span>
      }
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {t('bookings.cancel.keep')}
          </Button>
          <Button onClick={confirm} loading={cancel.isPending} className="bg-danger! hover:bg-danger/90!">
            {t('bookings.cancel.confirm')}
          </Button>
        </>
      }
    >
      <div className={terms.kind === 'free' ? 'rounded-xl bg-success/10 p-4 text-sm text-navy' : 'rounded-xl bg-accent/15 p-4 text-sm text-navy'}>
        <p className="font-bold">{t(`bookings.cancel.${terms.kind}.title`)}</p>
        <p className="mt-1 text-muted">
          {t(`bookings.cancel.${terms.kind}.text`, {
            date: terms.deadline ? formatDate(terms.deadline, i18n.language, { hour: 'numeric', minute: '2-digit' }) : '',
            fee: money(terms.fee),
          })}
        </p>
        {paid && <p className="mt-2 font-semibold">{t('bookings.cancel.refund', { amount: money(terms.refund) })}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="cancel-reason" className="text-sm font-semibold text-navy">
          {t('bookings.cancel.reason')}
        </label>
        <select
          id="cancel-reason"
          value={reason}
          onChange={(e) => {
            setReason(e.target.value)
            setShowError(false)
          }}
          aria-invalid={(showError && !reason) || undefined}
          aria-describedby={showError && !reason ? 'cancel-reason-error' : undefined}
          className="h-12 w-full rounded-xl border border-line-strong bg-white px-3 text-base text-ink focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
        >
          <option value="">{t('bookings.cancel.choose')}</option>
          {REASONS.map((r) => (
            <option key={r} value={r}>
              {t(`bookings.reasons.${r}`)}
            </option>
          ))}
        </select>
        {showError && !reason && (
          <p id="cancel-reason-error" className="text-sm text-danger">
            {t('bookings.cancel.reasonRequired')}
          </p>
        )}
      </div>
      {cancel.isError && (
        <p role="alert" className="text-sm text-danger">
          {t(cancel.error?.data?.code === 'NOT_CANCELLABLE' ? 'bookings.cancel.notCancellable' : 'errors.generic')}
        </p>
      )}
    </Modal>
  )
}

/** A booking from the account: same content as the confirmation, plus status and actions (requirements doc, section 5.5). */
export default function BookingDetailsPage() {
  const { bookingId } = useParams()
  const { t } = useTranslation()
  const [today] = useState(() => toIsoDate(new Date()))
  const [cancelOpen, setCancelOpen] = useState(false)
  const { data: booking, isPending, error, refetch } = useBooking(bookingId)

  const back = (
    <Link to="/account/bookings" className="flex w-fit items-center gap-1.5 text-sm font-semibold text-primary hover:underline print:hidden">
      <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden />
      {t('bookings.details.back')}
    </Link>
  )

  if (isPending) {
    return (
      <div className="container-site flex flex-col gap-6 py-8">
        {back}
        <BookingSkeleton />
      </div>
    )
  }
  if (error) {
    return (
      <div className="container-site flex flex-col gap-6 py-8">
        {back}
        {error.status === 404 ? <h1 className="py-16 text-center text-2xl font-bold text-navy">{t('bookingFlow.confirmation.notFound')}</h1> : <QueryError onRetry={refetch} />}
      </div>
    )
  }

  const status = displayStatus(booking, today)
  const cancellable = status === 'confirmed' && booking.stay.checkIn >= today

  return (
    <div className="container-site flex flex-col gap-6 pt-8 pb-16 print:pt-0">
      {back}
      <img src={logo} alt="Stayora" className="hidden h-10 w-fit print:block" />
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-navy sm:text-3xl">{t('pages.bookingDetails')}</h1>
            <StatusBadge status={status} />
          </div>
          <div className="flex flex-wrap items-center gap-3 text-muted">
            <span>
              {t('bookingFlow.confirmation.number')}{' '}
              <bdi dir="ltr" className="font-bold tracking-wide text-navy">
                {booking.id}
              </bdi>
            </span>
            <CopyButton text={booking.id} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <Button variant="ghost" size="sm" to={`/contact?booking=${booking.id}&topic=existing`}>
            <LifeBuoy className="size-4" aria-hidden />
            {t('bookings.details.support')}
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Download className="size-4" aria-hidden />
            {t('bookingFlow.confirmation.receipt')}
          </Button>
          {cancellable && (
            <Button size="sm" variant="outline" className="border-danger! text-danger! hover:bg-danger/5!" onClick={() => setCancelOpen(true)}>
              {t('bookings.details.cancel')}
            </Button>
          )}
        </div>
      </header>

      <BookingInfo booking={booking} />
      {cancellable && <CancelDialog booking={booking} open={cancelOpen} onClose={() => setCancelOpen(false)} />}
    </div>
  )
}
