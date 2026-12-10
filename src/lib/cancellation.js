import { subHours } from 'date-fns'
import { parseIsoDate } from './format'

/**
 * What cancelling a booking costs (requirements doc, open question: default policy).
 * Rooms with free cancellation: free until `freeCancellationHours` before check-in, then one night's fee.
 * Rooms without it are non-refundable.
 * Returns { kind: 'free' | 'fee' | 'nonRefundable', fee, refund, deadline } in USD.
 */
export function cancellationTerms(booking, now = new Date()) {
  const { room, stay, pricing, payment } = booking
  const paid = payment.status === 'paid'
  const deadline = room.freeCancellationHours ? subHours(parseIsoDate(stay.checkIn), room.freeCancellationHours) : null
  if (!deadline) return { kind: 'nonRefundable', fee: pricing.total, refund: 0, deadline: null }
  if (now <= deadline) return { kind: 'free', fee: 0, refund: paid ? pricing.total : 0, deadline }
  const fee = Math.min(pricing.total, room.price * stay.rooms)
  return { kind: 'fee', fee, refund: paid ? Math.round((pricing.total - fee) * 100) / 100 : 0, deadline }
}

/** upcoming | past | cancelled: the tab a booking belongs to. */
export function bookingTab(booking, today) {
  if (booking.status === 'cancelled') return 'cancelled'
  return booking.stay.checkOut < today ? 'past' : 'upcoming'
}

/** Status shown to the traveller: a confirmed stay that has ended is "completed". */
export const displayStatus = (booking, today) => ({ upcoming: 'confirmed', past: 'completed', cancelled: 'cancelled' })[bookingTab(booking, today)]
