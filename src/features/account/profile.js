import { z } from 'zod'
import { COUNTRY_CODES, toE164 } from '@/features/auth/schemas'

export const NATIONALITIES = ['sa', 'eg', 'ae', 'kw', 'qa', 'bh', 'om', 'jo', 'other']

const today = () => new Date().toISOString().slice(0, 10)

export const profileSchema = z.object({
  avatar: z.string().nullable(),
  name: z.string().trim().min(2, 'nameShort').max(60, 'nameLong'),
  email: z.string().trim().min(1, 'required').email('email'),
  countryCode: z.string(),
  phone: z
    .string()
    .trim()
    .refine((v) => v === '' || /^\d{7,12}$/.test(v.replace(/[\s-]/g, '').replace(/^0+/, '')), 'phone'),
  nationality: z.string(),
  birthDate: z.string().refine((v) => v === '' || (v >= '1900-01-01' && v <= today()), 'birthDate'),
  lang: z.enum(['en', 'ar']),
  currency: z.string(),
  newsletter: z.boolean(),
})

/** Form values from the account and the display preferences. */
export function profileDefaults(user, preferences) {
  const phone = user?.phone ?? ''
  const country = COUNTRY_CODES.find((c) => phone.startsWith(c.code)) ?? COUNTRY_CODES[0]
  return {
    avatar: user?.avatar ?? null,
    name: user?.name ?? '',
    email: user?.email ?? '',
    countryCode: country.code,
    phone: phone.startsWith(country.code) ? phone.slice(country.code.length) : '',
    nationality: user?.nationality ?? '',
    birthDate: user?.birthDate ?? '',
    lang: preferences.lang,
    currency: preferences.currency,
    newsletter: Boolean(user?.newsletter),
  }
}

/** Account fields to send to PATCH /me. */
export function toAccountPatch(values) {
  return {
    avatar: values.avatar,
    name: values.name.trim(),
    email: values.email.trim(),
    phone: values.phone.trim() ? toE164(values.countryCode, values.phone) : null,
    nationality: values.nationality || null,
    birthDate: values.birthDate || null,
    newsletter: values.newsletter,
  }
}

/** Which verified contact changed: 'email', 'phone' or null. A new email is verified first when both change. */
export function changedContact(user, patch) {
  if ((patch.email ?? '').toLowerCase() !== (user.email ?? '').toLowerCase()) return 'email'
  if ((patch.phone ?? null) !== (user.phone ?? null) && patch.phone) return 'phone'
  return null
}
