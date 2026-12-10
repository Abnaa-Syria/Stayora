import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ArrowLeft } from 'lucide-react'
import { QueryError } from '@/components/ui/QueryError'
import { Skeleton } from '@/components/ui/Skeleton'
import { BookingUnavailable } from '@/features/booking/BookingUnavailable'
import { Steps } from '@/features/booking/Steps'
import { AnimatedNumber } from '@/components/motion/AnimatedNumber'
import { useMoney } from '@/hooks/useMoney'

function ShellSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-40" />
        <Skeleton className="h-40" />
      </div>
      <Skeleton className="h-[480px] rounded-2xl" />
    </div>
  )
}

/**
 * Frame of the add-ons and checkout steps: steps bar, back link, content and a sticky order summary.
 * Handles the loading, error and "can't book this" states of the booking in the URL.
 */
export function BookingShell({ flow, step, back, title, subtitle, summary, mobileBar, children }) {
  const { hotelQuery, addOnsQuery, problem, hotelLink, room } = flow

  if (problem) return <BookingUnavailable problem={problem} hotelLink={hotelLink} room={room} />

  const loading = hotelQuery.isPending || addOnsQuery.isPending
  const error = hotelQuery.isError || addOnsQuery.isError

  return (
    <div className="container-site flex flex-col gap-8 pt-8 pb-28 lg:pb-16">
      <Steps current={step} />
      {error ? (
        <QueryError
          onRetry={() => {
            hotelQuery.refetch()
            addOnsQuery.refetch()
          }}
        />
      ) : loading ? (
        <ShellSkeleton />
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_400px]">
          <div className="flex min-w-0 flex-col gap-8">
            <div className="flex flex-col gap-2">
              <Link to={back.to} className="flex w-fit items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
                <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden />
                {back.label}
              </Link>
              <h1 className="text-2xl font-bold text-navy sm:text-3xl">{title}</h1>
              {subtitle && <p className="text-muted">{subtitle}</p>}
            </div>
            {children}
          </div>
          <aside className="lg:sticky lg:top-24">{summary}</aside>
        </div>
      )}
      {!loading && !error && mobileBar}
    </div>
  )
}

/** Total and the next action, pinned to the bottom on phones and tablets. */
export function MobileTotalBar({ total, children }) {
  const { t } = useTranslation()
  const money = useMoney()
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 animate-[toast-in_0.4s_var(--ease-out-soft)_both] border-t border-line bg-white/95 px-4 py-3 shadow-[0_-4px_16px_rgba(7,31,69,0.08)] backdrop-blur lg:hidden print:hidden">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-4">
        <div className="flex flex-col">
          <span className="text-xs text-subtle">{t('bookingFlow.summary.total')}</span>
          <AnimatedNumber value={total} format={money} className="text-lg font-bold text-primary tabular-nums" />
        </div>
        {children}
      </div>
    </div>
  )
}
