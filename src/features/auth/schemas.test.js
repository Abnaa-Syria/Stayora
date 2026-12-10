import { loginEmailSchema, loginPhoneSchema, maskContact, registerSchema, toE164 } from './schemas'

describe('auth schemas', () => {
  it('validates email', () => {
    expect(loginEmailSchema.safeParse({ email: 'a@b.co' }).success).toBe(true)
    expect(loginEmailSchema.safeParse({ email: 'nope' }).error.issues[0].message).toBe('email')
  })

  it('validates phone and normalizes it', () => {
    expect(loginPhoneSchema.safeParse({ countryCode: '+966', phone: '050 000 0000' }).success).toBe(true)
    expect(loginPhoneSchema.safeParse({ countryCode: '+966', phone: '12' }).success).toBe(false)
    expect(toE164('+966', '050 000 0000')).toBe('+966500000000')
  })

  it('requires the terms on sign up', () => {
    const base = { name: 'Sara', email: 's@x.com', countryCode: '+20', phone: '' }
    expect(registerSchema.safeParse({ ...base, terms: false }).error.issues[0].message).toBe('terms')
    expect(registerSchema.safeParse({ ...base, terms: true }).success).toBe(true)
  })

  it('masks contacts', () => {
    expect(maskContact('email', 'demo@stayora.com')).toBe('de••@stayora.com')
    expect(maskContact('phone', '+966500000000')).toBe('+966•••••0000')
  })
})
