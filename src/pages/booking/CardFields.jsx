import { useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FormField } from '@/features/auth/FormField'
import { inputClass } from '@/features/auth/inputClass'
import { detectBrand, digitsOf, formatCardNumber, formatExpiry } from '@/features/booking/card'
import { BrandBadge } from '@/features/booking/PaymentBadges'
import { cn } from '@/lib/cn'

/** Card number (with brand detection), name, expiry and CVV. Values are formatted as they are typed. */
export function CardFields({ register, errors, control, setValue }) {
  const { t } = useTranslation()
  const brand = detectBrand(useWatch({ control, name: 'cardNumber' }) ?? '')
  const field = (name) => ({
    'aria-invalid': Boolean(errors[name]) || undefined,
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  })
  // Keep the caret usable: reformat on change, without fighting the user.
  const formatted = (name, format) =>
    register(name, {
      onChange: (e) => setValue(name, format(e.target.value), { shouldValidate: Boolean(errors[name]) }),
    })

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <FormField id="cardNumber" label={t('bookingFlow.card.number')} error={errors.cardNumber?.message}>
          <div className="relative" dir="ltr">
            <input
              id="cardNumber"
              inputMode="numeric"
              autoComplete="cc-number"
              placeholder="1234 5678 9012 3456"
              className={cn(inputClass(Boolean(errors.cardNumber)), 'pe-16 tracking-wide')}
              {...field('cardNumber')}
              {...formatted('cardNumber', formatCardNumber)}
            />
            {brand && <BrandBadge brand={brand} className="absolute end-3 top-1/2 -translate-y-1/2" />}
          </div>
        </FormField>
        {brand && <p className="sr-only" aria-live="polite">{t(`bookingFlow.card.brands.${brand}`)}</p>}
      </div>
      <div className="sm:col-span-2">
        <FormField id="cardName" label={t('bookingFlow.card.name')} error={errors.cardName?.message}>
          <input id="cardName" autoComplete="cc-name" dir="ltr" className={cn(inputClass(Boolean(errors.cardName)), 'rtl:text-right')} {...field('cardName')} {...register('cardName')} />
        </FormField>
      </div>
      <FormField id="expiry" label={t('bookingFlow.card.expiry')} error={errors.expiry?.message}>
        <input
          id="expiry"
          inputMode="numeric"
          autoComplete="cc-exp"
          placeholder={t('bookingFlow.card.expiryPlaceholder')}
          dir="ltr"
          className={cn(inputClass(Boolean(errors.expiry)), 'rtl:text-right')}
          {...field('expiry')}
          {...formatted('expiry', formatExpiry)}
        />
      </FormField>
      <FormField id="cvv" label={t('bookingFlow.card.cvv')} error={errors.cvv?.message}>
        <input
          id="cvv"
          inputMode="numeric"
          autoComplete="cc-csc"
          placeholder="123"
          maxLength={3}
          dir="ltr"
          className={cn(inputClass(Boolean(errors.cvv)), 'rtl:text-right')}
          {...field('cvv')}
          {...formatted('cvv', (v) => digitsOf(v).slice(0, 3))}
        />
      </FormField>
    </div>
  )
}
