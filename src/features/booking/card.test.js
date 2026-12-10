import { cardProblems, detectBrand, expiryValid, formatCardNumber, formatExpiry, luhnValid } from './card'

describe('card helpers', () => {
  it('detects the brand, checking mada before Visa and Mastercard', () => {
    expect(detectBrand('4242 4242')).toBe('visa')
    expect(detectBrand('5555 5555')).toBe('mastercard')
    expect(detectBrand('4464 0400 0000 0007')).toBe('mada')
    expect(detectBrand('5888 4500 0000 0000')).toBe('mada')
    expect(detectBrand('3782 8224')).toBe(null)
  })

  it('checks the Luhn digit', () => {
    expect(luhnValid('4242424242424242')).toBe(true)
    expect(luhnValid('4242424242424241')).toBe(false)
  })

  it('formats as the user types', () => {
    expect(formatCardNumber('42424242424242429999')).toBe('4242 4242 4242 4242')
    expect(formatExpiry('1228')).toBe('12/28')
    expect(formatExpiry('1')).toBe('1')
  })

  it('accepts a card until the end of its expiry month', () => {
    const today = new Date(2026, 11, 10)
    expect(expiryValid('12/26', today)).toBe(true)
    expect(expiryValid('11/26', today)).toBe(false)
    expect(expiryValid('13/30', today)).toBe(false)
  })

  it('reports each problem field', () => {
    const today = new Date(2026, 11, 10)
    expect(cardProblems({ cardNumber: '4242 4242 4242 4242', cardName: 'Sara Ali', expiry: '12/28', cvv: '123' }, today)).toEqual({})
    expect(cardProblems({ cardNumber: '3782 8224 6310 0050', cardName: '', expiry: '01/20', cvv: '12' }, today)).toEqual({
      cardNumber: 'cardNumber',
      cardName: 'required',
      expiry: 'expiry',
      cvv: 'cvv',
    })
  })
})
