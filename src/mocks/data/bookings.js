// Mock bookings, kept in localStorage so they survive reloads (MSW runs in the page).
const KEY = 'stayora-mock-bookings'

export function loadBookings() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? []
  } catch {
    return []
  }
}

export function saveBooking(booking) {
  localStorage.setItem(KEY, JSON.stringify([booking, ...loadBookings()]))
}

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

/** "STY-" + 6 characters without look-alikes (0/O, 1/I). */
export function newBookingId() {
  const taken = new Set(loadBookings().map((b) => b.id))
  let id
  do {
    id = `STY-${Array.from({ length: 6 }, () => CHARS[Math.floor(Math.random() * CHARS.length)]).join('')}`
  } while (taken.has(id))
  return id
}
