import { useTranslation } from 'react-i18next'
import { Lock, MapPin } from 'lucide-react'
import { AnimatedNumber } from '@/components/motion/AnimatedNumber'
import { useLocalize } from '@/i18n/useLocalize'
import { useMoney } from '@/hooks/useMoney'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/cn'

function Row({ label, value, className }) {
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <dt className="text-muted">{label}</dt>
      <dd className="shrink-0 font-semibold text-navy">{value}</dd>
    </div>
  )
}

/** "Breakfast · 2 people × 5 nights", "Snorkeling · 1 person", "Private transfer". */
function useAddOnLabel() {
  const { t } = useTranslation()
  const localize = useLocalize()
  return (line, nights) => {
    const title = localize(line.title)
    if (line.unit === 'person') return `${title} · ${t('bookingFlow.people', { count: line.people })}`
    if (line.unit === 'person_day') return `${title} · ${t('bookingFlow.people', { count: line.people })} × ${t('search.nights', { count: nights })}`
    return title
  }
}

/**
 * The order summary used by add-ons, checkout and confirmation (requirements doc, section 3.2).
 * stay: { checkIn, checkOut, adults, children, rooms }; pricing: calculatePricing() result;
 * addOns: [{ id, title, unit, people, amount }].
 */
export function OrderSummary({ hotel, room, stay, pricing, addOns = [], footer, className }) {
  const { t, i18n } = useTranslation()
  const localize = useLocalize()
  const money = useMoney()
  const label = useAddOnLabel()
  const guests = stay.adults + stay.children
  const date = (iso) => formatDate(iso, i18n.language, { weekday: 'short' })

  return (
    <section aria-labelledby="order-summary" className={cn('flex flex-col gap-5 rounded-2xl border border-line bg-white p-5 shadow-[0_0_24px_rgba(15,106,229,0.1)] sm:p-6', className)}>
      <h2 id="order-summary" className="text-xl font-bold text-navy">
        {t('bookingFlow.summary.title')}
      </h2>

      <div className="flex gap-4">
        <img src={room.image} alt="" className="size-20 shrink-0 rounded-xl object-cover" />
        <div className="flex min-w-0 flex-col gap-1">
          <p className="font-bold text-navy">{localize(room.name)}</p>
          <p className="text-sm text-muted">{localize(hotel.name)}</p>
          <p className="flex items-center gap-1 text-sm text-subtle">
            <MapPin className="size-4 shrink-0" aria-hidden />
            {localize(hotel.destination.name)}, {localize(hotel.destination.country)}
          </p>
        </div>
      </div>

      <dl className="flex flex-col gap-3 border-t border-line pt-4 text-sm">
        <Row label={t('bookingFlow.summary.arrival')} value={date(stay.checkIn)} />
        <Row label={t('bookingFlow.summary.departure')} value={date(stay.checkOut)} />
        <Row
          label={t('bookingFlow.summary.length')}
          value={`${t('search.nights', { count: pricing.nights })} (${t('bookingFlow.guests', { count: guests })})`}
        />
      </dl>

      <dl className="flex flex-col gap-3 border-t border-line pt-4 text-sm">
        <Row
          label={
            stay.rooms > 1
              ? t('bookingFlow.summary.roomPriceRooms', { nights: t('search.nights', { count: pricing.nights }), rooms: t('search.roomsCount', { count: stay.rooms }) })
              : t('bookingFlow.summary.roomPrice', { nights: t('search.nights', { count: pricing.nights }) })
          }
          value={money(pricing.rooms)}
        />
        {addOns.map((line) => (
          <Row key={line.id} label={label(line, pricing.nights)} value={money(line.amount)} className="animate-fade-in" />
        ))}
        {pricing.discount > 0 && (
          <Row label={t('bookingFlow.summary.memberDiscount')} value={<span className="text-success">{money(-pricing.discount)}</span>} />
        )}
        <Row label={t('bookingFlow.summary.taxes')} value={money(pricing.taxes)} />
      </dl>

      <div className="flex items-baseline justify-between gap-4 border-t border-line pt-4">
        <span className="font-bold text-navy">{t('bookingFlow.summary.total')}</span>
        <AnimatedNumber value={pricing.total} format={money} className="text-2xl font-bold text-primary tabular-nums" />
      </div>

      {footer}

      <p className="flex items-center gap-2 text-xs text-subtle print:hidden">
        <Lock className="size-4 shrink-0" aria-hidden />
        {t('bookingFlow.summary.secure')}
      </p>
    </section>
  )
}
