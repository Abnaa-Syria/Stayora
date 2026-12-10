import { bookingProblem } from './bookingProblem'

const room = { maxGuests: 2, available: 3 }
const booking = { checkIn: '2026-03-20', checkOut: '2026-03-25', adults: 2, children: 0, rooms: 1 }

describe('bookingProblem', () => {
  it('needs dates first', () => expect(bookingProblem(room, { ...booking, checkOut: '' })).toBe('dates'))
  it('checks capacity per room', () => {
    expect(bookingProblem(room, { ...booking, adults: 3 })).toBe('capacity')
    expect(bookingProblem(room, { ...booking, adults: 3, rooms: 2 })).toBeNull()
  })
  it('checks availability', () => expect(bookingProblem(room, { ...booking, adults: 8, rooms: 4 })).toBe('availability'))
})
