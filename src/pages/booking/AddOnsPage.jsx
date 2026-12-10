import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useBookingDraft } from '@/features/booking/draft'
import { OrderSummary } from '@/features/booking/OrderSummary'
import { summaryLines, useBookingFlow } from '@/features/booking/useBookingFlow'
import { useLocalize } from '@/i18n/useLocalize'
import { AddOnCard } from './AddOnCard'
import { BookingShell, MobileTotalBar } from './BookingShell'
import { FlightDialog } from './FlightDialog'

/** Step 1 of booking: optional services (requirements doc, section 4.6). */
export default function AddOnsPage() {
  const { t } = useTranslation()
  const localize = useLocalize()
  const navigate = useNavigate()
  const flow = useBookingFlow()
  const { hotel, room, stay, key, draft, selected, pricing, addOnsQuery, params, hotelLink } = flow
  const setAddOn = useBookingDraft((s) => s.setAddOn)
  const removeAddOn = useBookingDraft((s) => s.removeAddOn)
  // The add-on waiting for flight details, if any.
  const [flightFor, setFlightFor] = useState(null)

  const toCheckout = () => navigate(`/booking/checkout?${params}`)

  const add = (item) => {
    if (item.needsFlight) setFlightFor(item)
    else setAddOn(key, item.id, item.unit === 'trip' ? {} : { quantity: stay.guests })
  }

  const groupTitle = (id) =>
    id === 'tours'
      ? t('bookingFlow.groups.tours.title', {
          destination: localize(hotel.destination.name),
        })
      : t(`bookingFlow.groups.${id}.title`)
  const nextButton = (
    <Button onClick={toCheckout} className="max-lg:px-5">
      {t('bookingFlow.addOnsPage.continue')}
      <ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden />
    </Button>
  )

  return (
    <BookingShell
      flow={flow}
      step={0}
      back={{ to: hotelLink, label: t('bookingFlow.backToHotel') }}
      title={t('bookingFlow.addOnsPage.title')}
      subtitle={t('bookingFlow.addOnsPage.subtitle')}
      summary={
        pricing && (
          <OrderSummary
            hotel={hotel}
            room={room}
            stay={stay}
            pricing={pricing}
            addOns={summaryLines(selected, pricing)}
            footer={
              <div className="flex flex-col gap-2">
                <Button block onClick={toCheckout}>
                  {t('bookingFlow.addOnsPage.continue')}
                </Button>
                {selected.length === 0 && (
                  <Button block variant="ghost" onClick={toCheckout}>
                    {t('bookingFlow.addOnsPage.skip')}
                  </Button>
                )}
              </div>
            }
          />
        )
      }
      mobileBar={pricing && <MobileTotalBar total={pricing.total}>{nextButton}</MobileTotalBar>}
    >
      {/* The two queries finish in any order; BookingShell shows a skeleton until both are done. */}
      {hotel &&
        addOnsQuery.data?.map((group) => (
          <section key={group.id} aria-labelledby={`group-${group.id}`} className="flex flex-col gap-4">
            <div>
              <h2 id={`group-${group.id}`} className="text-xl font-bold text-navy">
                {groupTitle(group.id)}
              </h2>
              <p className="text-sm text-muted">{t(`bookingFlow.groups.${group.id}.subtitle`)}</p>
            </div>
            <ul className="grid gap-4 md:grid-cols-2">
              {group.items.map((item) => (
                <AddOnCard
                  key={item.id}
                  item={item}
                  selection={draft[item.id]}
                  guests={stay.guests}
                  onAdd={() => add(item)}
                  onChange={(value) => setAddOn(key, item.id, value)}
                  onRemove={() => removeAddOn(key, item.id)}
                  onEditFlight={() => setFlightFor(item)}
                />
              ))}
            </ul>
          </section>
        ))}

      {hotel && (
        <FlightDialog
          open={Boolean(flightFor)}
          title={flightFor ? localize(flightFor.title) : ''}
          arrivalDate={stay.checkIn}
          initial={flightFor ? draft[flightFor.id]?.details : null}
          onClose={() => setFlightFor(null)}
          onSave={(details) => {
            setAddOn(key, flightFor.id, { details })
            setFlightFor(null)
          }}
        />
      )}
    </BookingShell>
  )
}
