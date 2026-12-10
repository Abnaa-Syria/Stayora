import { calculatePricing } from './pricing'
import { formatMoney, nightsBetween } from './format'

describe('calculatePricing', () => {
  // Reference example from the requirements doc, section 3.2.
  const reference = {
    pricePerNight: 500,
    checkIn: '2026-03-20',
    checkOut: '2026-03-25',
    rooms: 1,
    guests: 2,
    addOns: [{ id: 'private-transfer', title: 'Private Transfer', price: 90, unit: 'trip' }],
    isMember: true,
  }

  it('matches the documented reference example', () => {
    const p = calculatePricing(reference)
    expect(p).toMatchObject({ nights: 5, rooms: 2500, addOns: 90, discount: 125, taxes: 369.75, total: 2834.75 })
  })

  it('gives no member discount to guests', () => {
    const p = calculatePricing({ ...reference, isMember: false })
    expect(p.discount).toBe(0)
    expect(p.total).toBe(2978.5)
  })

  it('charges add-ons by their unit', () => {
    const p = calculatePricing({
      ...reference,
      addOns: [
        { id: 'tour', price: 90, unit: 'person' },
        { id: 'breakfast', price: 18, unit: 'person_day' },
      ],
    })
    expect(p.addOnLines.map((l) => l.amount)).toEqual([180, 180])
  })

  it('multiplies by the number of rooms', () => {
    expect(calculatePricing({ ...reference, rooms: 3, addOns: [] }).rooms).toBe(7500)
  })
})

describe('format helpers', () => {
  it('counts nights from the dates', () => {
    expect(nightsBetween('2026-03-20', '2026-03-25')).toBe(5)
  })

  it('formats money without stray decimals', () => {
    expect(formatMoney(2000)).toBe('$2,000')
    expect(formatMoney(2834.75)).toBe('$2,834.75')
    expect(formatMoney(-125)).toBe('−$125')
  })
})

describe('formatMoney in Arabic', () => {
  it('shows a plain dollar sign so RTL text does not read "$US"', () => {
    const text = formatMoney(210, { lang: 'ar' })
    expect(text).toContain('210')
    expect(text).toContain('$')
    expect(text).not.toContain('US')
  })
})

describe('person add-ons', () => {
  it('charge only the people taking part when a head count is chosen', () => {
    const p = calculatePricing({
      pricePerNight: 100,
      checkIn: '2026-03-20',
      checkOut: '2026-03-23',
      guests: 4,
      addOns: [
        { id: 'tour', price: 50, unit: 'person', quantity: 1 },
        { id: 'breakfast', price: 10, unit: 'person_day', quantity: 2 },
      ],
    })
    expect(p.addOnLines.map((l) => l.amount)).toEqual([50, 60])
  })
})
