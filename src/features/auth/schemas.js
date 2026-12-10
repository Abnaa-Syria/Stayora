import { z } from 'zod'

export const COUNTRY_CODES = [
  { code: '+966', key: 'sa' },
  { code: '+20', key: 'eg' },
  { code: '+971', key: 'ae' },
]

/** "+966" + "0501234567" → "+966501234567" (drops a leading trunk zero and spaces). */
export function toE164(countryCode, local) {
  return `${countryCode}${local.replace(/\D/g, '').replace(/^0+/, '')}`
}

const email = z.string().trim().min(1, 'required').email('email')
const localPhone = z
  .string()
  .trim()
  .min(1, 'required')
  .refine((v) => /^\d{7,12}$/.test(v.replace(/[\s-]/g, '').replace(/^0+/, '')), 'phone')

export const loginEmailSchema = z.object({ email })
export const loginPhoneSchema = z.object({ countryCode: z.string(), phone: localPhone })

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'nameShort').max(60, 'nameLong'),
  email,
  countryCode: z.string(),
  phone: z
    .string()
    .trim()
    .refine((v) => v === '' || /^\d{7,12}$/.test(v.replace(/[\s-]/g, '').replace(/^0+/, '')), 'phone'),
  terms: z.literal(true, { error: 'terms' }),
})

/** "demo@stayora.com" → "de••@stayora.com", "+966500000000" → "+966•••••0000". */
export function maskContact(channel, value) {
  if (channel === 'email') {
    const [user, domain] = value.split('@')
    return `${user.slice(0, 2)}${'•'.repeat(Math.max(1, user.length - 2))}@${domain}`
  }
  return `${value.slice(0, 4)}${'•'.repeat(Math.max(1, value.length - 8))}${value.slice(-4)}`
}
