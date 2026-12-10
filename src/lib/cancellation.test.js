import { bookingTab, cancellationTerms } from './cancellation'

const booking = (overrides = {}) => ({
  status: 'confirmed',
  room: { price: 200, freeCancellationHours: 48 },
  stay: { checkIn: '2027-01-10', checkOut: '2027-01-13', rooms: 2 },
  pricing: { total: 1500 },
  payment: { status: 'paid' },
  ...overrides,
})

describe('cancellationTerms', () => {
  it('is free until the deadline', () => {
    expect(cancellationTerms(booking(), new Date(2027, 0, 7))).toMatchObject({ kind: 'free', fee: 0, refund: 1500 })
  })

  it('charges one night per room after the deadline', () => {
    expect(cancellationTerms(booking(), new Date(2027, 0, 9))).toMatchObject({ kind: 'fee', fee: 400, refund: 1100 })
  })

  it('refunds nothing for non-refundable rooms or unpaid bookings', () => {
    expect(cancellationTerms(booking({ room: { price: 200, freeCancellationHours: null } }))).toMatchObject({ kind: 'nonRefundable', refund: 0 })
    expect(cancellationTerms(booking({ payment: { status: 'due' } }), new Date(2027, 0, 9))).toMatchObject({ fee: 400, refund: 0 })
  })
})

describe('bookingTab', () => {
  it('sorts bookings into tabs', () => {
    expect(bookingTab(booking(), '2027-01-01')).toBe('upcoming')
    expect(bookingTab(booking(), '2027-01-14')).toBe('past')
    expect(bookingTab(booking({ status: 'cancelled' }), '2027-01-01')).toBe('cancelled')
  })
})
