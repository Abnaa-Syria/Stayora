import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { COUNTRY_CODES } from '@/features/auth/schemas'
import { cardProblems } from './card'

export const PAYMENT_METHODS = ['card', 'applePay', 'payAtProperty']

const name = z.string().trim().min(1, 'required').max(40, 'nameLong')

export const checkoutSchema = z.object({
  firstName: name,
  lastName: name,
  email: z.string().trim().min(1, 'required').email('email'),
  countryCode: z.string(),
  phone: z
    .string()
    .trim()
    .min(1, 'required')
    .refine((v) => /^\d{7,12}$/.test(v.replace(/[\s-]/g, '').replace(/^0+/, '')), 'phone'),
  requests: z.string().max(500, 'requestsLong'),
  method: z.enum(PAYMENT_METHODS, { error: 'method' }),
  cardNumber: z.string(),
  cardName: z.string(),
  expiry: z.string(),
  cvv: z.string(),
  terms: z.literal(true, { error: 'terms' }),
})

const base = zodResolver(checkoutSchema)

/** The schema plus the card fields, which are checked only when paying by card. */
export async function checkoutResolver(values, context, options) {
  const result = await base(values, context, options)
  if (values.method !== 'card') return result
  const problems = cardProblems(values)
  if (!Object.keys(problems).length) return result
  const errors = { ...result.errors }
  for (const [field, message] of Object.entries(problems)) errors[field] = { type: 'card', message }
  return { values: {}, errors }
}

/** Form defaults from the signed-in account: "Sara Ali" + "+201012345678". */
export function guestDefaults(user) {
  const [firstName = '', ...rest] = (user?.name ?? '').trim().split(/\s+/)
  const phone = user?.phone ?? ''
  const country = COUNTRY_CODES.find((c) => phone.startsWith(c.code)) ?? COUNTRY_CODES[0]
  return {
    firstName,
    lastName: rest.join(' '),
    email: user?.email ?? '',
    countryCode: country.code,
    phone: phone.startsWith(country.code) ? phone.slice(country.code.length) : '',
    requests: '',
    method: undefined,
    cardNumber: '',
    cardName: '',
    expiry: '',
    cvv: '',
    terms: false,
  }
}
