import { changedContact, profileDefaults, toAccountPatch } from './profile'

const user = { name: 'Sara Ali', email: 'sara@example.com', phone: '+201012345678', newsletter: true }

describe('profile form', () => {
  it('round-trips the account', () => {
    const values = profileDefaults(user, { lang: 'ar', currency: 'EGP' })
    expect(values).toMatchObject({ countryCode: '+20', phone: '1012345678', lang: 'ar', newsletter: true })
    expect(toAccountPatch(values)).toMatchObject({ email: 'sara@example.com', phone: '+201012345678' })
  })

  it('asks to verify a new email or phone, not a removed phone', () => {
    expect(changedContact(user, { email: 'SARA@example.com', phone: '+201012345678' })).toBe(null)
    expect(changedContact(user, { email: 'new@example.com', phone: '+201012345678' })).toBe('email')
    expect(changedContact(user, { email: 'sara@example.com', phone: '+966500000001' })).toBe('phone')
    expect(changedContact(user, { email: 'sara@example.com', phone: null })).toBe(null)
  })
})
