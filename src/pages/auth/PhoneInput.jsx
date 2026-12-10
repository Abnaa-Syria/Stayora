import { useTranslation } from 'react-i18next'
import { COUNTRY_CODES } from '@/features/auth/schemas'
import { inputClass } from '@/features/auth/inputClass'
import { cn } from '@/lib/cn'

/** Country code + local number. The pair always runs left to right, like the number itself. */
export function PhoneInput({ id, codeProps, phoneProps, invalid, describedBy }) {
  const { t } = useTranslation()
  return (
    <div dir="ltr" className="flex gap-2">
      <select {...codeProps} aria-label={t('auth.countryCode')} className={cn(inputClass(false), 'w-28! shrink-0 px-2')}>
        {COUNTRY_CODES.map((c) => (
          <option key={c.code} value={c.code}>
            {t(`auth.countries.${c.key}`)} {c.code}
          </option>
        ))}
      </select>
      <input
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        placeholder="50 000 0000"
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className={cn(inputClass(invalid), 'min-w-0')}
        {...phoneProps}
      />
    </div>
  )
}
