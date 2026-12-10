import { checkoutResolver, guestDefaults } from './checkout'

const valid = {
  ...guestDefaults({ name: 'Sara Ali Hassan', email: 'sara@example.com', phone: '+201012345678' }),
  method: 'payAtProperty',
  terms: true,
}

describe('checkout form', () => {
  it('fills the guest from the account', () => {
    expect(guestDefaults({ name: 'Sara Ali Hassan', email: 'sara@example.com', phone: '+201012345678' })).toMatchObject({
      firstName: 'Sara',
      lastName: 'Ali Hassan',
      countryCode: '+20',
      phone: '1012345678',
    })
  })

  it('ignores the card fields unless paying by card', async () => {
    const result = await checkoutResolver(valid, undefined, { fields: {}, shouldUseNativeValidation: false })
    expect(result.errors).toEqual({})
  })

  it('checks the card fields when paying by card', async () => {
    const result = await checkoutResolver({ ...valid, method: 'card', cardNumber: '4242 4242 4242 4241' }, undefined, {
      fields: {},
      shouldUseNativeValidation: false,
    })
    expect(Object.keys(result.errors).sort()).toEqual(['cardName', 'cardNumber', 'cvv', 'expiry'])
  })

  it('requires a payment method and the terms', async () => {
    const result = await checkoutResolver({ ...valid, method: undefined, terms: false }, undefined, {
      fields: {},
      shouldUseNativeValidation: false,
    })
    expect(result.errors.method.message).toBe('method')
    expect(result.errors.terms.message).toBe('terms')
  })
})
