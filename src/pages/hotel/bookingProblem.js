/** Problems that block booking, in the order the visitor should fix them. */
export function bookingProblem(room, booking) {
  if (!booking.checkIn || !booking.checkOut) return 'dates'
  if (booking.adults + booking.children > room.maxGuests * booking.rooms) return 'capacity'
  if (booking.rooms > room.available) return 'availability'
  return null
}
