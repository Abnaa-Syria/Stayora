import { useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { Trans, useTranslation } from 'react-i18next'
import { Building2, CircleAlert, CreditCard, Info, Lock } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/features/auth/FormField'
import { inputClass } from '@/features/auth/inputClass'
import { toE164 } from '@/features/auth/schemas'
import { detectBrand, digitsOf } from '@/features/booking/card'
import { checkoutResolver, guestDefaults, PAYMENT_METHODS } from '@/features/booking/checkout'
import { useBookingDraft } from '@/features/booking/draft'
import { OrderSummary } from '@/features/booking/OrderSummary'
import { BrandBadge } from '@/features/booking/PaymentBadges'
import { useCreateBooking } from '@/features/booking/queries'
import { summaryLines, useBookingFlow } from '@/features/booking/useBookingFlow'
import { useMoney } from '@/hooks/useMoney'
import { USE_MOCKS } from '@/lib/api'
import { cn } from '@/lib/cn'
import { PhoneInput } from '@/pages/auth/PhoneInput'
import { useAuth } from '@/store/auth'
import { BookingShell, MobileTotalBar } from './BookingShell'
import { CardFields } from './CardFields'

const METHOD_ICONS = {
  card: () => (
    <span className="flex gap-1">
      <BrandBadge brand="visa" />
      <BrandBadge brand="mastercard" />
      <BrandBadge brand="mada" />
    </span>
  ),
  applePay: () => <BrandBadge brand="applePay" />,
  payAtProperty: () => <Building2 className="size-6 text-primary" aria-hidden />,
}

function Section({ id, title, icon: Icon, children }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-5 sm:p-6">
      <h2 id={id} className="flex items-center gap-2 text-xl font-bold text-navy">
        <Icon className="size-5 text-primary" aria-hidden />
        {title}
      </h2>
      {children}
    </section>
  )
}

/** Step 2 of booking: guest details and payment (requirements doc, section 4.7). Payment is simulated. */
export default function CheckoutPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const money = useMoney()
  const flow = useBookingFlow()
  const { hotel, room, stay, selected, pricing, params, hotelId, roomId } = flow
  const user = useAuth((s) => s.user)
  const clearDraft = useBookingDraft((s) => s.clear)
  const createBooking = useCreateBooking()

  const { register, handleSubmit, control, setValue, formState } = useForm({
    resolver: checkoutResolver,
    defaultValues: guestDefaults(user),
  })
  const { errors } = formState
  const method = useWatch({ control, name: 'method' })
  const terms = useWatch({ control, name: 'terms' })
  const ready = Boolean(method) && terms === true
  const describedBy = (name) => (errors[name] ? `${name}-error` : undefined)

  const submit = handleSubmit((v) => {
    if (createBooking.isPending) return
    createBooking.mutate(
      {
        hotelId,
        roomId,
        checkIn: stay.checkIn,
        checkOut: stay.checkOut,
        adults: stay.adults,
        children: stay.children,
        rooms: stay.rooms,
        addOns: selected.map((a) => ({ id: a.id, quantity: a.quantity, details: a.details })),
        guest: {
          firstName: v.firstName.trim(),
          lastName: v.lastName.trim(),
          email: v.email.trim(),
          phone: toE164(v.countryCode, v.phone),
          requests: v.requests.trim() || null,
        },
        // Simulated: a real integration sends the card to the payment provider, never to our API.
        payment:
          v.method === 'card'
            ? { method: 'card', card: { number: digitsOf(v.cardNumber), brand: detectBrand(v.cardNumber) } }
            : { method: v.method },
      },
      {
        onSuccess: (booking) => {
          clearDraft()
          // Replace checkout in history so Back never re-opens a paid form.
          navigate(`/booking/confirmation/${booking.id}`, { replace: true })
        },
      },
    )
  })

  const errorCode = createBooking.error?.data?.code
  const payLabel = method === 'payAtProperty' ? t('bookingFlow.checkout.confirm') : t('bookingFlow.checkout.pay', { amount: pricing ? money(pricing.total) : '' })
  const submitButton = (block) => (
    <Button type="submit" form="checkout-form" block={block} loading={createBooking.isPending} disabled={!ready} className="max-lg:px-5">
      {createBooking.isPending ? t('bookingFlow.checkout.processing') : payLabel}
    </Button>
  )

  return (
    <BookingShell
      flow={flow}
      step={1}
      back={{ to: `/booking/add-ons?${params}`, label: t('bookingFlow.checkout.back') }}
      title={t('bookingFlow.checkout.title')}
      subtitle={t('bookingFlow.checkout.subtitle')}
      summary={
        pricing && (
          <OrderSummary
            hotel={hotel}
            room={room}
            stay={stay}
            pricing={pricing}
            addOns={summaryLines(selected, pricing)}
            footer={<div className="max-lg:hidden">{submitButton(true)}</div>}
          />
        )
      }
      mobileBar={pricing && <MobileTotalBar total={pricing.total}>{submitButton(false)}</MobileTotalBar>}
    >
      <form id="checkout-form" onSubmit={submit} noValidate className="flex flex-col gap-6">
        <Section id="guest-title" title={t('bookingFlow.checkout.guest')} icon={Info}>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="firstName" label={t('bookingFlow.checkout.firstName')} error={errors.firstName?.message}>
              <input id="firstName" autoComplete="given-name" aria-invalid={Boolean(errors.firstName) || undefined} aria-describedby={describedBy('firstName')} className={inputClass(Boolean(errors.firstName))} {...register('firstName')} />
            </FormField>
            <FormField id="lastName" label={t('bookingFlow.checkout.lastName')} error={errors.lastName?.message}>
              <input id="lastName" autoComplete="family-name" aria-invalid={Boolean(errors.lastName) || undefined} aria-describedby={describedBy('lastName')} className={inputClass(Boolean(errors.lastName))} {...register('lastName')} />
            </FormField>
            <FormField id="email" label={t('auth.fields.email')} error={errors.email?.message}>
              <input id="email" type="email" dir="ltr" autoComplete="email" aria-invalid={Boolean(errors.email) || undefined} aria-describedby={describedBy('email')} className={cn(inputClass(Boolean(errors.email)), 'rtl:text-right')} {...register('email')} />
            </FormField>
            <FormField id="phone" label={t('auth.fields.phone')} error={errors.phone?.message}>
              <PhoneInput id="phone" codeProps={register('countryCode')} phoneProps={register('phone')} invalid={Boolean(errors.phone)} describedBy={describedBy('phone')} />
            </FormField>
            <div className="sm:col-span-2">
              <FormField id="requests" label={t('bookingFlow.checkout.requests')} hint={t('auth.optional')} error={errors.requests?.message}>
                <textarea
                  id="requests"
                  rows={3}
                  placeholder={t('bookingFlow.checkout.requestsPlaceholder')}
                  aria-invalid={Boolean(errors.requests) || undefined}
                  aria-describedby={describedBy('requests')}
                  className={cn(inputClass(Boolean(errors.requests)), 'h-auto resize-y py-3')}
                  {...register('requests')}
                />
              </FormField>
            </div>
          </div>
        </Section>

        <Section id="payment-title" title={t('bookingFlow.checkout.payment')} icon={CreditCard}>
          <fieldset className="flex flex-col gap-3" aria-describedby={errors.method ? 'method-error' : undefined}>
            <legend className="sr-only">{t('bookingFlow.checkout.payment')}</legend>
            {PAYMENT_METHODS.map((m) => {
              const unavailable = m === 'payAtProperty' && !room?.payAtProperty
              const Icon = METHOD_ICONS[m]
              return (
                <div key={m} className={cn('rounded-xl border transition-colors', method === m ? 'border-primary bg-primary-soft/40' : 'border-line', unavailable && 'opacity-60')}>
                  <label className={cn('flex items-center gap-3 p-4', unavailable ? 'cursor-not-allowed' : 'cursor-pointer')}>
                    <input type="radio" value={m} disabled={unavailable} className="size-5 accent-primary" {...register('method')} />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="font-semibold text-navy">{t(`bookingFlow.methods.${m}.title`)}</span>
                      <span className="text-sm text-muted">{unavailable ? t('bookingFlow.methods.payAtProperty.unavailable') : t(`bookingFlow.methods.${m}.text`)}</span>
                    </span>
                    <Icon />
                  </label>
                  {m === 'card' && method === 'card' && (
                    <div className="border-t border-line p-4">
                      <CardFields register={register} errors={errors} control={control} setValue={setValue} />
                    </div>
                  )}
                </div>
              )
            })}
            {errors.method && (
              <p id="method-error" className="text-sm text-danger">
                {t('auth.errors.method')}
              </p>
            )}
          </fieldset>

          {USE_MOCKS && method === 'card' && (
            <p className="rounded-xl bg-[#fff8e6] px-4 py-3 text-sm text-navy">
              <Trans i18nKey="bookingFlow.checkout.demoCards" components={{ b: <bdi className="font-semibold" dir="ltr" /> }} />
            </p>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="flex cursor-pointer items-start gap-3 text-sm text-muted">
              <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-primary" aria-invalid={Boolean(errors.terms) || undefined} aria-describedby={describedBy('terms')} {...register('terms')} />
              <span>
                <Trans
                  i18nKey="bookingFlow.checkout.terms"
                  components={{
                    terms: <Link to="/terms" target="_blank" className="font-semibold text-primary hover:underline" />,
                    privacy: <Link to="/privacy" target="_blank" className="font-semibold text-primary hover:underline" />,
                  }}
                />
              </span>
            </label>
            {errors.terms && (
              <p id="terms-error" className="text-sm text-danger">
                {t('auth.errors.terms')}
              </p>
            )}
          </div>

          {createBooking.isError && (
            <p role="alert" className="flex items-start gap-2 rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
              {t(`bookingFlow.checkout.errors.${['CARD_DECLINED', 'SOLD_OUT', 'OVER_CAPACITY', 'PAYMENT_METHOD'].includes(errorCode) ? errorCode : 'generic'}`)}
            </p>
          )}

          <p className="flex items-center gap-2 text-sm text-muted">
            <Lock className="size-4 shrink-0" aria-hidden />
            {method === 'payAtProperty' ? t('bookingFlow.checkout.noChargeNow') : t('bookingFlow.checkout.simulated')}
          </p>
        </Section>
      </form>
    </BookingShell>
  )
}
